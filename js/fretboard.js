// SVG fretboard diagram and chord boxes. Dots: { string 0-5, fret, kind: root|tone|scale|target, label }.
const W = 1000, H = 196, X0 = 50, X1 = 992, Y0 = 22, GAP = 27;

export class Fretboard {
  constructor(svg, frets = 15) {
    this.svg = svg; this.frets = frets; this.dots = []; this.live = []; this.flip = false;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.draw();
  }
  wire(n) { return X0 + (1 - 2 ** (-n / 12)) / (1 - 2 ** (-this.frets / 12)) * (X1 - X0); }
  x(f) { return f === 0 ? X0 - 24 : (this.wire(f - 1) + this.wire(f)) / 2; }
  y(s) { return Y0 + (this.flip ? s : 5 - s) * GAP; }
  set(dots) { this.dots = dots; this.draw(); }
  setLive(live) {
    const key = JSON.stringify(live);
    if (key === this.liveKey) return;
    this.liveKey = key; this.live = live;
    this.svg.querySelector('.fb-live').innerHTML = this.liveMarkup();
  }
  liveMarkup() {
    return this.live.map(d => `<circle class="fb-ring ${d.ok ? 'ok' : 'off'}" cx="${this.x(d.fret)}" cy="${this.y(d.string)}" r="16"/>`).join('');
  }
  draw() {
    const bottom = Y0 + 5 * GAP, mid = Y0 + 2.5 * GAP;
    let s = `<defs><linearGradient id="fb-grain" x2="0" y2="1"><stop offset="0" stop-color="#4a2f20"/><stop offset=".5" stop-color="#3a2418"/><stop offset="1" stop-color="#2c1a11"/></linearGradient></defs>
      <rect class="fb-wood" x="${X0}" y="${Y0 - 10}" width="${X1 - X0}" height="${5 * GAP + 20}" rx="4"/>`;
    for (const f of [3, 5, 7, 9, 12, 15].filter(f => f <= this.frets)) {
      const x = this.x(f);
      s += f === 12 ? `<circle class="fb-inlay" cx="${x}" cy="${mid - GAP}" r="6"/><circle class="fb-inlay" cx="${x}" cy="${mid + GAP}" r="6"/>` : `<circle class="fb-inlay" cx="${x}" cy="${mid}" r="6"/>`;
      s += `<text class="fb-num" x="${x}" y="${H - 6}">${f}</text>`;
    }
    for (let n = 0; n <= this.frets; n++) s += `<line class="${n ? 'fb-fret' : 'fb-nut'}" x1="${this.wire(n)}" x2="${this.wire(n)}" y1="${Y0 - 10}" y2="${bottom + 10}"/>`;
    for (let i = 0; i < 6; i++) s += `<line class="fb-string" x1="${X0}" x2="${X1}" y1="${this.y(i)}" y2="${this.y(i)}" stroke-width="${3.2 - i * 0.45}"/>`;
    for (const d of this.dots) {
      if (d.fret > this.frets) continue;
      s += `<g class="fb-dot ${d.kind}"><circle cx="${this.x(d.fret)}" cy="${this.y(d.string)}" r="11.5"/><text x="${this.x(d.fret)}" y="${this.y(d.string) + 4.5}">${d.label ?? ''}</text></g>`;
    }
    this.svg.innerHTML = s + `<g class="fb-live">${this.liveMarkup()}</g>`;
  }
}

