/** The Abbey of Seven Panes from across the water, and the things that come to look at it. */
import { type Paint, S, chance, cloud, rough } from '../../paint.ts';
import { BRONZE, INK, MOSS, SILVER, STONE, ashlar, rose } from './stone.ts';

const WINDOW = ['#5a2430', '#8c4030', '#c46c34', '#f0a044', '#ffcc68', '#ffe89c', '#fffad0', '#ffffff'];
const ROOF = ['#07091c', '#0e1230', '#181e46', '#242d5c', '#364474', '#526390', '#8090b0', '#c8d4d8'];

/** Its west front, its tower and its long side, from the left corner of the tower at the ground. It's about 118 wide and 92 high. */
export function abbey(p: Paint, x: number, y: number, s = 1, lit = 1): void {
  const at = (q: readonly number[]) => q.map((v, i) => (i % 2 ? y + v * s : x + v * s));
  const cut = ashlar(Math.max(5, Math.round(6 * s)), Math.max(12, Math.round(16 * s)), 7, 0.8);
  const stone = (q: readonly number[], mid: number, slope = 1.6) => p.fill(at(q), STONE, (a, b, u, v) => mid - u * slope - v * 0.5 + (cloud(a / 12, b / 9, 4) - 0.5) * 1.3, { grain: cut, ink: true, edge: 1 });
  const lancet = (a: number, b: number, w: number, h: number, on: boolean) => {
    const q = at([a - w, b, a - w, b - h * 0.6, a - w * 0.6, b - h * 0.85, a, b - h, a + w * 0.6, b - h * 0.85, a + w, b - h * 0.6, a + w, b]);
    p.fill(q, on ? WINDOW : ROOF, (_, __, u, v) => (on ? 5.8 - Math.abs(u - 0.5) * 2.4 - v * 1 : 1.4 + (1 - v)), { ink: true, glows: on });
    if (on) p.lamp(x + a * s, y + (b - h * 0.4) * s, 11 * s, '#ffb458', 0.5, 1, 1.5);
  };
  // The long side: an aisle, a clerestory, and the roof over both.
  p.fill(at([44, -30, 31, -53, 98, -50, 108, -30]), ROOF, (_, b, u, v) => 4.6 - u * 1.4 - v * 1.5 + (b % Math.max(3, Math.round(4 * s)) === 0 ? -1 : 0), { ink: true, edge: 1.2, grain: rough(0.9, 3, 5) });
  stone([44, 0, 44, -31, 107, -31, 107, 0], 3.4, 1);
  for (let i = 0; i < 5; i++) lancet(51 + i * 12.4, -19, 2, 9, lit > 0.3 + i * 0.1);
  p.fill(at([44, -13, 44, -17, 110, -17, 112, -13]), ROOF, (_, __, ___, v) => 5 - v * 2, { ink: true });
  for (let i = 0; i < 5; i++) lancet(51 + i * 12.4, -2, 2.4, 9, lit > 0.2 + ((i * 3) % 5) * 0.15);
  for (let i = 0; i < 6; i++) {
    const a = 45 + i * 12.4;
    p.line(at([a + 1, -27, a + 5, -24, a + 7, -17]), STONE, 1, Math.max(2, 3 * s), { soft: true }).line(at([a + 1, -27.6, a + 5, -24.6, a + 7, -17.6]), STONE, 5.4, Math.max(1, 1.4 * s), { soft: true });
    stone([a + 5, 0, a + 5, -19, a + 6.5, -23, a + 8, -19, a + 9, 0], 4.6, 3);
  }
  // The round end, where the light comes in first, when it does.
  stone([106, 0, 106, -22, 118, -20, 119, 0], 3.2, 2); p.fill(at([105, -22, 108, -32, 113, -30, 120, -20]), ROOF, (_, __, u) => 4.4 - u * 2.4, { ink: true, edge: 1 }); lancet(112, -5, 1.8, 11, lit > 0.5);
  // The front, with the window everybody has heard of.
  stone([15, 0, 15, -33, 31, -57, 47, -33, 47, 0], 4.2, 1.2);
  p.line(at([13.5, -32, 31, -58.5, 48.5, -32]), STONE, 1, Math.max(3, 4 * s)).line(at([13.5, -32.4, 31, -59, 48.5, -32.4]), STONE, 6, Math.max(1, 2 * s));
  for (const a of [15, 46]) { stone([a - 2, 0, a - 2, -37, a + 3, -37, a + 3, 0], 4.8, 3); p.fill(at([a - 2.6, -37, a + 0.5, -47, a + 3.6, -37]), STONE, (_, __, u) => 5.4 - u * 3, { ink: true }); }
  p.fill(at([20, -12.5, 42, -12.5, 42, -14.5, 20, -14.5]), STONE, 5.4, { ink: true });
  rose(p, x + 31 * s, y - 28 * s, 11.6 * s, { mid: 4.8, dim: lit > 0.1 ? 0 : 1.6 });
  p.lamp(x + 31 * s, y - 28 * s, 22 * s, '#c8d8ff', 0.35 * lit, 1, 1);
  for (const [a, h] of [[31, 11.5], [21.5, 8], [40.5, 8]]) { const w = h * 0.36; p.fill(at([a - w, 0, a - w, -h * 0.6, a - w * 0.55, -h * 0.9, a, -h * 1.05, a + w * 0.55, -h * 0.9, a + w, -h * 0.6, a + w, 0]), lit > 0.15 ? WINDOW : ROOF, (_, __, u, v) => (lit > 0.15 ? 3 + v * 2.8 - Math.abs(u - 0.5) * 2 : 1), { ink: true, glows: lit > 0.15 }); }
  if (lit > 0.15) p.lamp(x + 31 * s, y - 3 * s, 24 * s, '#ffb050', 0.7, 0.8, 1.6);
  // The tower, which keeps the hour, whatever it is.
  stone([-1, 0, -1, -8, 0, -58, 18, -58, 19, -8, 19, 0], 4.4, 2.6);
  for (const b of [-58, -40, -20]) p.fill(at([-1.6, b, 19.6, b, 19, b + 2.4, -1, b + 2.4]), STONE, (_, __, u) => 6 - u * 2.4, { ink: true });
  for (const a of [0, 16]) stone([a - 1, -8, a - 1, -62, a + 3, -62, a + 3, -8], 5, 3);
  p.fill(at([-2.5, -61, 9, -92, 20.5, -61]), ROOF, (_, b, u) => 5.4 - u * 3.2 + (b % Math.max(3, Math.round(4 * s)) === 0 ? -1 : 0), { ink: true, edge: 1.2 }).line(at([9, -92, 9, -99]), BRONZE, 5.4, Math.max(1, 1.6 * s)).oval(x + 9 * s, y - 96 * s, 1.4 * s, 1.4 * s, BRONZE, 6.4);
  const bell = at([4, -43, 4, -50, 6, -54, 9, -56, 12, -54, 14, -50, 14, -43]);
  p.fill(bell, lit > 0.1 ? WINDOW : ROOF, (_, __, u, v) => (lit > 0.1 ? 2.4 + v * 2.6 - Math.abs(u - 0.5) * 2 : 1.4), { ink: true, glows: lit > 0.1 }).fill(at([5.4, -45, 7, -48, 7.4, -52, 10.6, -52, 11, -48, 12.6, -45]), BRONZE, (_, __, u) => 6 - u * 4, { ink: true });
  lancet(9, -25, 1.8, 10, lit > 0.25); lancet(9, -6, 1.8, 9, lit > 0.6);
}
/** What it stands on, from one end to the other, with the top along `y`. Hanging, when it's let go of the bottom. */
export function crag(p: Paint, x: number, y: number, w: number, deep: number, hanging = false, seed = 3): void {
  const ROCK = ['#05051a', '#0b0c28', '#141638', '#20234a', '#30365e', '#485276', '#707c98', '#b4bcc4'];
  const pts: number[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push(x + u * w, y - Math.sin(u * Math.PI) * 2 - chance(i, 1, seed) * 2.4); }
  for (let i = n; i >= 0; i--) { const u = i / n; const d = Math.sin(u * Math.PI) ** 0.7; pts.push(x + (hanging ? 0.5 + (u - 0.5) * (0.96 - 0.1 * d) : 0.5 + (u - 0.5) * 1.14) * w, y + deep * (hanging ? d * (0.45 + chance(i, 2, seed) * 0.6) + 1 : 1)); }
  p.fill(pts, ROCK, (a, b, u, v) => { const k = cloud(a / 13, b / 9, seed) - 0.5; const e = k - (cloud((a - 3) / 13, (b - 3) / 9, seed) - 0.5); return 4.4 - v * 2.6 - u * 1 + k * 1.6 + Math.sign(e) * Math.min(1.5, Math.abs(e) * 14); }, { ink: true, edge: 1.2 });
  for (let i = 0; i < w / 5; i++) p.oval(x + 3 + chance(i, 3, seed) * (w - 6), y - 1 - chance(i, 4, seed) * 1.6, 2.4, 1.2, MOSS, 4.4, { ink: false });
}

