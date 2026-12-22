import { SHARP, DEGREE, TUNING, MAX_FRET, SCALES, CHORDS, PROGRESSIONS, mod12, pcOf, pcName, midiName, flatKey, scalePcs, chordPcs, chordName,
  parseChord, voicings, voicingId, isMinor, transpose, toRoman, detectKey, easyVersion, hasOpen, suggestScales, progressionBars } from './theory.js';
import { Fretboard, chordBox, cornerGuide } from './fretboard.js';
import { Listener, chordFit } from './audio.js';
import { Backing, STYLES } from './backing.js';
import { Camera } from './camera.js';
import { LEVELS, LESSONS } from './lessons.js';
import { parseSong, STARTER_SONGS } from './songs.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// S is saved between visits, T is not.
const S = { root: 9, mode: 'scale', scale: 'Minor pentatonic', chord: '', shape: 0, capo: 0, where: 'all', at: 5, span: 4, labels: 'notes', flip: false,
  prog: '12-bar blues', style: 'Blues shuffle', bpm: 84, vol: 70, done: {}, songs: [], versions: {}, quad: [], lesson: LESSONS[0].id, ...JSON.parse(localStorage.woodshed || '{}') };
if (typeof S.shape !== 'number') { S.taper = S.shape; S.shape = 0; }   // an earlier version kept the camera's board taper under this name
const T = { custom: null, now: null, drill: null, result: '', dots: [], hist: [], lastRead: 0, song: null, easy: false, shift: 0, picks: [] };
const save = () => { localStorage.woodshed = JSON.stringify(S); };

const fb = new Fretboard($('#fretboard'), MAX_FRET);
const listener = new Listener(), backing = new Backing();
const camera = new Camera($('#video'), { quad: S.quad, shape: S.taper, getDots: () => T.dots, onStatus: camStatus, onQuad: (q, taper) => { S.quad = q; S.taper = taper; save(); } });
// The line under the camera picture. While marking, a small drawing shows which corner comes next.
function camStatus(text, kind = '') {
  Object.assign($('#cam-status'), { textContent: text }).dataset.kind = kind;
  $('#guide').innerHTML = kind === 'mark' ? cornerGuide(camera.quad.length) : '';
}

// ---------- What is on the fretboard ----------
const qLabel = q => ({ '': 'major', 'm': 'minor', '5': '5 (power chord)' })[q] || q;
const flats = () => flatKey(S.root, S.mode === 'scale' ? SCALES[S.scale].includes(3) : isMinor({ q: S.chord }));
const range = () => S.where === 'open' ? [0, 3] : S.where === 'at' ? [S.at, Math.min(S.at + S.span - 1, MAX_FRET)] : [0, MAX_FRET];
const shapes = () => voicings({ root: S.root, q: S.chord });
const bandBars = () => T.custom?.bars || progressionBars(S.prog, S.root);
// Which fingering of a chord a song uses: the one picked on its page, else the first (easiest).
const version = (title, c) => Math.max(0, voicings(c).findIndex(v => voicingId(v) === S.versions[title]?.[chordName(c)]));
// While the band plays a song: the shape to hold for the bar that is sounding.
const live = () => backing.playing && T.custom?.shapes?.[T.bar];
const shapeDots = (c, k, capo, label) => voicings(c)[k].frets.flatMap((f, s) => {
  if (f == null) return [];
  const pc = mod12(TUNING[s] + f + capo), root = mod12(c.root + capo);
  return [{ string: s, fret: f + capo, kind: pc === root ? 'root' : 'tone', label: label(pc, root) }];
});

