// Notes, scales, chords, voicings and keys. Strings are indexed 0 (low E) to 5 (high e).
export const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const DEGREE = ['R', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
export const TUNING = [40, 45, 50, 55, 59, 64];
export const MAX_FRET = 15;
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export const mod12 = n => ((n % 12) + 12) % 12;
export const pcOf = s => mod12(LETTER[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0));
export const flatKey = (root, minor) => (minor ? [0, 2, 3, 5, 7, 10] : [1, 3, 5, 8, 10]).includes(root);
export const pcName = (pc, flats) => (flats ? FLAT : SHARP)[mod12(pc)];
export const midiName = (m, flats) => pcName(m, flats) + (Math.floor(m / 12) - 1);
export const freqToMidi = f => 69 + 12 * Math.log2(f / 440);
export const midiToFreq = m => 440 * 2 ** ((m - 69) / 12);

export const SCALES = {
  'Minor pentatonic': [0, 3, 5, 7, 10],
  'Major pentatonic': [0, 2, 4, 7, 9],
  'Blues': [0, 3, 5, 6, 7, 10],
  'Major': [0, 2, 4, 5, 7, 9, 11],
  'Natural minor': [0, 2, 3, 5, 7, 8, 10],
  'Dorian': [0, 2, 3, 5, 7, 9, 10],
  'Phrygian': [0, 1, 3, 5, 7, 8, 10],
  'Lydian': [0, 2, 4, 6, 7, 9, 11],
  'Mixolydian': [0, 2, 4, 5, 7, 9, 10],
  'Locrian': [0, 1, 3, 5, 6, 8, 10],
  'Harmonic minor': [0, 2, 3, 5, 7, 8, 11],
  'Melodic minor': [0, 2, 3, 5, 7, 9, 11],
  'Phrygian dominant': [0, 1, 4, 5, 7, 8, 10],
  'Lydian dominant': [0, 2, 4, 6, 7, 9, 10],
  'Altered': [0, 1, 3, 4, 6, 8, 10],
  'Whole tone': [0, 2, 4, 6, 8, 10],
  'Diminished (half-whole)': [0, 1, 3, 4, 6, 7, 9, 10],
  'Diminished (whole-half)': [0, 2, 3, 5, 6, 8, 9, 11],
};
export const scalePcs = (root, name) => SCALES[name].map(i => mod12(root + i));

export const CHORDS = {
  '': [0, 4, 7], 'm': [0, 3, 7], '5': [0, 7], '7': [0, 4, 7, 10], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10],
  'sus2': [0, 2, 7], 'sus4': [0, 5, 7], 'dim': [0, 3, 6], 'aug': [0, 4, 8], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9],
  'add9': [0, 4, 7, 2], '9': [0, 4, 7, 10, 2], 'm9': [0, 3, 7, 10, 2], 'maj9': [0, 4, 7, 11, 2],
  'm7b5': [0, 3, 6, 10], 'dim7': [0, 3, 6, 9], '7sus4': [0, 5, 7, 10], '7#9': [0, 4, 7, 10, 3], '7b9': [0, 4, 7, 10, 1],
  '13': [0, 4, 7, 10, 9], 'mmaj7': [0, 3, 7, 11], '11': [0, 7, 10, 2, 5], 'm11': [0, 3, 7, 10, 5],
};
const Q_ALIAS = { 'ø': 'm7b5', 'ø7': 'm7b5', 'm7-5': 'm7b5', '°': 'dim', 'o': 'dim', '°7': 'dim7', 'o7': 'dim7', '+': 'aug', 'sus': 'sus4', '7sus': '7sus4', '2': 'sus2', '4': 'sus4', 'dom7': '7', 'madd9': 'm', 'Δ': 'maj7', 'Δ7': 'maj7' };

