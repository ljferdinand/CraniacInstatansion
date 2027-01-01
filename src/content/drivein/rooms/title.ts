/** The title card: somebody has had enough of the movie he's in. */
import { Brush, type Light, type Shade, chance, ease, ink, lumps, mix, ramp } from '../../brush.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, DUSK, INK, LIGHT, MAROON, MID, MIDNIGHT, NAVY, ORANGE, PALE, PINE, PURPLE, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';

const b = new Brush();
const dusk = ramp(BLACK, NAVY, MIDNIGHT, BLUE, DUSK, PURPLE, 33, TAN, AMBER);
const GROUND = 112;
b.all((x, y) => dusk(0.05 + (y / GROUND) ** 1.4 * 0.68 + (lumps(x / 50, y / 8, 4, 4) - 0.5) * 0.16 * (y / GROUND)));
for (let i = 0; i < 90; i++) { const [x, y] = [chance(i, 1) * 320, chance(i, 2) * 62]; const s = chance(i, 3); b.dot(x, y, ink(s > 0.75 ? WHITE : s > 0.35 ? PALE : LIGHT)); if (s > 0.94) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.dot(x + a, y + c, ink(LIGHT)); }
// Hills, and a treeline that keeps its distance.
b.all((x, y) => { const top = 100 - lumps(x / 44, 0, 6, 4) * 20; return y < top ? null : dusk(0.34 - (y - top) * 0.004 + (y - top < 1 ? 0.08 : 0)); });
for (let i = 0; i < 90; i++) {
  const [x, h] = [i * 3.7 + chance(i, 4) * 3, 9 + chance(i, 5) * 15];
  for (let k = 0; k < h; k++) { const half = (k / h) * h * 0.26 * (0.5 + 0.5 * ((k % 4) / 3)) + 0.3; b.box(x - half, 112 - h + k, half * 2 + 1, 1, (j) => ramp(BLACK, NAVY, PINE, TEAL)(0.14 + (j < x ? 0.1 : 0) + chance(j, k, i) * 0.16)); }
}
// The lot: gravel, and light from the screen lying on it.
b.box(0, GROUND, 320, 24, (x, y) => ramp(BLACK, INK, DARK, DUSK, MID)(0.34 - (y - GROUND) * 0.006 + (chance(x, y, 7) - 0.5) * 0.4 + (chance(x >> 1, y, 8) > 0.94 ? 0.25 : 0) + 0.3 * Math.exp(-(((x - 246) / 60) ** 2)) * ease(136, 112, y)));

// The screen, from a little to one side: left edge nearer. Its frame, its legs, and what's on it.
const L = [188, 24, 102];
const R = [314, 33, 91];
const steel = ramp(BLACK, NAVY, DUSK, LIGHT, SILVER);
for (const [x, y] of [[196, 102], [226, 99], [258, 96], [290, 94], [308, 92]]) b.box(x, y, 3, 118 - y, (i, j) => (i === x ? steel(0.6) : steel((j + i) % 5 === 0 ? 0.35 : 0.1)));
for (const [x1, x2] of [[197, 227], [227, 259], [259, 291]]) b.limb([x1, 101, 1, x2, 114, 1], () => steel(0.3)).limb([x2, 97, 1, x1, 114, 1], () => steel(0.2));
b.shape([L[0] - 4, L[1] - 4, R[0] + 3, R[1] - 4, R[0] + 3, R[2] + 3, L[0] - 4, L[2] + 4], (x, y) => steel(y < 32 + (x - 188) * 0.07 ? 0.8 : x < 187 ? 0.65 : 0.25), ink(BLACK));
const film = ramp(TEAL, CYAN, PALE, WHITE, WHITE);
b.shape([L[0], L[1], R[0], R[1], R[0], R[2], L[0], L[2]], (x, y) => {
  const glow = 1 - Math.hypot((x - 250) / 84, (y - 56) / 56);
  const dune = y - (84 - lumps(x / 26, 0, 11, 2) * 12 - (x - 188) * 0.05);
  const pyramid = Math.min(y - (43 + Math.abs(x - 293) * 1.05), 200);
  if (dune > 0) return film(0.1 + glow * 0.3 + (dune < 2 ? 0.2 : 0) - dune * 0.006 + Math.sin(x / 5 + dune) * 0.03);
  if (pyramid > 0) return film((x > 293 ? 0.06 : 0.36) - (y % 4 === 0 ? 0.1 : 0) + glow * 0.1);
  return film(0.34 + glow * 0.58 + (chance(x, y, 3) > 0.985 ? -0.3 : 0) + (chance(x, 0, 9) > 0.985 ? -0.12 : 0));
});

