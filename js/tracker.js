// Fretboard tracker. Given a rough pose it looks for the real fret wires and the board's edges in the picture
// and returns the pose that puts the model on them. Nothing is remembered from earlier frames, so it cannot drift:
// every frame is measured against the fret spacing itself.
// The pose G maps the fretboard's plane to image pixels (see geometry.js).
import { fretU, project, mul3, halfWidth, poseFromCorners, SHAPE } from './geometry.js';

const NF = 15, X0 = -0.16, X1 = fretU(NF) + 0.03, YH = 0.14;
// Where each wire's centre is. The nut is a wide strip whose front edge is fret 0, so its centre sits a little behind it.
const FRETS = Array.from({ length: NF + 1 }, (_, n) => n ? fretU(n) : -0.008);
const GAP = FRETS.map((x, n) => Math.min(n ? x - FRETS[n - 1] : 1, n < NF ? FRETS[n + 1] - x : 1));
const BAND = [-0.43, 0.43], BAND_HALF = 0.33;   // two strips along the neck, one each side of the centre line (shares of the half width)
const SBINS = 81, SMAX = 1.6, STEP = 6;         // across-the-neck profile used to find the board's edges

const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };

function gauss(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (Math.abs(A[p][i]) < 1e-12) return null;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / A[i][i];
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  for (let i = n - 1; i >= 0; i--) { for (let c = i + 1; c < n; c++) b[i] -= A[i][c] * b[c]; b[i] /= A[i][i]; }
  return b;
}

// Weighted least squares over equations { row, rhs, wt, data }, re-weighted so that outliers among the data stop counting.
function solve(eqs, tol) {
  let p = null;
  for (const e of eqs) e.rob = 1;
  for (let it = 0; it < 4; it++) {
    const n = eqs[0].row.length, A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
    for (const { row, rhs, wt, rob } of eqs) {
      const k = wt * rob;
      for (let i = 0; i < n; i++) { if (!row[i]) continue; b[i] += k * row[i] * rhs; for (let j = 0; j < n; j++) A[i][j] += k * row[i] * row[j]; }
    }
    p = gauss(A, b);
    if (!p) return null;
    const data = eqs.filter(e => e.data);
    for (const e of data) e.res = e.rhs - e.row.reduce((s, v, i) => s + v * p[i], 0);
    const c = 3 * Math.max(tol, Math.min(3 * tol, 1.4826 * median(data.map(e => Math.abs(e.res)))));
    for (const e of data) { const r = e.res / c; e.rob = Math.abs(r) < 1 ? (1 - r * r) ** 2 : 0; }
  }
  return p;
}