function normQ(q) {
  q = q.replace(/[()\s]/g, '');
  if (Q_ALIAS[q]) return Q_ALIAS[q];
  q = q.replace(/^(min|mi|-)/, 'm').replace(/^(Maj|MAJ|ma(?=[79])|M(?!aj))/, 'maj');
  return q === 'maj' ? '' : Q_ALIAS[q] || q;
}
export const isMinor = ch => CHORDS[ch.q].includes(3) && !CHORDS[ch.q].includes(4);
const looseQ = q => /^m(?!aj)/.test(q) ? (/7|9|11/.test(q) ? 'm7' : 'm') : /^maj/.test(q) ? 'maj7' : /7|9|11|13/.test(q) ? '7' : /dim/.test(q) ? 'dim' : /sus/.test(q) ? 'sus4' : '';

// "F#m7/E" -> { root: 6, q: 'm7', bass: 4 }. Strict mode returns null for anything that is not clearly a chord.
export function parseChord(sym, strict = false) {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(sym.trim());
  if (!m) return null;
  let q = normQ(m[2]);
  if (!(q in CHORDS)) { if (strict) return null; q = looseQ(q); }
  return { root: pcOf(m[1]), q, bass: m[3] ? pcOf(m[3]) : null };
}
export const chordName = (ch, flats) => pcName(ch.root, flats) + ch.q + (ch.bass != null && ch.bass !== ch.root ? '/' + pcName(ch.bass, flats) : '');
export const chordPcs = ch => CHORDS[ch.q].map(i => mod12(ch.root + i));
export const transpose = (ch, n) => ({ ...ch, root: mod12(ch.root + n), bass: ch.bass == null ? null : mod12(ch.bass + n) });

// Voicings: fret per string (low E first), null = string not played.
const OPEN = {
  'C': 'x32010', 'A': 'x02220', 'G': '320003', 'E': '022100', 'D': 'xx0232', 'F': 'xx3211',
  'Am': 'x02210', 'Em': '022000', 'Dm': 'xx0231',
  'C7': 'x32310', 'A7': 'x02020', 'G7': '320001', 'E7': '020100', 'D7': 'xx0212', 'B7': 'x21202',
  'Am7': 'x02010', 'Em7': '022030', 'Dm7': 'xx0211', 'Bm7': 'x20202',
  'Cmaj7': 'x32000', 'Amaj7': 'x02120', 'Gmaj7': '320002', 'Emaj7': '021100', 'Dmaj7': 'xx0222', 'Fmaj7': 'xx3210',
  'Asus2': 'x02200', 'Asus4': 'x02230', 'Dsus2': 'xx0230', 'Dsus4': 'xx0233', 'Esus4': '022200',
  'Cadd9': 'x32030', 'G6': '320000', 'A6': 'x02222', 'E5': '022xxx', 'A5': 'x022xx', 'D5': 'xx023x',
};
const FINGERS = {
  'C': 'x32010', 'A': 'x02130', 'G': '210003', 'E': '023100', 'D': 'xx0132', 'F': 'xx3211',
  'Am': 'x02310', 'Em': '023000', 'Dm': 'xx0231',
  'C7': 'x32410', 'A7': 'x02030', 'G7': '320001', 'E7': '020100', 'D7': 'xx0213', 'B7': 'x21304',
  'Am7': 'x02010', 'Em7': '023040', 'Dm7': 'xx0211', 'Bm7': 'x10203',
  'Cmaj7': 'x32000', 'Amaj7': 'x02130', 'Gmaj7': '210003', 'Emaj7': '031200', 'Dmaj7': 'xx0111', 'Fmaj7': 'xx3210',
  'Asus2': 'x01200', 'Asus4': 'x01230', 'Dsus2': 'xx0130', 'Dsus4': 'xx0134', 'Esus4': '023400', 'Cadd9': 'x21030',
};
const _ = null;
const E_SHAPES = {
  '': [0, 2, 2, 1, 0, 0], 'm': [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], 'm7': [0, 2, 0, 0, 0, 0], 'maj7': [0, _, 1, 1, 0, _],
  '5': [0, 2, 2, _, _, _], 'sus4': [0, 2, 2, 2, 0, 0], '7sus4': [0, 2, 0, 2, 0, 0], '6': [0, _, -1, 1, 0, _], 'm6': [0, _, -1, 0, 0, _],
  'm7b5': [0, _, 0, 0, -1, _], 'dim7': [0, _, -1, 0, -1, _], '13': [0, _, 0, 1, 2, _], 'mmaj7': [0, 2, 1, 0, 0, 0],
};
const A_SHAPES = {
  '': [_, 0, 2, 2, 2, 0], 'm': [_, 0, 2, 2, 1, 0], '7': [_, 0, 2, 0, 2, 0], 'm7': [_, 0, 2, 0, 1, 0], 'maj7': [_, 0, 2, 1, 2, 0],
  '5': [_, 0, 2, 2, _, _], 'sus2': [_, 0, 2, 2, 0, 0], 'sus4': [_, 0, 2, 2, 3, 0], '7sus4': [_, 0, 2, 0, 3, 0], '6': [_, 0, 2, 2, 2, 2], 'm6': [_, 0, 2, 2, 1, 2],
  '9': [_, 0, -1, 0, 0, _], 'maj9': [_, 0, -1, 1, 0, _], 'm9': [_, 0, -2, 0, 0, _], '7#9': [_, 0, -1, 0, 1, _], '7b9': [_, 0, -1, 0, -1, _],
  'm7b5': [_, 0, 1, 0, 1, _], 'dim7': [_, 0, 1, -1, 1, _], 'dim': [_, 0, 1, 2, 1, _], 'aug': [_, 0, -1, -2, -2, _], 'mmaj7': [_, 0, 2, 1, 1, 0],
};
const pos = v => { const f = v.frets.filter(x => x != null); return f.reduce((a, b) => a + b, 0) / f.length; };