function computeDots() {
  if (T.drill) return T.drill.dots;
  const fl = flats(), out = [];
  const label = (pc, root) => S.labels === 'degrees' ? DEGREE[mod12(pc - root)] : pcName(pc, fl);
  const now = live();
  if (now) return shapeDots(now, version(T.custom.label, now), now.capo, label);
  if (S.mode === 'chord' && S.shape >= 0) return shapeDots({ root: S.root, q: S.chord }, Math.min(S.shape, shapes().length - 1), S.capo, label);
  const pcs = S.mode === 'scale' ? scalePcs(S.root, S.scale) : chordPcs({ root: S.root, q: S.chord });
  const tones = S.mode === 'chord' ? pcs : backing.playing && T.now ? chordPcs(T.now) : [];
  const [lo, hi] = range();
  for (let s = 0; s < 6; s++) for (let f = lo; f <= hi; f++) {
    const pc = mod12(TUNING[s] + f);
    if (pcs.includes(pc)) out.push({ string: s, fret: f, kind: pc === S.root ? 'root' : tones.includes(pc) ? 'tone' : 'scale', label: label(pc, S.root) });
  }
  return out;
}
function describe() {
  const fl = flats(), [lo, hi] = range(), now = live();
  if (now) return `${chordName(now, fl)} in ${T.custom.label}` + (now.capo ? `, capo on fret ${now.capo}` : '');
  const where = S.where === 'all' ? '' : S.where === 'open' ? ', open position' : `, frets ${lo} to ${hi}`;
  if (S.mode === 'scale') return `${pcName(S.root, fl)} ${S.scale.toLowerCase()}${where}`;
  const name = pcName(S.root, fl) + (qLabel(S.chord) === S.chord ? S.chord : ' ' + qLabel(S.chord));
  if (S.shape < 0) return `${name}, every chord note${where}`;
  const v = shapes()[Math.min(S.shape, shapes().length - 1)];
  return `${name}, ${v.label === 'Open' ? 'open shape' : v.label.replace(/^[WF]/, c => c.toLowerCase())}` + (S.capo ? `, capo on fret ${S.capo} (sounds as ${pcName(S.root + S.capo, fl)}${S.chord})` : '');
}
function refresh() {
  T.dots = computeDots();
  fb.flip = S.flip;
  fb.set(T.dots);
  $('#showing').textContent = T.drill ? 'Drill target' : describe();
  Object.assign(backing, { bars: bandBars(), style: S.style, bpm: S.bpm });
  backing.setVolume(S.vol / 100);
  syncControls();
  save();
}
function syncControls() {
  const press = (sel, key, v) => { for (const b of $(sel).children) b.setAttribute('aria-pressed', b.dataset[key] === String(v)); };
  press('#mode', 'mode', S.mode); press('#root', 'root', S.root); press('#where', 'where', S.where);
  const chord = S.mode === 'chord', vs = shapes(), k = Math.min(S.shape, vs.length - 1);
  $('#scale-row').hidden = chord;
  for (const id of ['#chord-row', '#shape-row']) $(id).hidden = !chord;
  $('#capo-row').hidden = !chord || k < 0;
  $('#where-row').hidden = chord && k >= 0;
  $('#shape-pick').hidden = k < 0;
  $('#all').checked = k < 0;
  if (chord && k >= 0) { $('#shape-box').innerHTML = chordBox(chordName({ root: S.root, q: S.chord }, flats()), vs[k]); $('#shape-n').textContent = `${k + 1} of ${vs.length}`; }
  $('#prog').innerHTML = (T.custom ? `<option value="">${esc(T.custom.label)}</option>` : '') + Object.keys(PROGRESSIONS).map(p => `<option>${p}</option>`).join('');
  const values = { scale: S.scale, chord: S.chord, capo: S.capo, at: S.at, labels: S.labels, prog: T.custom ? '' : S.prog, style: S.style, bpm: S.bpm, vol: S.vol };
  for (const [id, v] of Object.entries(values)) $('#' + id).value = v;
  $('#at').hidden = S.where !== 'at';
  $('#bpm-out').textContent = `${S.bpm} bpm`;
  $('#flip').checked = S.flip;
  $('#band-label').textContent = backing.playing ? 'Stop the band' : 'Start the band';
  $('#band').classList.toggle('playing', backing.playing);
  $('#phones').hidden = !(listener.on && backing.playing);
  if (!backing.playing) $('#now').textContent = '';
}

$('#root').innerHTML = SHARP.map((_, i) => `<button data-root="${i}">${pcName(i, [3, 8, 10].includes(i))}</button>`).join('');
$('#start-guide').innerHTML = cornerGuide();
$('#scale').innerHTML = Object.keys(SCALES).map(s => `<option>${s}</option>`).join('');
$('#chord').innerHTML = Object.keys(CHORDS).map(q => `<option value="${q}">${qLabel(q)}</option>`).join('');
$('#style').innerHTML = Object.keys(STYLES).map(s => `<option>${s}</option>`).join('');