/** A mask of pale glass, asleep, with its mouth open so far. */
export function mask(p: Paint, x: number, y: number, s: number, open: number, warm = false): void {
  const glass = warm ? ['#4a1830', '#843048', '#bc5458', '#e07c68', '#f4a484', '#fcc8a4', '#ffe8cc', '#ffffff'] : ['#24305c', '#425488', '#6c80ac', '#9cb0c8', '#c4d4dc', '#e0ecec', '#f6fff8', '#ffffff'];
  p.fill([0, -21, 7, -19.6, 13, -14, 15, -6, 14, 3, 10.6, 12, 5.4, 19, 0, 21, -5.4, 19, -10.6, 12, -14, 3, -15, -6, -13, -14, -7, -19.6].map((v, i) => (i % 2 ? y : x) + v * s), glass, (_, __, u, v) => {
    const [a, b] = [(u * 2 - 1), (v * 2 - 1)];
    return 5.8 - Math.max(0, a) * 2.6 - Math.hypot(a, b) ** 3 * 1.5 - (Math.abs(b + 0.06) < 0.16 && Math.abs(Math.abs(a) - 0.46) < 0.26 ? 1.2 : 0) + (Math.hypot((a + 0.5) / 0.2, (b + 0.5) / 0.26) < 1 ? 1.6 : 0);
  }, { ink: true, soft: true, edge: 1.1, glows: true });
  for (const d of [-1, 1]) {
    p.line([x + d * 2.6 * s, y - 2.4 * s, x + d * 6.4 * s, y - 0.4 * s, x + d * 10.4 * s, y - 3 * s], INK, 0, Math.max(1, 2 * s), { soft: true, glows: true });
    p.line([x + d * 2.4 * s, y - 7.4 * s, x + d * 6 * s, y - 10.4 * s, x + d * 11 * s, y - 7 * s], glass, 2.2, Math.max(1, 1.8 * s), { soft: true, glows: true });
    p.line([x + d * 5 * s, y + 0.6 * s, x + d * 5.6 * s, y + 7 * s], glass, 3.4, 1, { glows: true });
  }
  p.line([x + 0.6 * s, y - 6 * s, x + 1.6 * s, y + 4.4 * s, x - 1 * s, y + 5.2 * s], glass, 2.6, Math.max(1, 1.4 * s), { glows: true }).line([x - 0.6 * s, y - 6 * s, x - 0.8 * s, y + 3 * s], glass, 7, Math.max(1, 1.4 * s), { glows: true });
  const m = Math.max(0.5, open * 4.6) * s;
  p.oval(x, y + 11.6 * s, 3.4 * s, m + 0.8 * s, glass, 2.6, { glows: true }).oval(x, y + 11.8 * s, 2.7 * s, m, INK, 0.4, { glows: true });
  if (!warm) p.line([x + 9 * s, y - 15 * s, x + 7 * s, y - 11 * s, x + 9.4 * s, y - 7 * s, x + 8.4 * s, y - 4 * s], glass, 2.4, 1, { glows: true });
}
/** What hangs below one, which is only cloth, or only dark. */
export function veil(p: Paint, x: number, y: number, s: number, long: number, sway = 0): void {
  const q = (d: number, k: number) => x + d * (9 + k * 7) * s + sway * k * k * 3;
  p.fill([q(-1, 0), y, q(1, 0), y, q(1, 0.4), y + long * 0.4, q(1.04, 1), y + long * 0.94, q(0.6, 1), y + long, q(0.3, 1), y + long * 0.9, q(-0.1, 1), y + long * 1.03, q(-0.5, 1), y + long * 0.92, q(-0.96, 1), y + long, q(-1, 0.4), y + long * 0.4], ['#06051c', '#0c0a30', '#161448', '#242064', '#383284', '#544ca4', '#8078c4', '#c0bce8'], (_a, _b, u, v) => 4 + Math.sin(u * 19 + Math.sin(v * 5 + x) * 1.2) * 1.7 - v * 2.8, { soft: true, ink: true, edge: 0.6, holes: (a, b) => (b / S - y) / long > 0.72 && chance(a, b, 4) < ((b / S - y) / long - 0.72) * 2.6 });
}