// A bar: two or more notes on the lowest fret, with nothing open or muted from the first of them to the last string played.
function barOf(frets) {
  const held = frets.filter(f => f), low = Math.min(...held), first = frets.indexOf(low), last = frets.findLastIndex(f => f != null);
  return held.filter(f => f === low).length > 1 && frets.slice(first, last + 1).every(f => f) ? low : 0;
}
// Which finger goes where: the bar (if any) is the first finger, the rest go in order of fret, thicker string first.
function fingering(frets, barre) {
  const rest = frets.map((f, s) => [f, s]).filter(([f]) => f && f !== barre).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return frets.map((f, s) => !f ? 0 : f === barre ? 1 : rest.findIndex(r => r[1] === s) + (barre ? 2 : 1));
}
// Every other playable way to finger the chord: sounding strings next to each other, fretted notes within a four-fret reach,
// the root lowest, every chord note present (the fifth may go when there are four or more), at most four fingers.
function generated(ch) {
  const iv = CHORDS[ch.q], pcs = chordPcs(ch), need = pcs.filter((_, i) => iv.length < 4 || iv[i] !== 7), out = [];
  for (let base = 1; base <= 12; base++) for (let lo = 0; lo <= 3; lo++) for (let hi = lo + 2; hi <= 5; hi++) {
    const options = [];
    for (let s = lo; s <= hi; s++) {
      const fs = [...(base <= 4 ? [0] : []), base, base + 1, base + 2, base + 3].filter(f => pcs.includes(mod12(TUNING[s] + f)) && (s > lo || mod12(TUNING[s] + f) === ch.root));
      if (!fs.length) break;
      options.push(fs);
    }
    if (options.length < hi - lo + 1) continue;
    const walk = (i, part) => {
      if (i < options.length) return options[i].forEach(f => walk(i + 1, [...part, f]));
      const held = part.filter(f => f), low = Math.min(...held), heard = part.map((f, j) => mod12(TUNING[lo + j] + f));
      if (!held.length || low !== base || need.some(pc => !heard.includes(pc))) return;
      const frets = [0, 1, 2, 3, 4, 5].map(s => s < lo || s > hi ? null : part[s - lo]), barre = barOf(frets);
      const fingers = held.filter(f => f !== barre).length + (barre ? 1 : 0), open = part.length - held.length;
      if (fingers > 4) return;
      out.push({
        frets, barre, label: open ? 'With open strings' : `Fret ${low}`,
        cost: (Math.max(...held) - low) * 1.2 + fingers * 0.6 + (barre ? 1.2 : 0) + low * 0.25 + (5 - hi + lo) * 0.7 + open * (low > 2 ? 1 : -0.4),
      });
    };
    walk(0, []);
  }
  return out.sort((a, b) => a.cost - b.cost);
}
const sig = v => v.frets.map(f => f ?? 'x').join('.');