// Vertical chord box. frets: per string low E first, null = muted. fingers: optional string like "x32010".
export function chordBox(name, v) {
  const fretted = v.frets.filter(f => f > 0), base = Math.max(...fretted, 0) > 4 ? Math.min(...fretted) : 1;
  const x = s => 18 + s * 14, y = f => 26 + (f - base + 0.5) * 18;
  let s = `<svg class="box" viewBox="0 0 116 138" role="img" aria-label="${name} chord"><text class="box-name" x="53" y="13">${name}</text>`;
  for (let i = 0; i < 6; i++) s += `<line x1="${x(i)}" x2="${x(i)}" y1="26" y2="116"/>`;
  for (let i = 0; i <= 5; i++) s += `<line class="${i === 0 && base === 1 ? 'box-nut' : ''}" x1="18" x2="88" y1="${26 + i * 18}" y2="${26 + i * 18}"/>`;
  if (base > 1) s += `<text class="box-base" x="98" y="${y(base) + 4}">${base}fr</text>`;
  if (v.barre) {
    const a = v.frets.indexOf(v.barre), b = v.frets.lastIndexOf(v.barre);
    s += `<rect class="box-dot" x="${x(a) - 6}" y="${y(v.barre) - 6}" width="${x(b) - x(a) + 12}" height="12" rx="6"/><text class="box-finger" x="${(x(a) + x(b)) / 2}" y="${y(v.barre) + 3.2}">1</text>`;
  }
  v.frets.forEach((f, i) => {
    if (f == null) s += `<text class="box-mark" x="${x(i)}" y="22">×</text>`;
    else if (f === 0) s += `<circle class="box-open" cx="${x(i)}" cy="19" r="3.2"/>`;
    else if (f !== v.barre) s += `<circle class="box-dot" cx="${x(i)}" cy="${y(f)}" r="6"/>` + (v.fingers && v.fingers[i] > 0 ? `<text class="box-finger" x="${x(i)}" y="${y(f) + 3.2}">${v.fingers[i]}</text>` : '');
  });
  return s + `<text class="box-label" x="53" y="132">${v.label}</text></svg>`;
}

// The four corners to click when marking the fretboard, drawn as the camera sees a guitar: thickest string on top.
// n: how many corners are already clicked (the next one is highlighted); omit to show all four.
export function cornerGuide(n) {
  const x = f => 26 + (1 - 2 ** (-f / 12)) * 2 * 196, top = f => 28 - f * 0.5, bot = f => 68 + f * 0.5;
  const at = [[x(0), top(0)], [x(12), top(12)], [x(12), bot(12)], [x(0), bot(0)]];
  let s = `<svg class="guide" viewBox="0 0 248 110" role="img" aria-label="The four corners of the fretboard: nut and 12th fret, on the thickest and the thinnest string's side">
    <path class="guide-head" d="M${x(0)} ${top(0) + 2} L4 ${top(0) - 4} V${bot(0) + 4} L${x(0)} ${bot(0) - 2}Z"/>
    <path class="guide-wood" d="M${x(0)} ${top(0)} L${x(12)} ${top(12)} V${bot(12)} L${x(0)} ${bot(0)}Z"/>`;
  for (let f = 0; f <= 12; f++) s += `<line class="${f ? 'guide-fret' : 'guide-nut'}" x1="${x(f)}" x2="${x(f)}" y1="${top(f)}" y2="${bot(f)}"/>`;
  for (const f of [3, 5, 7, 9, 12]) for (const k of f === 12 ? [0.3, 0.7] : [0.5]) s += `<circle class="guide-inlay" cx="${(x(f - 1) + x(f)) / 2}" cy="${top(f) + (bot(f) - top(f)) * k}" r="2.4"/>`;
  for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6; s += `<line class="guide-string" x1="${x(0)}" x2="${x(12)}" y1="${top(0) + (bot(0) - top(0)) * k}" y2="${top(12) + (bot(12) - top(12)) * k}" stroke-width="${2 - i * 0.28}"/>`; }
  s += `<text x="${x(0)}" y="104">nut</text><text x="${x(12)}" y="104">12th fret</text><text class="guide-side" x="${x(6)}" y="10">thickest string</text>`;
  at.forEach(([cx, cy], i) => { s += `<g class="guide-pt ${n == null || i === n ? 'now' : i < n ? 'done' : ''}"><circle cx="${cx}" cy="${cy}" r="9"/><text x="${cx}" y="${cy + 3.6}">${i + 1}</text></g>`; });
  return s + '</svg>';
}
