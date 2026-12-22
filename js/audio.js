// Microphone listening: single-note pitch (McLeod pitch method) and chords (chroma against templates).
import { CHORDS, freqToMidi, mod12 } from './theory.js';

// Returns { freq, clarity } or null. buf: Float32Array of samples.
export function detectPitch(buf, sr, fmin = 70) {
  const maxLag = Math.min(Math.floor(sr / fmin), buf.length >> 1), W = buf.length - maxLag;
  const nsdf = new Float32Array(maxLag + 1);
  for (let t = 1; t <= maxLag; t++) {
    let ac = 0, m = 0;
    for (let i = 0; i < W; i++) { const a = buf[i], b = buf[i + t]; ac += a * b; m += a * a + b * b; }
    nsdf[t] = m ? 2 * ac / m : 0;
  }
  // One peak per positive lobe after the first zero crossing; take the first that is nearly as high as the highest.
  const peaks = [];
  let t = 1;
  while (t < maxLag && nsdf[t] > 0) t++;
  for (let cur = -1; t < maxLag; t++) {
    if (nsdf[t] <= 0) { cur = -1; continue; }
    if (cur < 0) { cur = peaks.length; peaks.push(t); } else if (nsdf[t] > nsdf[peaks[cur]]) peaks[cur] = t;
  }
  if (!peaks.length) return null;
  const top = Math.max(...peaks.map(p => nsdf[p]));
  const p = peaks.find(p => nsdf[p] >= 0.9 * top);
  const a = nsdf[p - 1], b = nsdf[p], c = nsdf[Math.min(p + 1, maxLag)], d = a - 2 * b + c;
  return { freq: sr / (p + (d ? 0.5 * (a - c) / d : 0)), clarity: b };
}

// 12-bin pitch-class energy from a dB spectrum, using spectral peaks between 70 and 1600 Hz.
export function chromaFromSpectrum(db, sr, fftSize) {
  const c = new Float32Array(12), hz = sr / fftSize, hi = Math.min(Math.floor(1600 / hz), db.length - 2);
  let floor = -Infinity;
  for (let i = Math.ceil(70 / hz); i <= hi; i++) floor = Math.max(floor, db[i]);
  floor -= 40;
  for (let i = Math.ceil(70 / hz); i <= hi; i++) {
    const b = db[i], a = db[i - 1], d = db[i + 1];
    if (b < floor || b <= a || b < d) continue;
    const f = (i + 0.5 * (a - d) / (a - 2 * b + d)) * hz;
    c[mod12(Math.round(freqToMidi(f)))] += 10 ** (b / 20) / (1 + f / 800);
  }
  const max = Math.max(...c);
  if (max > 0) for (let i = 0; i < 12; i++) c[i] /= max;
  return c;
}

const TEMPLATES = ['', 'm', '7', 'maj7', 'm7', 'sus4', 'sus2', 'dim', '5'];
// How well a chroma vector fits one chord: mean of its tones minus mean of the rest, 1 = perfect.
export function chordFit(c, root, q) {
  const iv = CHORDS[q].slice(0, 4);
  let inside = 0, total = 0, weakest = 1;
  for (let i = 0; i < 12; i++) total += c[i];
  for (const i of iv) { const v = c[mod12(root + i)]; inside += v; weakest = Math.min(weakest, v); }
  return { score: inside / iv.length - (total - inside) / (12 - iv.length), weakest };
}
export function chordFromChroma(c) {
  let best = null;
  for (let root = 0; root < 12; root++) for (const q of TEMPLATES) {
    const { score, weakest } = chordFit(c, root, q);
    if (weakest < 0.2) continue;
    // A third, second or fourth is sounding: not a power chord.
    if (q === '5' && (Math.max(c[mod12(root + 3)], c[mod12(root + 4)]) > 0.15 || Math.max(c[mod12(root + 2)], c[mod12(root + 5)]) > 0.3)) continue;
    const s = score - (q.length > 1 ? 0.03 : 0) - (q.startsWith('sus') ? 0.02 : 0);
    if (!best || s > best.score) best = { root, q, score: s };
  }
  return best && best.score > 0.45 ? best : null;
}

export class Listener {
  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    this.ctx = new AudioContext();
    this.attach(this.ctx.createMediaStreamSource(this.stream));
  }
  attach(source) {
    this.an = source.context.createAnalyser();
    this.an.fftSize = 16384;
    this.an.smoothingTimeConstant = 0.5;
    source.connect(this.an);
    this.sr = source.context.sampleRate;
    this.time = new Float32Array(this.an.fftSize);
    this.freq = new Float32Array(this.an.frequencyBinCount);
    this.on = true;
  }
  stop() {
    this.stream?.getTracks().forEach(t => t.stop());
    this.ctx?.close();
    this.on = false;
  }
  // { level, note: { midi, cents, clarity } | null, chroma, chord: { root, q } | null }
  read() {
    this.an.getFloatTimeDomainData(this.time);
    const buf = this.time.subarray(this.time.length - 4096);
    let level = 0;
    for (let i = 0; i < buf.length; i++) level += buf[i] * buf[i];
    level = Math.sqrt(level / buf.length);
    if (level < 0.006) return { level, note: null, chroma: null, chord: null };
    this.an.getFloatFrequencyData(this.freq);
    const chroma = chromaFromSpectrum(this.freq, this.sr, this.an.fftSize);
    const p = detectPitch(buf, this.sr);
    let note = null;
    if (p && p.clarity > 0.88 && p.freq < 1400) {
      const m = freqToMidi(p.freq), midi = Math.round(m);
      note = { midi, cents: Math.round((m - midi) * 100), clarity: p.clarity };
    }
    return { level, note, chroma, chord: chordFromChroma(chroma) };
  }
}