// The familiar shapes first (open, then the two movable barre shapes), then every other fingering, easiest first.
const cache = {};
export function voicings(ch) {
  const name = SHARP[ch.root] + ch.q;
  if (cache[name]) return cache[name];
  const out = [];
  if (OPEN[name]) out.push({ frets: [...OPEN[name]].map(c => c === 'x' ? null : +c), fingers: FINGERS[name], label: 'Open' });
  const movable = (shapes, openPc, label) => {
    const sh = shapes[ch.q];
    if (!sh) return;
    let r = mod12(ch.root - openPc);
    if (sh.some(o => o != null && r + o < 0)) r += 12;
    if (r === 0 && OPEN[name]) return;
    const frets = sh.map(o => o == null ? null : r + o);
    out.push({ frets, label: r ? `${label} shape, fret ${r}` : 'Open', barre: barOf(frets) });
  };
  movable(E_SHAPES, 4, 'E');
  movable(A_SHAPES, 9, 'A');
  out.sort((a, b) => pos(a) - pos(b));
  const seen = new Set(out.map(sig));
  for (const v of generated(ch)) if (out.length < 30 && !seen.has(sig(v))) { seen.add(sig(v)); out.push(v); }
  for (const v of out) v.fingers ||= fingering(v.frets, v.barre).join('');
  return cache[name] = out.length ? out : voicings({ ...ch, q: isMinor(ch) ? 'm' : '' });
}
export const voicingId = sig;