// Him. Bandages wound around and around, lit by his own movie from behind.
const cloth = ramp(BLACK, UMBER, WOOD, 34, TAN, CREAM, WHITE);
const wrap = (x: number, y: number, slope: number, seed: number) => {
  const at = y + x * slope + (lumps(x / 9, y / 9, seed, 2) - 0.5) * 5;
  const in1 = ((at % 5) + 5) % 5;
  return (in1 < 1 ? -0.34 : in1 < 2 ? 0.12 : 0) + (chance(Math.floor(at / 5), x >> 3, seed) - 0.5) * 0.14;
};
const arm = (p: number[], slope: number, seed: number, low = 0) => {
  const fat = p.map((n, i) => (i % 3 === 2 ? n + 2.4 : n));
  b.limb(fat, () => ink(BLACK)).limb(p, (x, y, u) => cloth(0.6 - low - u * 0.34 + wrap(x, y, slope, seed)));
};
// Torn film around the hole he made.
b.shape([211, 101, 214, 82, 207, 70, 216, 58, 212, 44, 224, 36, 232, 26, 243, 32, 256, 27, 262, 38, 274, 44, 268, 57, 277, 68, 270, 80, 275, 96, 240, 104], (_, __, u, v) => ramp(BLACK, NAVY, MIDNIGHT)(0.9 * (1 - Math.hypot(u - 0.5, v - 0.5) * 1.6)), ink(WHITE));
// Shoulders and chest.
b.shape([213, 104, 214, 88, 221, 79, 233, 76, 252, 76, 264, 80, 270, 90, 270, 108], (x, y, u, v) => cloth(0.66 - u * 0.5 - v * 0.12 + wrap(x, y, 0.35, 3)), ink(BLACK));
// The arm that stays behind to hold the frame, then the head, then the one that's coming for you.
arm([265, 86, 12, 283, 78, 9, 298, 62, 8, 305, 44, 7], 0.9, 5, 0.1);
for (const [dx, l] of [[-4, 7], [0, 9], [4, 8]]) arm([304 + dx, 42, 3.4, 304 + dx * 1.3, 40 - l * 0.6, 3, 302 + dx * 1.4, 41 - l, 2], 0.2, 6, -0.1);
b.round(240, 58, 15.5, 20.5, () => ink(BLACK));
b.round(240, 58, 14.5, 19.5, (x, y, u, v) => cloth(0.72 - u * 0.42 - v * 0.1 - ease(0.75, 1, Math.hypot(u, v)) * 0.15 + wrap(x, y, y < 50 ? 0.5 : -0.3, 9)));
// A face that used to belong to somebody: sockets, a nose that gave up, a mouth with opinions.
b.shape([227, 54, 231, 50.5, 238, 53, 238, 59, 233, 62, 228, 60], () => ink(BLACK)).shape([242, 53, 249, 50.5, 253, 54, 252, 60, 247, 62, 242, 59], () => ink(BLACK));
for (const x of [233.5, 247.5]) b.round(x, 57, 2.6, 2.6, (_, __, u, v) => ramp(WHITE, YELLOW, AMBER, 32, MAROON)(Math.hypot(u, v))).lamp(x, 57, 13, 11, ink(32), 0.9, 0.4);
b.shape([239, 60, 241.5, 60, 242.5, 65, 238, 65], () => ink(BLACK)).shape([230, 69, 236, 66.5, 245, 66.5, 250, 69, 247, 74, 240, 75.5, 233, 74], (_, __, ___, v) => ramp(BLACK, MAROON)(v));
for (const x of [233, 236, 240, 243, 246]) b.box(x, 67, 2, 2, () => ink(TAN)); for (const x of [235, 239, 244]) b.box(x, 73, 2, 2, () => ink(34));
// Loose ends.
for (const q of [[226, 72, 3, 219, 84, 3, 223, 96, 2, 218, 106, 2], [254, 44, 3, 263, 40, 2, 268, 46, 2, 275, 42, 1]]) b.limb(q.map((n, i) => (i % 3 === 2 ? n + 2 : n)), () => ink(BLACK)).limb(q, (_, __, u, v) => cloth(0.8 - v * 0.3 - u * 0.2));
arm([220, 88, 13, 204, 95, 12, 190, 94, 11, 178, 99, 10], 0.25, 11, -0.06);
// The hand, over the edge.
b.round(174, 101, 9, 7.5, () => ink(BLACK)).round(174, 101, 8, 6.5, (x, y, u, v) => cloth(0.76 - u * 0.2 - v * 0.34 + wrap(x, y, 1.1, 12)));
for (const [dx, l, r] of [[-8, 10, 3.6], [-3.5, 13, 4], [1.5, 13, 4], [6, 10, 3.6]]) arm([174 + dx, 104, r, 173 + dx * 1.35, 104 + l * 0.55, r, 174 + dx * 1.3, 103 + l, r - 1.4], 0.1, 13, -0.1);
arm([181, 97, 4, 187, 104, 4, 188, 110, 2.4], 0.5, 14);