const num = v => +v;
const controls = { scale: String, chord: String, capo: num, at: num, labels: String, style: String, bpm: num, vol: num };
for (const [id, parse] of Object.entries(controls)) $('#' + id).addEventListener('input', e => {
  S[id] = parse(e.target.value);
  if (id === 'chord') S.shape = S.shape < 0 ? -1 : 0;
  refresh();
});
$('#prog').addEventListener('input', e => {
  if (!e.target.value) return;
  const p = PROGRESSIONS[S.prog = e.target.value];
  T.custom = null; S.style = p.style;
  if (S.mode === 'scale') S.scale = p.scale;
  refresh();
});
$('#mode').addEventListener('click', e => { if (e.target.dataset.mode) { S.mode = e.target.dataset.mode; refresh(); } });
$('#flip').addEventListener('input', e => { S.flip = e.target.checked; refresh(); });
$('#all').addEventListener('input', e => { S.shape = e.target.checked ? -1 : 0; refresh(); });
$('#mirror').addEventListener('input', e => { camera.mirror = e.target.checked; camera.quad.forEach(q => { q.x = 1 - q.x; }); camera.changed(); });
$('#follow').addEventListener('input', e => { camera.follow = e.target.checked; });

// ---------- Band ----------
backing.onBar = (i, ch, next) => {
  T.now = ch; T.bar = i;
  const fl = flats();
  $('#now').textContent = `${chordName(ch, fl)}, then ${chordName(next, fl)}`;
  if ((S.mode === 'scale' || live()) && !T.drill) { T.dots = computeDots(); fb.set(T.dots); $('#showing').textContent = describe(); }
};
function toggleBand(on = !backing.playing) {
  if (on === backing.playing) return;
  if (on) backing.start(); else { backing.stop(); T.now = T.bar = null; }
  refresh();
}

// ---------- Microphone and camera ----------
const whyNot = (e, what) => e.name === 'NotFoundError' ? `No ${what} was found. Plug one in, then try again.`
  : e.name === 'NotAllowedError' ? `The ${what} is blocked for this page. Click the icon at the left of the address bar, allow the ${what}, then try again.`
  : `The ${what} could not start. Another app may be using it: close that app, then try again.`;
async function toggleMic(on = !listener.on) {
  if (on === !!listener.on) return;
  try {
    if (on) await listener.start(); else listener.stop();
  } catch (e) {
    $('#mic-hint').textContent = whyNot(e, 'microphone');
    return;
  }
  $('#mic').setAttribute('aria-pressed', on);
  $('#hear-on').hidden = !on; $('#hear-off').hidden = on;
  clearHeard(on && 'Listening. Play a note or a chord.');
  syncControls();
}
async function toggleCam() {
  const on = !camera.on;
  try {
    if (on) await camera.start(); else camera.stop();
  } catch (e) {
    camStatus(whyNot(e, 'camera'), 'warn');
    return;
  }
  $('#cam').setAttribute('aria-pressed', on);
  $('#video-box').hidden = !on; $('#stage-empty').hidden = on; $('#cam-tools').hidden = !on;
  if (!on) camStatus('');
}

function clearHeard(text) {
  $('#note').textContent = '–';
  if (text) $('#note-detail').textContent = text;
  $('#verdict').textContent = ''; $('#verdict').className = '';
  $('.meter').className = 'meter';
  $('#needle').style.left = '50%';
}
// Where on the neck a heard pitch is being played: the candidate nearest a tracked fingertip, else the area on show.
function placeNote(midi) {
  const target = T.drill?.kind === 'notes' && T.drill.items[T.drill.i];
  if (target && target.midi === midi) return target;
  const cands = TUNING.map((open, string) => ({ string, fret: midi - open })).filter(c => c.fret >= 0 && c.fret <= MAX_FRET);
  if (camera.fingers.length) {
    let best = null;
    for (const c of cands) for (const f of camera.fingers) {
      const d = c.fret === 0 ? 2.5 : Math.abs(c.fret - f.fret) + 0.7 * Math.abs(c.string - f.string);
      if (!best || d < best.d) best = { ...c, d };
    }
    return best;
  }
  const [lo, hi] = range(), shown = c => c.fret >= lo && c.fret <= hi;
  cands.sort((a, b) => a.fret - b.fret);
  return cands.find(c => shown(c) && onOverlay(c)) || cands.find(shown) || cands[0];
}
const onOverlay = p => T.dots.some(d => d.string === p.string && d.fret === p.fret);