// One measurement pass. range: how far along the neck (in neck lengths) to look for the fret pattern as a whole;
// stretch, bend: how much longer or shorter, and how much more or less foreshortened, the pattern may be than predicted
// (for marking, where the 12th-fret click may be on the wrong fret and the clicked widths say little about perspective);
// win: how far each single fret may sit from where the pattern says; yRange: how far to look for each edge (in half widths);
// stiff: the start is last frame's pose, so the neck can only have moved the way a rigid thing moves.
export function fitNeck(gray, w, h, G, shape, { range = 0.06, stretch = 0, bend = 0, win = 0.02, yRange = 0.3, minFrets = 5, stiff = false } = {}) {
  const a = project(G, 0, 0), b = project(G, 1, 0);
  const S = Math.max(160, Math.min(420, Math.round(Math.hypot(b.x - a.x, b.y - a.y))));
  const W = Math.round((X1 - X0) * S), H = Math.round(2 * YH * S), d = Math.max(2, Math.round(0.009 * S));
  const colX = x => X0 + (x + 0.5) / S, rowOf = Y => (Y + YH) * S - 0.5;

  // 1. Straighten the neck: R is the picture resampled on the fretboard's plane (-1 where that leaves the frame).
  const R = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const Y = (y + 0.5) / S - YH;
    for (let x = 0; x < W; x++) {
      const X = colX(x), q = G[6] * X + G[7] * Y + G[8];
      const px = (G[0] * X + G[1] * Y + G[2]) / q, py = (G[3] * X + G[4] * Y + G[5]) / q, ix = Math.floor(px), iy = Math.floor(py);
      if (!(ix >= 0 && iy >= 0 && ix < w - 1 && iy < h - 1)) { R[y * W + x] = -1; continue; }
      const fx = px - ix, fy = py - iy, i = iy * w + ix;
      R[y * W + x] = (gray[i] * (1 - fx) + gray[i + 1] * fx) * (1 - fy) + (gray[i + w] * (1 - fx) + gray[i + w + 1] * fx) * fy;
    }
  }

  // 2. Mean brightness along the neck in the two strips. A fret wire is a thin line brighter (or darker) than the wood on both sides;
  //    fingers and other broad shapes are not, so `ridge` ignores them.
  const prof = BAND.map(c => {
    const m = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      const hw = halfWidth(shape, colX(x)), y0 = Math.round(rowOf((c - BAND_HALF) * hw)), y1 = Math.round(rowOf((c + BAND_HALF) * hw));
      let sum = 0;
      for (let y = y0; y <= y1; y++) { const v = R[y * W + x]; if (v < 0) { sum = NaN; break; } sum += v; }
      m[x] = sum / (y1 - y0 + 1);
    }
    return m;
  });
  const ridge = (m, x, pol) => {
    if (x < d || x >= W - d) return 0;
    const v = Math.min(pol * (m[x] - m[x - d]), pol * (m[x] - m[x + d]));
    return v > 0 ? v : 0;
  };
  // The fret pattern repeats itself one fret along at 94% size, so two things pin it down: the nut counts whichever way it contrasts
  // (bone on rosewood, black on maple), and a wire where "one fret before the nut" would be counts against.
  const xs = FRETS.map(X => (X - X0) * S - 0.5), reach = Math.round(range * S), x00 = -X0 * S - 0.5, before = (fretU(-1) - 0.008 - X0) * S - 0.5;
  const both = [1, -1].map(pol => prof.map(m => Float32Array.from(m, (_, x) => ridge(m, x, pol))));
  const nut = [0, 1].map(k => both[0][k].map((v, x) => Math.max(v, both[1][k][x])));
  let best = { score: -1 };
  for (const [j, pol] of [[0, 1], [1, -1]]) {
    const r = FRETS.map((_, n) => n ? both[j] : nut);   // r[n][strip][column]
    const at = (a, x) => Math.min(60, Math.max(a[x - 1] || 0, a[x] || 0, a[x + 1] || 0));
    // Pattern shifted by s pixels, stretched by z about the nut and foreshortened by c.
    const place = (s, z, c) => x => x00 + (x - x00) * z * (1 + c) / (1 + c * (x - x00) / S) + s;
    const comb = to => {
      let t = 0;
      for (let k = 0; k < 2; k++) { xs.forEach((x, n) => { t += at(r[n][k], Math.round(to(x))); }); t -= 2 * at(nut[k], Math.round(to(before))); }
      return t;
    };
    let to = place(0, 1, 0), score = comb(to);
    const floor = score * 1.15;   // only leave the predicted place for a clearly better one
    for (let c = -bend; c <= bend + 1e-9; c += 0.03) for (let z = 1 - stretch; z <= 1 + stretch + 1e-9; z += 0.004) for (let i = -reach; i <= reach; i++) {
      const cand = place(i, z, c), t = comb(cand);
      if (t > floor && t > score) { score = t; to = cand; }
    }
    if (score > best.score) best = { score, pol, r, to };
  }
  if (!best.to) return { ok: false, frets: 0, shape };   // nothing to measure: the pose points outside the picture
  const { pol, r } = best, guess = xs.map(best.to);

  // 3. Each fret wire, in each strip: the strongest ridge near where the pattern puts it.
  let found = [];
  for (let k = 0; k < 2; k++) FRETS.forEach((X, n) => {
    const c = Math.round(guess[n]), reachN = Math.max(2, Math.min(Math.round(win * S), Math.floor(0.38 * GAP[n] * S))), a = r[n][k];
    let x = -1, s = 2;
    for (let i = c - reachN; i <= c + reachN; i++) if (a[i] > s) { s = a[i]; x = i; }
    if (x < 0 || a[x - 1] > s || a[x + 1] > s) return;
    const l = a[x - 1], g = a[x + 1], den = l - 2 * s + g;
    found.push({ n, k, X, s, x: x + (den < 0 ? Math.max(-0.5, Math.min(0.5, 0.5 * (l - g) / den)) : 0) });
  });
  const typical = median(found.map(f => f.s));
  found = found.filter(f => f.s > 0.35 * typical);

  // Unknowns: a small correction on the plane,
  //   x' = x + d1 + d2 x + d3 y - h1 x^2 - h2 x y,   y' = y + d4 + d5 x + d6 y - h1 x y - h2 y^2.
  const tol = 1.2 / S, unit = i => [0, 0, 0, 0, 0, 0, 0, 0].map((_, j) => +(j === i));
  // Weak pulls towards "no change" for what the picture does not show this time (no edges found, too few frets for the perspective).
  const priors = [[3, 0.01], [7, 2e-3], [4, 1e-4], [5, 1e-4], [6, 1e-4], [0, 1e-7], [1, 1e-7], [2, 1e-7]].map(([i, wt]) => ({ row: unit(i), rhs: 0, wt }));
  // Between two frames the board keeps its proportions and its frets stay square to it: zoom and turn move both axes together.
  if (stiff) priors.push({ row: [0, 1, 0, 0, 0, 0, -1, 0], rhs: 0, wt: 0.2 }, { row: [0, 0, 1, 0, 0, 1, 0, 0], rhs: 0, wt: 0.2 }, { row: unit(7), rhs: 0, wt: 0.05 });
  const fretEqs = found.map(f => {
    const Y = BAND[f.k] * halfWidth(shape, f.X);
    return { row: [1, f.X, Y, -f.X * f.X, 0, 0, 0, -f.X * Y], rhs: (f.x - xs[f.n]) / S, wt: 1, data: true, f };
  });
  const fail = { ok: false, frets: 0, shape };
  if (fretEqs.length < 4 || !solve([...fretEqs, ...priors], tol)) return fail;
  const good = fretEqs.filter(e => Math.abs(e.res) < 2.5 * tol);
  const frets = [...new Set(good.map(e => e.f.n))];
  if (frets.length < minFrets) return { ...fail, frets: frets.length };

  // 4. The board's edges: every fret wire stops at them. Average the fret ridges across the neck in groups of four frets
  //    and look for where they start and stop.
  const edges = [];
  for (let g0 = 0; g0 <= NF; g0 += 4) {
    const sum = new Float32Array(SBINS), cnt = new Float32Array(SBINS);
    let X = 0, used = 0;
    for (let n = g0; n < g0 + 4 && n <= NF; n++) {
      const [t, u] = [0, 1].map(k => good.find(e => e.f.n === n && e.f.k === k)?.f);
      const f = t || u;
      if (!f) continue;
      const hw = halfWidth(shape, f.X), slope = t && u ? (u.x - t.x) / ((BAND[1] - BAND[0]) * hw * S) : 0, s0 = t && u ? (t.s + u.s) / 2 : f.s;
      X += f.X; used++;
      for (let i = 0; i < SBINS; i++) {
        const Y = (-SMAX + i * 2 * SMAX / (SBINS - 1)) * hw, y = Math.round(rowOf(Y)), x = Math.round(f.x + slope * (Y - BAND[f.k] * hw) * S);
        if (y < 1 || y >= H - 1 || x < d || x >= W - d) continue;
        let c = 0, l = 0, rr = 0, off = false;
        for (let j = -1; j <= 1; j++) { const o = (y + j) * W + x; if (R[o] < 0 || R[o - d] < 0 || R[o + d] < 0) off = true; c += R[o]; l += R[o - d]; rr += R[o + d]; }
        if (off) continue;
        sum[i] += Math.max(0, Math.min(1.5, Math.min(pol * (c - l), pol * (c - rr)) / 3 / s0)); cnt[i]++;
      }
    }
    if (used < 2) continue;
    X /= used;
    // Inside the board the ridges are there (F near 1), outside they are not. The edge is where the running total of F - half flips,
    // which a string or a finger crossing the wires does not disturb.
    const F = Array.from(sum, (v, i) => cnt[i] >= 2 ? v / cnt[i] : NaN), ds = 2 * SMAX / (SBINS - 1), mid = (SBINS - 1) / 2;
    const level = median(F.filter((v, i) => v === v && Math.abs(i - mid) * ds < 0.7)), half = level / 2;
    const mean = (i0, i1) => { let t = 0, c = 0; for (let i = Math.max(0, i0); i < Math.min(SBINS, i1); i++) if (F[i] === F[i]) { t += F[i]; c++; } return c ? t / c : NaN; };
    const edge = sign => {   // sign -1: low-E edge, +1: high-e edge
      let at = -1, low = Infinity, total = 0;
      for (let j = 0; j < mid; j++) {
        const i = sign < 0 ? j : SBINS - 1 - j, s = -SMAX + i * ds;
        if (Math.abs(s - sign) <= yRange && total < low) { low = total; at = i; }   // bin `at` is the first one inside
        total += F[i] === F[i] ? F[i] - half : 0;
      }
      if (at < 0 || !(level > 0.3)) return null;
      const out = at + sign, inside = mean(Math.min(at, at - sign * STEP), Math.max(at, at - sign * STEP) + 1), outside = mean(Math.min(out, out + sign * STEP), Math.max(out, out + sign * STEP) + 1);
      if (!(inside - outside > 0.3)) return null;
      const fo = F[out] === F[out] ? F[out] : 0, t = F[at] > fo ? Math.max(0, Math.min(1, (F[at] - half) / (F[at] - fo))) : 0.5;
      return -SMAX + (at + sign * t) * ds;   // where F crosses half, between the last outside bin and the first inside one
    };
    edges.push({ X, hw: halfWidth(shape, X), lo: edge(-1), hi: edge(1) });
  }
  const edgeEqs = edges.flatMap(e => [[e.lo, -1], [e.hi, 1]].filter(([s]) => s != null).map(([s, sign]) => {
    const Y = sign * e.hw;
    return { row: [0, 0, 0, -e.X * Y, 1, e.X, Y, -Y * Y], rhs: (s - sign) * e.hw, wt: 2, data: true };
  }));
  const p = solve([...good, ...edgeEqs, ...priors], tol);
  if (!p || Math.abs(p[0]) > 0.3 || Math.abs(p[1]) > 0.3 || Math.abs(p[4]) > 0.15 || Math.abs(p[6]) > 0.5) return fail;
  // sure: the nut itself is seen in both strips with no wire where a fret before it would be, nearly every fret is there, and so are both
  // edges along the neck. Only then is this certainly the neck, on the right frets, rather than something fret-like.
  const stray = k => Math.max(...[-2, -1, 0, 1, 2].map(i => nut[k][Math.round(before) + i] || 0)) > 0.6 * typical;
  const sure = frets.length >= 12 && [0, 1].every(k => good.some(e => !e.f.n && e.f.k === k)) && !(stray(0) && stray(1))
    && edges.filter(e => e.lo != null && e.hi != null).length >= 3;
  return { ok: true, sure, G: mul3(G, [1 + p[1], p[2], p[0], p[5], 1 + p[6], p[4], p[3], p[7], 1]), frets: frets.length, edges, shape };
}

