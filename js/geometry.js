// Fretboard geometry. Board coordinates: u runs along the neck (0 = nut, 1 = 12th fret),
// v runs across it (0 = low-E edge, 1 = high-e edge).
// A fretboard is wider at the 12th fret than at the nut, so the camera pose is kept for the board's own flat plane
// (x = u, y = distance from the centre line, both in nut-to-12th-fret lengths) and the taper is applied separately.
// Treating the taper as perspective would squeeze the middle frets towards the nut.

// Projective map from the unit square to a quad given as [(0,0), (1,0), (1,1), (0,1)] corners. Returns a 3x3 matrix (row-major).
export function squareToQuad([p0, p1, p2, p3]) {
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, sx = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, sy = p0.y - p1.y + p2.y - p3.y;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = den ? (sx * dy2 - dx2 * sy) / den : 0, h = den ? (dx1 * sy - sx * dy1) / den : 0;
  return [p1.x - p0.x + g * p1.x, p3.x - p0.x + h * p3.x, p0.x, p1.y - p0.y + g * p1.y, p3.y - p0.y + h * p3.y, p0.y, g, h, 1];
}
export function invert3(m) {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C;
  return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map(x => x / det);
}
export function project(m, u, v) {
  const w = m[6] * u + m[7] * v + m[8];
  return { x: (m[0] * u + m[1] * v + m[2]) / w, y: (m[3] * u + m[4] * v + m[5]) / w };
}

export function mul3(a, b) {
  const m = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
  return m;
}

// Board width at the nut and at the 12th fret, as shares of the nut-to-12th length. Typical steel-string values; marking measures the real ones.
export const SHAPE = { a0: 0.133, a1: 0.164 };
export const halfWidth = (sh, x) => (sh.a0 + (sh.a1 - sh.a0) * x) / 2;
const planeCorners = sh => [{ x: 0, y: -sh.a0 / 2 }, { x: 1, y: -sh.a1 / 2 }, { x: 1, y: sh.a1 / 2 }, { x: 0, y: sh.a0 / 2 }];
// Pose (plane -> image) from the four corners nut/low-E, 12th/low-E, 12th/high-e, nut/high-e, and back.
export const poseFromCorners = (quad, sh) => mul3(squareToQuad(quad), invert3(squareToQuad(planeCorners(sh))));
export const cornersFromPose = (G, sh) => planeCorners(sh).map(p => project(G, p.x, p.y));
export const boardPoint = (G, sh, u, v) => project(G, u, (v - 0.5) * 2 * halfWidth(sh, u));
export function boardCoords(inv, sh, x, y) { const p = project(inv, x, y); return { u: p.x, v: p.y / (2 * halfWidth(sh, p.x)) + 0.5 }; }

// Equal temperament: fret wire n sits at 1 - 2^(-n/12) of the scale length, and the 12th fret is at half of it.
export const fretU = n => 2 * (1 - 2 ** (-n / 12));
export const dotU = f => f === 0 ? -0.035 : fretU(f - 1) + 0.62 * (fretU(f) - fretU(f - 1));
const EDGE = 0.07;
export const stringV = s => EDGE + s * (1 - 2 * EDGE) / 5;

// Board point -> { string, fret } with fret 0 meaning behind the nut. Null when it is off the board.
export function locate(u, v, maxFret = 15) {
  const s = (v - EDGE) / ((1 - 2 * EDGE) / 5);
  if (s < -0.7 || s > 5.7 || u < -0.12 || u > fretU(maxFret)) return null;
  let fret = 0;
  while (u > fretU(fret)) fret++;
  return { string: Math.max(0, Math.min(5, Math.round(s))), fret };
}