function hear(r) {
  if (T.drill) drillHear(r);
  const strong = r.chroma ? r.chroma.filter(v => v > 0.25).length : 0;
  const isChord = r.chord && strong >= 3 && !(r.note && r.note.clarity > 0.95);
  T.hist.push(isChord ? `c${r.chord.root}:${r.chord.q}` : r.note ? `n${r.note.midi}` : '');
  if (T.hist.length > 5) T.hist.shift();
  const top = T.hist.find(l => l && T.hist.filter(x => x === l).length >= 3);
  const rings = camera.fingers.map(f => ({ string: f.string, fret: f.fret, ok: onOverlay(f) }));
  if (!top) {
    if (T.hist.every(l => !l)) clearHeard();
    return fb.setLive(rings);
  }
  const fl = flats();
  if (top[0] === 'c') {
    const [root, q] = top.slice(1).split(':'), ch = { root: +root, q };
    $('#note').textContent = chordName(ch, fl);
    let detail = 'Chord';
    if (camera.fingers.length) {
      const mean = camera.fingers.reduce((s, f) => s + f.fret, 0) / camera.fingers.length;
      const avg = v => { const f = v.frets.filter(x => x != null); return f.reduce((a, b) => a + b, 0) / f.length; };
      detail = voicings(ch).reduce((a, b) => Math.abs(avg(b) - mean) < Math.abs(avg(a) - mean) ? b : a).label;
    }
    $('#note-detail').textContent = detail;
    $('.meter').className = 'meter';
    const want = T.now || (S.mode === 'chord' ? { root: mod12(S.root + S.capo), q: S.chord } : null);
    const match = want && want.root === ch.root && isMinor(want) === isMinor(ch);
    $('#verdict').textContent = !want ? '' : match ? (T.now ? 'Matches the band' : 'That is the chord shown') : `Expected ${chordName(want, fl)}`;
    $('#verdict').className = match ? 'ok' : 'off';
    return fb.setLive(rings);
  }
  if (!r.note || r.note.midi !== +top.slice(1)) return;
  const n = r.note, pc = mod12(n.midi), at = placeNote(n.midi);
  $('#note').textContent = pcName(pc, fl);
  $('#note-detail').textContent = `${midiName(n.midi, fl)}, ${n.cents > 0 ? '+' : ''}${n.cents} cents` + (at ? `. String ${6 - at.string}, ${at.fret ? 'fret ' + at.fret : 'open'}` : '');
  $('#needle').style.left = `${50 + Math.max(-50, Math.min(50, n.cents))}%`;
  $('.meter').className = 'meter ' + (Math.abs(n.cents) <= 6 ? 'ok' : 'live');
  const pcs = S.mode === 'scale' ? scalePcs(S.root, S.scale) : chordPcs({ root: mod12(S.root + (S.shape >= 0 ? S.capo : 0)), q: S.chord });
  const inChord = T.now && chordPcs(T.now).includes(pc), ok = pcs.includes(pc);
  $('#verdict').textContent = T.drill ? '' : inChord ? 'Chord note: a strong place to land' : ok ? (S.mode === 'scale' ? 'In the scale' : 'In the chord') : (S.mode === 'scale' ? 'Outside the scale' : 'Not in the chord');
  $('#verdict').className = ok || inChord ? 'ok' : 'off';
  fb.setLive(at ? [{ string: at.string, fret: at.fret, ok: ok || inChord }] : []);
}

function frame(now) {
  requestAnimationFrame(frame);
  camera.frame(now);
  if (now - T.lastRead < 33) return;
  T.lastRead = now;
  if (listener.on) hear(listener.read());
  else fb.setLive(camera.fingers.map(f => ({ string: f.string, fret: f.fret, ok: onOverlay(f) })));
}