// Roman numerals relative to a key root.
const ROMAN = { i: 0, ii: 2, iii: 4, iv: 5, v: 7, vi: 9, vii: 11 };
const RN = ['I', 'bII', 'II', 'bIII', 'III', 'IV', '#IV', 'V', 'bVI', 'VI', 'bVII', 'VII'];
export function fromRoman(r, key) {
  const m = /^([b#]?)([ivIV]+)(.*)$/.exec(r);
  const minor = m[2] === m[2].toLowerCase();
  let q = m[3].replace('ø', 'm7b5').replace('°', 'dim');
  if (minor && !/^(m7b5|dim)/.test(q)) q = 'm' + q;
  return { root: mod12(key + ROMAN[m[2].toLowerCase()] + (m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0)), q, bass: null };
}
export function toRoman(ch, key) {
  let n = RN[mod12(ch.root - key)], q = ch.q;
  if (isMinor(ch)) n = n.toLowerCase();
  q = q === 'm7b5' ? 'ø' : q.startsWith('dim') ? '°' + q.slice(3) : q.replace(/^m(?!aj)/, '');
  return n + q;
}

const triadKind = ch => { const iv = CHORDS[ch.q]; return iv.includes(3) && iv.includes(6) ? 'd' : isMinor(ch) ? 'm' : 'M'; };
export function detectKey(chs) {
  let best = { root: 0, minor: false, score: -1 };
  if (!chs.length) return best;
  for (let root = 0; root < 12; root++) for (const minor of [false, true]) {
    const deg = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], kind = minor ? 'mdMmmMM' : 'MmmMMmd';
    const tonic = c => c.root === root && triadKind(c) === (minor ? 'm' : 'M');
    let score = 0;
    for (const c of chs) {
      const d = deg.indexOf(mod12(c.root - root));
      if (d < 0) continue;
      const k = triadKind(c);
      score += k === kind[d] || (minor && d === 4 && k === 'M') ? 1 : 0.25;
      if (tonic(c)) score += 0.1;
    }
    score = score / chs.length + (tonic(chs[0]) ? 0.25 : 0) + (tonic(chs[chs.length - 1]) ? 0.15 : 0);
    if (score > best.score) best = { root, minor, score };
  }
  return best;
}

// Easier version of a chord list: plain triads and sevenths, and the capo position that gives the most open shapes.
const EASY_Q = { 'maj7': '', '6': '', 'add9': '', 'maj9': '', 'sus2': '', 'sus4': '', 'aug': '', 'm7': 'm', 'm9': 'm', 'm6': 'm', 'm11': 'm', 'mmaj7': 'm', '9': '7', '13': '7', '7#9': '7', '7b9': '7', '7sus4': '7', '11': '7', 'm7b5': 'dim', 'dim7': 'dim', '5': '5' };
const SWAP = { 'F': 'Fmaj7', 'Bm': 'Bm7', 'B': 'B7' };
export function simplify(ch) {
  const name = SHARP[ch.root] + ch.q;
  const out = { root: ch.root, q: OPEN[name] ? ch.q : EASY_Q[ch.q] ?? ch.q, bass: null };
  const swap = SWAP[SHARP[out.root] + out.q];
  return swap ? parseChord(swap) : out;
}
export const hasOpen = ch => !!OPEN[SHARP[ch.root] + ch.q];
export function easyVersion(chs) {
  let best = null;
  for (let capo = 0; capo <= 7; capo++) {
    const shapes = chs.map(c => simplify(transpose(c, -capo)));
    const cost = shapes.filter(c => !hasOpen(c)).length / (chs.length || 1) + capo * 0.03;
    if (!best || cost < best.cost - 1e-9) best = { capo, shapes, cost };
  }
  return best;
}

export function suggestScales(key, chs) {
  const r = key.root, blues = chs.length && chs.every(c => ['7', '9', '13'].includes(c.q));
  if (blues) return [[r, 'Minor pentatonic', 'the safe blues choice'], [r, 'Blues', 'adds the flat fifth'], [r, 'Mixolydian', 'follows the dominant chords']];
  if (key.minor) {
    const out = [[r, 'Minor pentatonic', 'five notes, none of them clash'], [r, 'Natural minor', 'the full key']];
    if (chs.some(c => c.root === mod12(r + 7) && !isMinor(c))) out.push([r, 'Harmonic minor', 'over the major V chord']);
    return out;
  }
  return [[r, 'Major pentatonic', 'five notes, none of them clash'], [r, 'Major', 'the full key'], [mod12(r + 9), 'Minor pentatonic', 'same notes as the major pentatonic, the familiar box']];
}

export const PROGRESSIONS = {
  '12-bar blues': { bars: 'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', scale: 'Minor pentatonic', style: 'Blues shuffle' },
  'Minor blues': { bars: 'i7 i7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7', scale: 'Minor pentatonic', style: 'Blues shuffle' },
  'Pop: I V vi IV': { bars: 'I V vi IV', scale: 'Major pentatonic', style: 'Rock' },
  'Fifties: I vi IV V': { bars: 'I vi IV V', scale: 'Major', style: 'Ballad' },
  'Three chords: I IV V': { bars: 'I IV I V', scale: 'Major pentatonic', style: 'Rock' },
  'Minor: i bVI bIII bVII': { bars: 'i bVI bIII bVII', scale: 'Natural minor', style: 'Rock' },
  'Andalusian: i bVII bVI V': { bars: 'i bVII bVI V', scale: 'Harmonic minor', style: 'Ballad' },
  'Jazz: ii V I': { bars: 'ii7 V7 Imaj7 Imaj7', scale: 'Major', style: 'Jazz swing' },
  'Jazz minor: ii V i': { bars: 'iiø V7b9 i7 i7', scale: 'Harmonic minor', style: 'Jazz swing' },
  'Turnaround: I vi ii V': { bars: 'Imaj7 vi7 ii7 V7', scale: 'Major', style: 'Jazz swing' },
  'Dorian vamp: i IV': { bars: 'i7 IV7', scale: 'Dorian', style: 'Funk' },
  'Mixolydian vamp: I bVII': { bars: 'I bVII', scale: 'Mixolydian', style: 'Rock' },
  'Lydian vamp: I II': { bars: 'Imaj7 II', scale: 'Lydian', style: 'Ballad' },
  'Phrygian vamp: i bII': { bars: 'i bII', scale: 'Phrygian', style: 'Ballad' },
  'One chord, major': { bars: 'I', scale: 'Major', style: 'Drone' },
  'One chord, minor': { bars: 'i', scale: 'Natural minor', style: 'Drone' },
};
export const progressionBars = (name, key) => PROGRESSIONS[name].bars.split(' ').map(r => fromRoman(r, key));
