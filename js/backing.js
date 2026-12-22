// Backing band synthesised with Web Audio: drums, bass and chords, one chord per bar.
import { CHORDS, isMinor, midiToFreq, mod12 } from './theory.js';

const all = n => [...Array(n).keys()];
// Per bar: steps, drum hits by step, bass notes by step (semitones above the root, '3' = the chord's third,
// '6' = sixth or flat seventh, 'a' = a semitone below the next root), chord hits and how many steps each rings.
export const STYLES = {
  'Rock': { steps: 8, kick: [0, 3, 4], snare: [2, 6], hat: all(8), bass: [0, 0, 0, 0, 0, 0, 0, 0], comp: [0], hold: 8 },
  'Ballad': { steps: 8, kick: [0, 5], snare: [4], hat: [0, 2, 4, 6], bass: [0, , , 0, , , 7, ], bassHold: 3, comp: [0], hold: 8 },
  'Blues shuffle': { steps: 12, kick: [0, 6], snare: [3, 9], hat: [0, 2, 3, 5, 6, 8, 9, 11], bass: [0, , , '3', , , 7, , , '6', , ], bassHold: 3, comp: [0, 5], hold: 2 },
  'Funk': { steps: 16, kick: [0, 6, 10], snare: [4, 12], hat: all(16), bass: [0, , , 0, , , 12, 10, , , 0, , , , 7, ], comp: [3, 7, 10, 14], hold: 1 },
  'Jazz swing': { steps: 12, kick: [], snare: [], hat: [3, 9], ride: [0, 3, 5, 6, 9, 11], bass: [0, , , '3', , , 7, , , 'a', , ], bassHold: 3, comp: [0, 5], hold: 2 },
  'Drone': { steps: 4, kick: [], snare: [], hat: [], bass: [0, , , ], bassHold: 4, comp: [0], hold: 4 },
  'Metronome': { steps: 4, kick: [], snare: [], hat: [], click: true, bass: [], comp: [] },
};

export class Backing {
  bpm = 90; style = 'Rock'; bars = []; playing = false; volume = 0.7;
  onBar = () => {};

  init() {
    if (this.ctx) return;
    const ctx = this.ctx = new AudioContext();
    this.out = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    this.out.connect(comp).connect(ctx.destination);
    const n = ctx.sampleRate, buf = this.noise = ctx.createBuffer(1, n, n), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  start() {
    if (!this.bars.length) return;
    this.init();
    this.ctx.resume();
    this.out.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    this.step = 0; this.bar = 0; this.next = this.ctx.currentTime + 0.1; this.playing = true;
    this.timer = setInterval(() => this.tick(), 25);
  }
  stop() {
    clearInterval(this.timer);
    this.playing = false;
    this.out?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
  }
  setVolume(v) { this.volume = v; if (this.playing) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02); }
  tick() {
    const st = STYLES[this.style];
    while (this.next < this.ctx.currentTime + 0.12) {
      this.schedule(st, this.step, this.next);
      this.next += 240 / this.bpm / st.steps;
      if (++this.step >= st.steps) { this.step = 0; this.bar = (this.bar + 1) % this.bars.length; }
    }
  }
  schedule(st, step, t) {
    const len = 240 / this.bpm / st.steps, ch = this.bars[this.bar % this.bars.length], next = this.bars[(this.bar + 1) % this.bars.length];
    if (step === 0) { const i = this.bar; setTimeout(() => this.playing && this.onBar(i, ch, next), (t - this.ctx.currentTime) * 1000); }
    if (st.click) this.click(t, step === 0);
    if (st.kick.includes(step)) this.kick(t);
    if (st.snare.includes(step)) this.noiseHit(t, 1800, 'bandpass', 0.16, 0.5);
    if (st.hat.includes(step)) this.noiseHit(t, 7500, 'highpass', 0.035, st.steps === 16 && step % 2 ? 0.08 : 0.16);
    if (st.ride?.includes(step)) this.noiseHit(t, 6000, 'highpass', 0.18, 0.1);
    const b = st.bass[step];
    if (b != null) {
      const root = 28 + mod12(ch.root - 4), nextRoot = 28 + mod12(next.root - 4);
      const semis = b === '3' ? (isMinor(ch) ? 3 : 4) : b === '6' ? (isMinor(ch) ? 10 : 9) : b === 'a' ? nextRoot - 1 - root : b;
      this.bassNote(t, root + semis, len * (st.bassHold || 1) * 0.92);
    }
    if (st.comp.includes(step)) this.chord(t, ch, len * st.hold * 0.95);
  }
  env(t, peak, dur, attack = 0.005) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.setTargetAtTime(peak * 0.6, t + attack, 0.2);
    g.gain.setTargetAtTime(0.0001, t + dur, 0.04);
    g.connect(this.out);
    return g;
  }
  osc(type, freq, t, dur, dest) {
    const o = this.ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    o.connect(dest); o.start(t); o.stop(t + dur + 0.3);
    return o;
  }
  kick(t) {
    const o = this.osc('sine', 150, t, 0.3, this.env(t, 0.9, 0.12, 0.002));
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  }
  noiseHit(t, freq, type, dur, vol) {
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.out);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  click(t, accent) { this.osc('square', accent ? 1600 : 1000, t, 0.03, this.env(t, accent ? 0.5 : 0.25, 0.02, 0.001)); }
  bassNote(t, midi, dur) {
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 420;
    f.connect(this.env(t, 0.55, dur));
    this.osc('sawtooth', midiToFreq(midi), t, dur, f);
    this.osc('sine', midiToFreq(midi), t, dur, f);
  }
  chord(t, ch, dur) {
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 1500;
    f.connect(this.env(t, 0.16, dur, 0.012));
    const root = 48 + mod12(ch.root);
    for (const iv of CHORDS[ch.q].slice(0, 5)) {
      const m = root + (iv === 2 && CHORDS[ch.q].length > 3 ? 14 : iv);
      this.osc('sawtooth', midiToFreq(m), t, dur, f).detune.value = 5;
      this.osc('triangle', midiToFreq(m), t, dur, f);
    }
  }
}