// ---------- Lessons and drills ----------
const lesson = () => LESSONS.find(l => l.id === S.lesson) || LESSONS[0];

function openLesson(id) {
  stopDrill();
  S.lesson = id; T.result = '';
  const L = lesson(), show = L.show, band = L.band;
  if (show) {
    Object.assign(S, { root: pcOf(show.root), labels: show.labels || 'notes', capo: 0, where: 'all', span: 4 });
    if (show.scale) Object.assign(S, { mode: 'scale', scale: show.scale });
    else {
      Object.assign(S, { mode: 'chord', chord: show.chord });
      S.shape = show.all ? -1 : Math.max(0, shapes().findIndex(v => show.shape && v.label.startsWith(show.shape)));
    }
    if (show.frets) Object.assign(S, show.frets[0] === 0 ? { where: 'open' } : { where: 'at', at: show.frets[0], span: show.frets[1] - show.frets[0] + 1 });
  }
  toggleBand(false);
  if (band) {
    Object.assign(S, { style: band.style, bpm: band.bpm });
    if (band.prog) { S.prog = band.prog; T.custom = null; } else T.custom = { label: 'Lesson chords', bars: band.chords.split(' ').map(c => parseChord(c)) };
  }
  refresh();
  renderLesson();
  $('#lesson').scrollTop = 0;
}
function renderLesson() {
  const L = lesson(), n = LESSONS.indexOf(L), next = LESSONS[n + 1];
  $('#lesson-list').innerHTML = LEVELS.map((name, i) => {
    const ls = LESSONS.filter(l => l.level === i);
    return `<h3>${name} <small>${ls.filter(l => S.done[l.id]).length} of ${ls.length} done</small></h3>`
      + ls.map(l => `<p><a href="#lessons" data-lesson="${l.id}" class="${S.done[l.id] ? 'done' : ''}" ${l === L ? 'aria-current="true"' : ''}>${l.title}</a></p>`).join('');
  }).join('');
  const setup = [L.show && `The fretboard below shows ${describe()}.`,
    L.band && `The band is set to ${L.band.style === 'Metronome' ? 'a metronome' : esc(L.band.prog ? L.band.prog.toLowerCase() : L.band.chords.replaceAll(' ', ', '))} at ${L.band.bpm} bpm: press Start the band.`,
    L.show && 'To see it on your own guitar, open <a href="#play">Play</a> and turn on the camera.'].filter(Boolean).join(' ');
  $('#lesson').innerHTML = `<p class="crumb">${LEVELS[L.level]}, lesson ${n + 1} of ${LESSONS.length}</p><h1>${L.title}</h1>${L.body}
    ${setup ? `<p class="setup">${setup}</p>` : ''}<div id="drill"></div>
    <p class="row foot"><button data-act="done">${S.done[L.id] ? 'Mark as not done' : 'Mark as done'}</button>${next ? `<button data-act="next">Next: ${next.title}</button>` : ''}</p>`;
  renderDrill();
}
function renderDrill() {
  const el = $('#drill'), L = lesson(), d = T.drill;
  if (!el || !L.drill) return;
  if (!d) {
    el.innerHTML = `<h2>Check it with the microphone</h2><p>${L.drill.say || 'Play each chord as it comes up. The drill moves on when it hears the chord ring clearly, and times your changes.'}</p>
      ${T.result ? `<p class="result">${T.result}</p>` : ''}<button class="primary" data-act="drill">${T.result ? 'Go again' : 'Start'}</button>`;
    return;
  }
  const it = d.items[d.i];
  el.innerHTML = (d.kind === 'notes'
    ? `<h2>Play ${midiName(it.midi)}: string ${6 - it.string}, ${it.fret ? 'fret ' + it.fret : 'open'}</h2>`
    : `<h2>Play ${chordName(it)}</h2>${chordBox(chordName(it), voicings(it)[0])}`)
    + `<p>${d.i + 1} of ${d.items.length}. The gold dot on the fretboard is the target.</p><button data-act="skip">Skip this one</button> <button data-act="stopdrill">Stop</button>`;
}
async function startDrill() {
  await toggleMic(true);
  if (!listener.on) return;
  const d = lesson().drill;
  let items;
  if (d.notes) items = d.notes.split(' ').map(p => { const [string, fret] = p.split(':').map(Number); return { string, fret, midi: TUNING[string] + fret }; });
  else { const seq = d.chords.split(' ').map(c => parseChord(c)); items = Array.from({ length: seq.length * d.rounds }, (_, i) => seq[i % seq.length]); }
  T.drill = { kind: d.notes ? 'notes' : 'chords', items, i: 0, hold: 0, t0: 0, skipped: 0 };
  drillTarget();
}
function drillTarget() {
  const d = T.drill, it = d.items[d.i];
  if (d.kind === 'notes') {
    d.dots = d.items.filter(x => x.string !== it.string || x.fret !== it.fret).map(x => ({ string: x.string, fret: x.fret, kind: 'scale', label: pcName(x.midi) }));
    d.dots.push({ string: it.string, fret: it.fret, kind: 'target', label: pcName(it.midi) });
  } else {
    d.dots = voicings(it)[0].frets.map((f, s) => f == null ? null : { string: s, fret: f, kind: mod12(TUNING[s] + f) === it.root ? 'root' : 'tone', label: pcName(TUNING[s] + f) }).filter(Boolean);
  }
  refresh();
  renderDrill();
}
// Drills check against the known target rather than trusting open recognition: more forgiving and more reliable.
function drillHear(r) {
  const d = T.drill, it = d.items[d.i];
  let hit = false;
  if (d.kind === 'notes') hit = !!r.note && r.note.midi === it.midi;
  else if (r.chroma) {
    const q = it.q === '5' ? '5' : isMinor(it) ? 'm' : '', fit = chordFit(r.chroma, it.root, q);
    hit = fit.score > 0.45 && fit.weakest > 0.2 && (q === '5' || fit.score > chordFit(r.chroma, it.root, q ? '' : 'm').score);
  }
  d.hold = hit ? d.hold + 1 : 0;
  if (d.hold >= (d.kind === 'notes' ? 2 : 3)) drillNext();
}
function drillNext(skipped) {
  const d = T.drill;
  if (!d.t0) d.t0 = performance.now();
  if (skipped) d.skipped++;
  d.hold = 0;
  if (++d.i < d.items.length) return drillTarget();
  const secs = (performance.now() - d.t0) / 1000, n = d.items.length - 1, rate = Math.round(n / secs * 60);
  T.result = d.kind === 'chords'
    ? `${rate} changes a minute${d.skipped ? ` (${d.skipped} skipped)` : ''}. Thirty is enough to play songs, sixty is fluent.`
    : `All ${d.items.length} notes in ${secs.toFixed(1)} seconds${d.skipped ? ` (${d.skipped} skipped)` : ''}. Now try it with the metronome.`;
  if (!d.skipped) S.done[S.lesson] = true;
  stopDrill();
}
function stopDrill() {
  if (!T.drill) return;
  T.drill = null;
  refresh();
  renderLesson();
}