// The board's real taper, from where its edges were found.
function measureShape(shape, edges) {
  const pts = edges.filter(e => e.lo != null && e.hi != null).map(e => ({ X: e.X, hw: e.hw * (e.hi - e.lo) / 2 }));
  if (pts.length < 2 || pts[pts.length - 1].X - pts[0].X < 0.3) return shape;
  const n = pts.length, mx = pts.reduce((s, p) => s + p.X, 0) / n, mh = pts.reduce((s, p) => s + p.hw, 0) / n;
  const slope = pts.reduce((s, p) => s + (p.X - mx) * (p.hw - mh), 0) / pts.reduce((s, p) => s + (p.X - mx) ** 2, 0);
  const a0 = 2 * (mh - slope * mx), a1 = a0 + 2 * slope;
  return a0 > 0.08 && a0 < 0.22 && a1 / a0 > 0.95 && a1 / a0 < 1.5 ? { a0, a1 } : shape;
}

// Marking: start from four roughly clicked corners, lock onto the frets nearest to them, then measure the board's own shape.
// Only the clicks' centre line and widths are used, with the frets square to it, so one sloppy click cannot twist the start.
export function snap(gray, w, h, quad) {
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const n = mid(quad[0], quad[3]), t = mid(quad[1], quad[2]), len = dist(n, t), ax = { x: (t.x - n.x) / len, y: (t.y - n.y) / len };
  const side = Math.sign((quad[3].x - quad[0].x) * -ax.y + (quad[3].y - quad[0].y) * ax.x) || 1;
  const at = (c, half) => ({ x: c.x - ax.y * half * side, y: c.y + ax.x * half * side });
  const w0 = dist(quad[0], quad[3]) / 2, w1 = dist(quad[1], quad[2]) / 2;
  let shape = { a0: 2 * w0 / len, a1: 2 * w1 / len }, G = poseFromCorners([at(n, -w0), at(t, -w1), at(t, w1), at(n, w0)], shape), last = null;
  // Wide search first, then settle; the shape is re-measured twice once the frets are locked.
  for (let i = 0; i < 14; i++) {
    const r = fitNeck(gray, w, h, G, shape, i < 6 ? { range: i ? 0 : 0.05, stretch: i ? 0 : 0.16, bend: i ? 0 : 0.3, win: i ? 0.05 : 0.012, yRange: 0.45, minFrets: 3 } : { range: 0 });
    if (!r.ok) break;
    if (i === 8 || i === 11) shape = measureShape(shape, r.edges); else G = r.G;
    last = r;
  }
  return { ok: !!last && last.frets >= 5, G, shape, frets: last?.frets || 0 };
}