const WING = ['#0d0628', '#1a0c3e', '#2c1660', '#432484', '#6038a4', '#8458c0', '#b48cdc', '#ecd4f8'];
const TRIM = ['#2c0c3c', '#4c1858', '#702878', '#983c94', '#bc5cac', '#dc88c4', '#f4b8dc', '#fff0f8'];
/** A great velvet moth, from above and in front. `fold` is how far the wings have closed, from 0 to 1. Spans 300 at full size. */
export function moth(p: Paint, x: number, y: number, s: number, fold = 0): void {
  const w = s * (1 - fold * 0.55);

  for (const d of [-1, 1]) {
    const at = (q: readonly number[], k = 1, cx = 0, cy = 0) => q.map((v, i) => (i % 2 ? y + (cy + (v - cy) * k) * s : x + d * (cx + (v - cx) * k) * w));
    const HIND = [6, 10, 40, 18, 84, 22, 104, 34, 98, 54, 78, 66, 48, 66, 22, 54, 8, 34];
    const FORE = [5, 12, 4, -12, 28, -40, 70, -60, 116, -66, 146, -54, 148, -34, 132, -8, 104, 12, 62, 24, 26, 22];
    for (const [shape, cx, cy, ex, ey, er, id] of [[HIND, 54, 40, 58, 42, 13, 1], [FORE, 78, -20, 96, -28, 19, 2]] as const) {
      const [rx, ry] = [x + d * 8 * w, y + (id === 2 ? 4 : 18) * s];
      const ray = (a: number, b: number) => Math.atan2((b / S - ry) / s, Math.abs(a / S - rx) / w);

      p.fill(at(shape), ['#0a0420', '#180a34', '#2a1450', '#44246c', '#6c4490', '#9870b4', '#c8a8d8', '#f4e0f4'], (a, b) => 2.4 + (Math.sin(ray(a, b) * 70) > 0 ? 1.4 : -0.6), { soft: true, ink: true, edge: 0.8 });
      p.fill(at(shape, 0.93, cx, cy), WING, (a, b) => 1 + (cloud(a / 6, b / 6, 3) - 0.5), { soft: true });
      p.fill(at(shape, 0.85, cx, cy), TRIM, (a, b) => 3.6 + Math.sin(ray(a, b) * 26) * 0.9 + (chance(a, b, 6) - 0.5) * 1.4, { soft: true });
      p.fill(at(shape, 0.74, cx, cy), WING, (a, b) => {
        const r = ray(a, b);
        const far = Math.hypot((a / S - rx) / w, (b / S - ry) / s) / 130;
        const vein = Math.abs(((r * 5.4 + 20) % 1) - 0.5) < 0.035 / Math.max(0.2, far * 2);
        return 4.2 - far * 2.2 + Math.sin(far * 20 + cloud(a / 30, b / 30, 5) * 3) * 0.7 + (cloud(a / 5, b / 5, 7) - 0.5) * 1.6 + (vein ? 1.8 : 0) + (chance(a, b, 8) > 0.985 ? 2.6 : 0);
      }, { soft: true, edge: 0.8 });
      // Eyes on them, that do all the looking.
      const [ox, oy] = [x + d * ex * w, y + ey * s];
      const r = er * s; const q = er * w;
      p.oval(ox, oy, q * 1.2, r * 1.2, TRIM, 5, { ink: true }).oval(ox, oy, q * 1.04, r * 1.04, INK, 0.6).oval(ox, oy, q * 0.86, r * 0.86, BRONZE, (_a, _b, u, v) => 6.6 - Math.hypot(u - 0.4, v - 0.36) * 4 + Math.sin(Math.atan2(v - 0.5, u - 0.5) * 30) * 0.5, { edge: 1 }).oval(ox, oy, q * 0.48, r * 0.48, TRIM, 5).oval(ox, oy, q * 0.38, r * 0.38, INK, 0).oval(ox - q * 0.13, oy - r * 0.14, q * 0.1, r * 0.1, SILVER, 7);
    }
  }
  // The body, in rings of fur, and a face with nothing much in it but eyes.
  const FUR = ['#1c1030', '#341c48', '#54305e', '#7c4c78', '#a87498', '#d0a0b8', '#f0d0d8', '#fff8f4'];
  p.fill([-7, -14, 7, -14, 9, 2, 8, 22, 5, 44, 0, 54, -5, 44, -8, 22, -9, 2].map((v, i) => (i % 2 ? y : x) + v * s), FUR, (a, b, u) => 5.4 - Math.abs(u - 0.36) * 4.4 + Math.sin(((b / S - y) / s) * 1.25) * 1.3 + (chance(a, b >> 1, 9) - 0.5) * 1.2, { soft: true, ink: true, edge: 1 });
  p.oval(x, y - 10 * s, 13 * s, 9 * s, FUR, (a, b, u, v) => 5.6 - Math.hypot(u - 0.4, v - 0.3) * 4 + (chance(a, b, 10) - 0.5) * 2.4, { ink: true, edge: 1 });
  p.oval(x, y - 24 * s, 10 * s, 8.6 * s, FUR, (a, b, u, v) => 4.8 - Math.hypot(u - 0.4, v - 0.3) * 4 + (chance(a, b, 11) - 0.5) * 1.4, { ink: true, edge: 1 });
  for (const d of [-1, 1]) {
    p.oval(x + d * 6 * s, y - 25 * s, 4.6 * s, 4.8 * s, ['#08060c', '#141020', '#2c1c34', '#5c3430', '#a86430', '#eca848', '#ffe08c', '#ffffff'], (_, __, u, v) => 2.4 + Math.max(0, 1 - Math.hypot(u - 0.36, v - 0.3) * 2.6) * 5, { ink: true, glows: true });
    const feather: number[] = []; for (let i = 0; i <= 9; i++) feather.push(x + d * (3 + i * 3.4) * s, y + (-31 - Math.sin(i / 4) * 14 + i * 0.6) * s);
    p.line(feather, FUR, 5, Math.max(1, 2 * s), { soft: true });
    for (let i = 2; i <= 9; i++) for (const [a, b] of [[2.4, 6], [3.4, -4]]) p.line([feather[i * 2], feather[i * 2 + 1], feather[i * 2] + d * a * s, feather[i * 2 + 1] + b * s], FUR, 4, 1);
  }
}
/** Silver fire around a round dark pane. `n` is which moment of it. */
export function corona(p: Paint, x: number, y: number, r: number, far: number, n: number): void {
  const reach = (a: number) => { const u = (a / 6.2832 + 1) % 1; const f = (m: number, k: number) => { const v = u * m; const q = v % 1; const i = Math.floor(v); const [g, h] = [chance(i, n, k), chance((i + 1) % m, n, k)]; return g + (h - g) * q * q * (3 - 2 * q); }; return 0.24 + 0.46 * f(11, 5) + 0.9 * f(31, 6) ** 3; };
  const R = r + far * 1.6;
  const q = (a: number, b: number) => { const [i, j] = [a / S - x, b / S - y]; return (Math.hypot(i, j) - r) / (far * reach(Math.atan2(j, i))); };
  p.oval(x, y, R, R, ['#120a30', '#2c1c60', '#50389c', '#846cc8', '#b8ace4', '#dce0f4', '#f8fcff', '#ffffff'], (a, b) => 7.4 - q(a, b) * 7 + (cloud(a / 4, b / 4, n) - 0.5), { glows: true, holes: (a, b) => { const k = q(a, b); return k > 1 || (k < 0 && Math.hypot(a / S - x, b / S - y) < r - 1); } });
}