// ---------- Songs ----------
const allSongs = () => [...S.songs, ...STARTER_SONGS];
function songData() {
  const secs = T.song.sections.map(s => ({ name: s.name, chords: s.chords.map(c => transpose(parseChord(c), T.shift)) }));
  const flat = secs.flatMap(s => s.chords);
  return { secs, flat, key: detectKey(flat), easy: T.easy ? easyVersion(flat) : null };
}
function renderSongs() {
  const item = (s, i) => `<p><a href="#songs" data-song="${i}" ${s === T.song ? 'aria-current="true"' : ''}>${esc(s.title)}</a>${s.builtin ? '' : `<button class="quiet" data-remove="${i}" aria-label="Remove ${esc(s.title)}">Remove</button>`}</p>`;
  const all = allSongs(), mine = S.songs.length;
  $('#song-list').innerHTML = (mine ? '<h3>Your songs</h3>' + all.slice(0, mine).map(item).join('') : '') + '<h3>Songs to start with</h3>' + all.slice(mine).map((s, i) => item(s, i + mine)).join('');
  if (!T.song) { $('#song').innerHTML = '<h1>Pick a song on the left, or add your own</h1><p>You get its key, a chord box for every chord, an easier version with a capo, scales that fit for soloing, and a band that plays the chords while you practise.</p>'; return; }
  const { secs, flat, key, easy } = songData(), capo = easy ? easy.capo : 0;
  const fl = flatKey(mod12(key.root - capo), key.minor), keyName = `${pcName(key.root, flatKey(key.root, key.minor))} ${key.minor ? 'minor' : 'major'}`;
  const shown = easy ? easy.shapes : flat;
  T.picks = shown.map(c => ({ ...c, capo }));
  const uniq = [...new Map(shown.map((c, i) => [chordName(c, fl), i])).entries()];
  const barre = uniq.filter(([, i]) => !hasOpen(shown[i])).length, fancy = uniq.filter(([, i]) => !['', 'm', '7', 'm7', 'maj7', '5', 'sus2', 'sus4'].includes(shown[i].q)).length;
  const level = fancy >= 2 || uniq.length > 9 ? 'advanced' : barre ? 'intermediate' : 'beginner';
  let k = 0;
  $('#song').innerHTML = `<h1>${esc(T.song.title)}</h1>
    <p>Key of ${keyName}. ${uniq.length} chords, ${barre ? `${barre} of them without an open shape` : 'all with open shapes'}: ${level} level.</p>
    <p class="row"><button class="primary" data-act="playsong">Play along with the band</button><span class="seg"><button data-easy="0" aria-pressed="${!T.easy}">As written</button><button data-easy="1" aria-pressed="${T.easy}">Easier</button></span>
      <span class="stepper">Transpose <button data-shift="-1" aria-label="Down a semitone">−</button><b>${T.shift > 0 ? '+' : ''}${T.shift}</b><button data-shift="1" aria-label="Up a semitone">+</button></span></p>
    ${easy ? `<p class="setup">${capo ? `Put a capo on fret ${capo} and play these shapes.` : 'No capo needed.'} Richer chords are reduced to plain ones, and F, B and Bm are swapped for easier relatives.</p>` : ''}
    <div class="boxes">${uniq.map(([name, i]) => { const vs = voicings(shown[i]), k = version(T.song.title, shown[i]); return `<div><button data-pick="${i}">${chordBox(name, vs[k])}</button>
      <p class="pager"><button data-ver="${i}|-1" aria-label="Previous way to play ${name}">‹</button><span>${k + 1} of ${vs.length}</span><button data-ver="${i}|1" aria-label="Next way to play ${name}">›</button></p></div>`; }).join('')}</div>
    <p class="hint">Click a chord to see it on the fretboard. The arrows step through other ways to play it; your choice is kept for this song.</p>
    ${secs.map(s => `<h3>${esc(s.name || 'Chords')}</h3><p class="chips">${s.chords.map(c => { const i = k++; return `<button data-pick="${i}">${chordName(shown[i], fl)}<small>${toRoman(c, key.root)}</small></button>`; }).join('')}</p>`).join('')}
    <h2>Solo over it</h2>
    <p class="chips">${suggestScales(key, flat).map(([r, name, why]) => `<button data-scale="${r}|${name}">${pcName(r, flatKey(r, SCALES[name].includes(3)))} ${name.toLowerCase()}<small>${why}</small></button>`).join('')}</p>
    <p class="hint">The band plays one bar per chord in the order above, in the style and tempo set at the bottom. The fretboard and the camera show your chosen shape for each bar.</p>`;
}
function readSong() {
  const sections = parseSong($('#song-text').value);
  if (!sections.length) { $('#song').innerHTML = '<h1>No chords found</h1><p>Paste lines of chord names such as "G D Em C", a chord sheet with the chords above the lyrics, or ChordPro text with chords in [brackets].</p>'; return; }
  T.song = { title: $('#song-title').value.trim() || 'Untitled song', sections };
  S.songs.unshift(T.song);
  Object.assign(T, { easy: false, shift: 0 });
  $('#song-text').value = '';
  $('#add-song').open = false;
  save(); renderSongs();
}
$('#song-title').addEventListener('input', e => { $('#ug').href = e.target.value.trim() ? `https://www.ultimate-guitar.com/search.php?search_type=title&value=${encodeURIComponent(e.target.value.trim())}` : 'https://www.ultimate-guitar.com/'; });

