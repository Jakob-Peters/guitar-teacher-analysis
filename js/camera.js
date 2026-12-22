// Webcam view: marking the fretboard, following it, hand tracking and the overlay drawn on the real fretboard.
import { invert3, mul3, fretU, dotU, stringV, locate, SHAPE, poseFromCorners, cornersFromPose, boardPoint, boardCoords } from './geometry.js';
import { snap, follow, aspect } from './tracker.js';

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const TIPS = [8, 12, 16, 20];
const CORNERS = ['the nut, on the thickest string\'s side', 'the 12th fret (double dot), thickest string\'s side', 'the 12th fret, thinnest string\'s side', 'the nut, thinnest string\'s side'];
const LOCKED = 'Following your fretboard. If the lines sit on the wrong frets, drag a corner or press C to mark it again.';
const COLORS = { root: '#d6442f', tone: '#f6ecd4', scale: '#9fd8bf', target: '#f2b23e' };
const NECK = 400;   // the tracker looks at the neck at about this many pixels long

async function loadHands() {
  const { FilesetResolver, HandLandmarker } = await import(`${MP}/vision_bundle.mjs`);
  const files = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
  return HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 2 });
}

export class Camera {
  on = false; mirror = true; follow = true; fingers = []; lock = false; shape = SHAPE; lost = 0;