const length = G => { const a = project(G, 0, 0), b = project(G, 1, 0); return Math.hypot(b.x - a.x, b.y - a.y); };
// How wide the board looks for its length, against its own shape. It changes as the guitar tilts, but only so far.
export function aspect(G, shape) {
  const [a, b, c, d] = [[0, -shape.a0 / 2], [0, shape.a0 / 2], [0, 0], [1, 0]].map(([x, y]) => project(G, x, y));
  return Math.hypot(b.x - a.x, b.y - a.y) / Math.hypot(d.x - c.x, d.y - c.y) / shape.a0;
}

// Where to look once the neck is lost: the last pose moved across the neck and turned, nearest first.
const SEEK = [];
for (let i = -10; i <= 10; i++) for (let j = -6; j <= 6; j++) if (i || j) SEEK.push([i * 0.04, j * 0.04]);
SEEK.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

// Tracking: the pose in this frame, starting from where the neck was heading; null when the frets are not there
// or the answer is not a shape the marked board could take. ref: the board's aspect when it was marked;
// lost: how many frames it has been gone. After a few, six more places are searched each frame, working outwards.
export function follow(gray, w, h, G, shape, ref, lost = 0) {
  const starts = [G];
  if (lost > 5) for (let i = 0; i < 6; i++) {
    const [dy, turn] = SEEK[((lost - 6) * 6 + i) % SEEK.length], c = Math.cos(turn), sn = Math.sin(turn);
    starts.push(mul3(G, [c, -sn, 0.5 - 0.5 * c, sn, c, dy - 0.5 * sn, 0, 0, 1]));
  }
  for (const [i, g] of starts.entries()) {
    // Nine frets or more: fewer can be matched by a neck that has slipped a fret along in a blurred frame.
    let r = fitNeck(gray, w, h, g, shape, { range: i ? 0.15 : lost ? 0.1 : 0.06, stiff: true, minFrets: 9 });
    for (let k = 0; r.ok && k < (i ? 3 : 1); k++) r = fitNeck(gray, w, h, r.G, shape, { range: 0, stiff: true, minFrets: 9 });
    if (!r.ok || (lost > 5 && !r.sure)) continue;
    const k = aspect(r.G, shape) / ref, grown = length(r.G) / length(G), wider = aspect(r.G, shape) / aspect(G, shape);
    // The frets look the same one fret along at 94% size, so a neck that is found again must be the size it was when it was lost.
    if (lost > 5 && (Math.abs(grown - 1) > 0.045 || Math.abs(wider - 1) > 0.12)) continue;
    if (k > 0.6 && k < 1.6) return r.G;
  }
  return null;
}