// ---------- Light and dark ----------
// Follows the system until the button is pressed; after that the choice is kept.
const dark = () => S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
function showTheme() {
  if (S.theme) document.documentElement.dataset.theme = S.theme;
  const b = $('#theme');
  b.setAttribute('aria-label', `Switch to ${dark() ? 'light' : 'dark'} mode`);
  b.title = b.getAttribute('aria-label');
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${dark()
    ? '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.100v2.400M2.500 12h2.400M19.100 12h2.400M5.300 5.300l1.700 1.700M17 17l1.700 1.700M18.700 5.300L17 7M7 17l-1.700 1.700"/>'
    : '<path d="M20 14.200A8.200 8.200 0 0 1 9.800 4a8.200 8.200 0 1 0 10.200 10.200z"/>'}</svg>`;
}

// ---------- Clicks, keys and navigation ----------
const acts = {
  theme: () => { S.theme = dark() ? 'light' : 'dark'; save(); showTheme(); },
  mic: () => toggleMic(), cam: toggleCam, band: () => toggleBand(), recal: () => camera.calibrate(),
  drill: startDrill, skip: () => drillNext(true), stopdrill: stopDrill, readsong: readSong,
  done: () => { S.done[S.lesson] = !S.done[S.lesson]; save(); renderLesson(); },
  next: () => openLesson(LESSONS[LESSONS.indexOf(lesson()) + 1].id),
  playsong: () => { toggleBand(false); T.custom = { label: T.song.title, bars: songData().flat, shapes: T.picks }; refresh(); toggleBand(true); },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act],[data-lesson],[data-song],[data-remove],[data-pick],[data-ver],[data-scale],[data-easy],[data-shift],[data-root],[data-where],[data-shape]');
  if (!el) return;
  const d = el.dataset;
  if (d.act) acts[d.act]();
  else if (d.lesson) openLesson(d.lesson);
  else if (d.remove) { const s = allSongs()[d.remove]; S.songs = S.songs.filter(x => x !== s); if (T.song === s) T.song = null; save(); renderSongs(); }
  else if (d.song) { Object.assign(T, { song: allSongs()[d.song], easy: false, shift: 0 }); renderSongs(); }
  else if (d.pick || d.ver) {
    const [i, step] = (d.pick || d.ver).split('|'), c = T.picks[i], vs = voicings(c);
    if (step) { (S.versions[T.song.title] ||= {})[chordName(c)] = voicingId(vs[(version(T.song.title, c) + +step + vs.length) % vs.length]); renderSongs(); }
    Object.assign(S, { mode: 'chord', root: c.root, chord: c.q, shape: version(T.song.title, c), capo: c.capo }); refresh();
  }
  else if (d.scale) { const [r, name] = d.scale.split('|'); Object.assign(S, { mode: 'scale', root: +r, scale: name, where: 'all' }); refresh(); }
  else if (d.easy) { T.easy = d.easy === '1'; renderSongs(); }
  else if (d.shift) { T.shift += +d.shift; renderSongs(); }
  else if (d.root) { S.root = +d.root; if (S.shape >= 0) S.shape = 0; refresh(); }
  else if (d.where) { S.where = d.where; S.span = 4; refresh(); }
  else if (d.shape) { const n = shapes().length; S.shape = (Math.min(S.shape, n - 1) + +d.shape + n) % n; refresh(); }
});
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select, button, a')) return;
  if (e.code === 'Space') { e.preventDefault(); toggleBand(); }
  if (e.key === 'c' && camera.on) camera.calibrate();
});
function route() {
  const view = ['play', 'lessons', 'songs'].find(v => location.hash === '#' + v) || 'play';
  for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== view;
  for (const a of document.querySelectorAll('.top nav a')) a.toggleAttribute('aria-current', a.hash === '#' + view);
  if (view === 'lessons' && T.view !== view) openLesson(S.lesson);   // the Lessons page always shows the lesson's own material
  T.view = view;
}
addEventListener('hashchange', route);

showTheme();
refresh();
renderLesson();
renderSongs();
route();
requestAnimationFrame(frame);
window.woodshed = { S, T, listener, backing, camera };   // for poking at from the console