// The audience. Nobody has looked up yet.
const car = (x: number, y: number, s: number, c: (t: number) => Light, heads: readonly number[]) => {
  const q = (p: number[], f: Shade, line?: Light) => b.shape(p.map((n, i) => (i % 2 ? y + n * s : x + n * s)), f, line);
  q([9, 0, 15, -10, 19, -12, 35, -12, 39, -10, 45, 0], (_, __, u, v) => c(0.5 - v * 0.2 + (v < 0.14 ? 0.4 : 0) + u * 0.1), ink(BLACK));
  q([13, 0, 18, -9, 36, -9, 41, 0], (_, __, u, v) => ramp(NAVY, TEAL, CYAN, PALE)(0.3 + u * 0.55 - v * 0.2));
  for (const h of heads) b.round(x + h * s, y - 4 * s, 2.9 * s, 3.4 * s, (_, __, u, v) => ink(u > 0.55 && v < 0.3 ? LIGHT : BLACK)).box(x + (h - 4) * s, y - 1.5 * s, 8 * s, 2 * s, () => ink(BLACK));
  q([0, 9, 1, 2, 5, -1, 49, -1, 53, 2, 54, 9, 52, 12, 2, 12], (_, j, u, v) => (v < 0.16 ? c(0.95) : v > 0.72 ? steel(0.9 - (v - 0.72) * 2.4 - Math.abs(u - 0.6) * 0.4) : c(0.58 - v * 0.44 + Math.exp(-(((u - 0.75) / 0.2) ** 2)) * 0.2 - (j % 7 === 0 ? 0.1 : 0))), ink(BLACK));
  for (const d of [3, 44]) b.box(x + d * s, y + 2 * s, 7 * s, 3.4 * s, (_, __, u, v) => ramp(CREAM, 32, 32, 35)(Math.hypot(u - 0.5, v - 0.4) * 1.5)).lamp(x + (d + 3.5) * s, y + 4 * s, 14 * s, 9 * s, ink(32), 0.9, 0.3);
  b.box(x + 21 * s, y + 4 * s, 12 * s, 4 * s, (i, _, u, v) => ink(v > 0.25 && v < 0.8 && u > 0.1 && u < 0.9 && i % 2 ? MAROON : CREAM));
  for (const d of [4, 42]) b.box(x + d * s, y + 12.6 * s, 8 * s, 4 * s, () => ink(BLACK));
};
b.veil(0, 122, 320, 14, ink(BLACK), (_, y) => 0.5 * ease(122, 136, y));
car(-14, 119, 1.06, ramp(BLACK, MAROON, 35, 32, TAN, CREAM), [22, 33]);
car(52, 121, 1.06, ramp(BLACK, NAVY, TEAL, CYAN, PALE, WHITE), [27]);
car(118, 122, 1.0, ramp(BLACK, UMBER, WOOD, AMBER, CREAM, WHITE), [21, 28, 36]);
car(206, 121, 1.06, ramp(BLACK, NAVY, DUSK, PURPLE, 33, CREAM), [25, 31]);
car(274, 119, 1.06, ramp(BLACK, PINE, 24, 5, 13, CREAM), [30]);

// The name: a neon sign, and then what somebody did underneath it.
b.carve('driveIn', 12, 3, { rim: [2, ink(BLACK)], deep: [2, 3, (t) => ramp(35, MAROON, BLACK)(t)], bevel: 2, face: (_, __, ___, v, edge, tilt) => ramp(MAROON, 32, 33, CREAM, WHITE)(edge < 1.2 ? 0.3 + tilt * 0.16 : 0.96 - v * 0.34) });
b.lamp(86, 24, 104, 38, ink(33), 0.3, 0.34);
b.carve('ofThe', 134, 40, { fine: true, rim: [1, ink(BLACK)], deep: [1, 1, () => ink(MIDNIGHT)], bevel: 1, face: (_, __, ___, v) => ramp(WHITE, PALE, CYAN)(v) });
const blood = ramp(BLACK, MAROON, 35, 32, ORANGE, AMBER, CREAM, WHITE);
b.carve('damned', 9, 53, { rim: [2, ink(BLACK)], deep: [3, 4, (t) => ramp(35, MAROON, BLACK)(t)], bevel: 2.5, face: (x, y, _, v, __, tilt) => mix(blood(0.42 + tilt * 0.34), ramp(CREAM, AMBER, 34, 32, 32, 35, MAROON)(v * 0.95 + (lumps(x / 4, y / 5, 8, 3) - 0.5) * 0.3 - tilt * 0.26), 0.72) });
export const image = b.toImage();