  // opts: quad (saved corners, 0-1 coordinates), shape (saved board taper), getDots(), onStatus(text, kind: mark|ok|warn), onQuad(quad, shape)
  constructor(canvas, opts) {
    Object.assign(this, { canvas, ctx: canvas.getContext('2d'), quad: [], ...opts });
    this.shape ||= SHAPE;
    this.video = Object.assign(document.createElement('video'), { playsInline: true, muted: true });
    this.small = document.createElement('canvas');
    this.sctx = this.small.getContext('2d', { willReadFrequently: true });
    canvas.addEventListener('pointerdown', e => this.down(e));
    canvas.addEventListener('pointermove', e => this.move(e));
    canvas.addEventListener('pointerup', () => this.up());
    canvas.addEventListener('pointercancel', () => this.up());
  }
  async start() {
    const file = new URLSearchParams(location.search).get('video');   // ?video=clip.mp4 plays a recording instead of the webcam
    if (file) Object.assign(this.video, { src: file, loop: true });
    else this.video.srcObject = this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } } });
    await this.video.play();
    this.on = true;
    this.prompt();
    if (!this.hands) loadHands().then(h => { this.hands = h; }, () => this.onStatus('Hand tracking could not load. It needs an internet connection the first time. The overlay still works without it.', 'warn'));
  }
  stop() {
    this.stream?.getTracks().forEach(t => t.stop());
    this.on = false; this.fingers = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
  calibrate() { this.quad = []; this.prompt(); }
  prompt() {
    const n = this.quad.length;
    this.onStatus(n < 4 ? `Click corner ${n + 1} of 4: ${CORNERS[n]}. Roughly is fine.` : LOCKED, n < 4 ? 'mark' : 'ok');
  }
  point(e) { const r = this.canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }
  down(e) {
    if (!this.on) return;
    const p = this.point(e);
    if (this.quad.length < 4) {
      this.quad.push(p);
      this.fresh = this.quad.length === 4;   // snap the outline to the frets on the next clean frame
      return this.prompt();
    }
    const aspect = this.canvas.height / this.canvas.width;
    this.drag = { i: this.quad.findIndex(q => Math.hypot(q.x - p.x, (q.y - p.y) * aspect) < 0.025), last: p };
    this.canvas.setPointerCapture(e.pointerId);
  }
  move(e) {
    if (!this.drag) return;
    const p = this.point(e), dx = p.x - this.drag.last.x, dy = p.y - this.drag.last.y;
    for (const q of this.drag.i < 0 ? this.quad : [this.quad[this.drag.i]]) { q.x += dx; q.y += dy; }
    this.drag.last = p;
  }
  up() { if (this.drag) { this.drag = null; this.changed(); } }
  changed() { this.vel = this.ref = null; this.onQuad?.(this.quad, this.shape); }

  blit(ctx, w, h) {
    ctx.save();
    if (this.mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.drawImage(this.video, 0, 0, w, h);
    ctx.restore();
  }
  frame(now) {
    const v = this.video, c = this.canvas, ctx = this.ctx;
    if (!this.on || v.readyState < 2) return;
    if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
    const w = c.width, h = c.height;
    this.blit(ctx, w, h);
    // Hands are detected on the unmirrored video; only the picture is mirrored.
    if (this.hands && v.currentTime !== this.seen) {
      this.seen = v.currentTime;
      try { this.result = this.hands.detectForVideo(v, now); } catch { /* skip this frame */ }
    }
    if (this.quad.length < 4) { this.fingers = []; return this.drawCorners(w, h); }
    if (this.fresh) this.mark(w, h); else if (this.follow && !this.drag) this.track(w, h);
    const G = this.pose(w, h);
    this.drawBoard(G, w);
    this.fingers = this.readFingers(invert3(G), w, h);
    for (const f of this.fingers) {
      ctx.beginPath(); ctx.arc(f.x, f.y, w / 110, 0, 7);
      ctx.lineWidth = w / 400; ctx.strokeStyle = '#f2b23e'; ctx.stroke();
    }
  }
  pose(w, h, quad = this.quad) { return poseFromCorners(quad.map(q => ({ x: q.x * w, y: q.y * h })), this.shape); }
  setPose(G, w, h) { this.quad = cornersFromPose(G, this.shape).map(p => ({ x: p.x / w, y: p.y / h })); }
  // Grey copy of the freshly drawn frame (before any overlay), shrunk so the neck is about NECK pixels long. T takes frame pixels to its pixels.
  grey(w, h) {
    const c = this.quad, len = Math.hypot((c[1].x - c[0].x) * w, (c[1].y - c[0].y) * h), k = Math.min(1, NECK / len), s = this.small;
    const gw = Math.round(w * k), gh = Math.round(h * k);
    if (s.width !== gw || s.height !== gh) { s.width = gw; s.height = gh; }
    this.sctx.drawImage(this.canvas, 0, 0, gw, gh);
    const d = this.sctx.getImageData(0, 0, gw, gh).data, gray = new Uint8Array(gw * gh);
    for (let i = 0, j = 0; i < gray.length; i++, j += 4) gray[i] = (d[j] * 3 + d[j + 1] * 6 + d[j + 2]) / 10;
    return { gray, gw, gh, T: [gw / w, 0, 0, 0, gh / h, 0, 0, 0, 1] };
  }
  // After the four clicks: find the real frets next to them and measure the board's taper.
  mark(w, h) {
    const { gray, gw, gh, T } = this.grey(w, h), r = snap(gray, gw, gh, this.quad.map(q => ({ x: q.x * gw, y: q.y * gh })));
    this.fresh = false; this.lock = r.ok; this.lost = 0;
    if (r.ok) { this.shape = r.shape; this.setPose(mul3(invert3(T), r.G), w, h); } else this.shape = SHAPE;
    this.onStatus(r.ok ? LOCKED : 'Could not find the frets near your marks. Check that the fretboard is lit and facing the camera, then press C to mark again. Your outline is shown as you clicked it.', r.ok ? 'ok' : 'warn');
    this.changed();
  }
  // Follow the guitar: each frame, look for the fret wires and board edges near where they were heading and move the outline onto them.
  track(w, h) {
    const { gray, gw, gh, T } = this.grey(w, h), was = this.quad;
    const ahead = this.vel ? was.map((q, i) => ({ x: q.x + this.vel[i].x, y: q.y + this.vel[i].y })) : was;
    this.ref ||= aspect(this.pose(w, h), this.shape);
    const G = follow(gray, gw, gh, mul3(T, this.pose(w, h, ahead)), this.shape, this.ref, this.lost);
    this.lock = !!G;
    if (G) {
      this.setPose(mul3(invert3(T), G), w, h);
      this.vel = this.lost ? null : this.quad.map((q, i) => ({ x: q.x - was[i].x, y: q.y - was[i].y }));
      if (this.lost > 45) this.onStatus(LOCKED, 'ok');
      this.lost = 0;
    } else {
      this.vel = null;
      if (++this.lost === 45) this.onStatus('Lost sight of the fretboard. Show the whole neck, nut included, at about the distance it was; it locks on again by itself. Or press C to mark it again.', 'warn');
    }
  }
  readFingers(inv, w, h) {
    let best = [];
    for (const hand of this.result?.landmarks || []) {
      const f = TIPS.map((t, i) => {
        const x = (this.mirror ? 1 - hand[t].x : hand[t].x) * w, y = hand[t].y * h, b = boardCoords(inv, this.shape, x, y), at = locate(b.u, b.v);
        return at && { ...at, finger: i + 1, x, y };
      }).filter(Boolean);
      if (f.length > best.length) best = f;
    }
    return best.length >= 2 ? best : [];
  }
  drawCorners(w, h) {
    const ctx = this.ctx;
    this.quad.forEach((q, i) => {
      ctx.beginPath(); ctx.arc(q.x * w, q.y * h, w / 90, 0, 7);
      ctx.fillStyle = '#f2b23e'; ctx.fill();
      ctx.fillStyle = '#1c130d'; ctx.font = `600 ${w / 70}px Barlow, sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(i + 1, q.x * w, q.y * h + w / 210);
    });
  }
  drawBoard(G, w) {
    const ctx = this.ctx, at = (u, v) => boardPoint(G, this.shape, u, v), line = (a, b) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };
    ctx.strokeStyle = this.lock || !this.follow ? 'rgba(243,238,221,.5)' : 'rgba(226,80,58,.8)';
    for (let n = 0; n <= 15; n++) { ctx.lineWidth = n ? w / 800 : w / 300; line(at(fretU(n), 0), at(fretU(n), 1)); }
    ctx.lineWidth = w / 800;
    line(at(0, 0), at(fretU(15), 0)); line(at(0, 1), at(fretU(15), 1));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(243,238,221,.85)'; ctx.font = `500 ${w / 85}px Barlow, sans-serif`;
    for (const n of [3, 5, 7, 9, 12, 15]) { const p = at(dotU(n), -0.4); ctx.fillText(n, p.x, p.y); }
    for (const d of this.getDots()) {
      const u = dotU(d.fret), p = at(u, stringV(d.string)), q = at(u, stringV(d.string) + 0.17);
      const r = Math.max(w / 180, Math.hypot(p.x - q.x, p.y - q.y) * 0.46);
      ctx.globalAlpha = d.kind === 'scale' ? 0.75 : 0.95;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7);
      ctx.fillStyle = COLORS[d.kind]; ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = w / 900; ctx.strokeStyle = '#1c130d'; ctx.stroke();
      if (d.label && r > w / 140) { ctx.fillStyle = d.kind === 'root' ? '#fff' : '#1c130d'; ctx.font = `600 ${r * 1.05}px Barlow, sans-serif`; ctx.fillText(d.label, p.x, p.y + r * 0.08); }
    }
    for (const q of this.quad) { const p = { x: q.x * w, y: q.y * this.canvas.height }; ctx.beginPath(); ctx.arc(p.x, p.y, w / 160, 0, 7); ctx.fillStyle = '#f2b23e'; ctx.fill(); }
  }
}
