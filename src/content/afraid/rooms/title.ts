/** The title card: what angels always have to say first, said by somebody two feet tall. */
import { Canvas } from '../../canvas.ts';
import { Brush, chance, ease, ink, lumps, mix, ramp } from '../../brush.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, DUSK, MAROON, MID, MIDNIGHT, NAVY, ORANGE, PALE, PINK, PURPLE, SILVER, TAN, TEAL, UMBER, WHITE, WOOD } from '../../palette.ts';

const b = new Brush();
// Something enormous behind the city. It has been described before, mostly by shepherds.
const [CX, CY] = [260, 52];
const night = ramp(BLACK, NAVY, MIDNIGHT, BLUE, DUSK, PURPLE);
const glory = ramp(NAVY, MIDNIGHT, DUSK, PURPLE, 33, TAN, AMBER, CREAM, WHITE);
const far = (x: number, y: number) => Math.hypot(x - CX, y - CY);
b.all((x, y) => {
  const d = far(x, y);
  const a = Math.atan2(y - CY, x - CX);
  const ray = lumps(a * 9 + 40, 2, 5, 3) * ease(190, 40, d);
  const cloud = lumps(x / 34, y / 11, 8, 5);
  return d > 150 ? night(0.04 + (y / 136) * 0.4 + (cloud - 0.5) * 0.14) : mix(night(0.04 + (y / 136) * 0.4), glory(0.8 * (1 - d / 150) ** 1.5 + ray * 0.24 * (1 - d / 150) + (cloud - 0.5) * 0.24), ease(150, 96, d));
});
for (let i = 0; i < 90; i++) { const [x, y] = [chance(i, 1) * 320, chance(i, 2) * 90]; if (far(x, y) > 96) b.dot(x, y, ink(chance(i, 3) > 0.6 ? WHITE : PALE)); }
// Wheels, and wheels inside them, and the rims of them full of eyes.
const gold = ramp(MAROON, UMBER, WOOD, 34, AMBER, CREAM, WHITE);
const wheel = (rx: number, ry: number, lean: number, wide: number, eyes: number, half: 0 | 1) => {
  const spot = (a: number, k: number) => { const [p, q] = [Math.cos(a) * (rx + k), Math.sin(a) * (ry + k)]; return [CX + p * Math.cos(lean) - q * Math.sin(lean), CY + p * Math.sin(lean) + q * Math.cos(lean)]; };
  // The far half goes on before whatever's in the middle, and the near half after it.
  for (let i = 0; i < 1400; i++) {
    const a = (i / 1400) * Math.PI + half * Math.PI;
    for (let k = -wide - 1; k <= wide + 1; k += 0.5) {
      const [x, y] = spot(a + Math.PI, k);
      const t = k / wide;
      b.dot(x, y, Math.abs(k) > wide ? ink(MAROON) : gold((half ? 0.72 : 0.4) - t * 0.16 - Math.abs(t) * 0.1 + (t < -0.5 ? 0.28 : 0) + 0.12 * Math.cos(a * 2 + 1)));
    }
  }
  for (let i = 0; i < eyes; i++) {
    const a = ((i + 0.5) / eyes) * Math.PI + half * Math.PI;
    const [x, y] = spot(a + Math.PI, 0);
    b.round(x, y, 3, 2, () => ink(MAROON)).round(x, y, 2.3, 1.3, () => ink(WHITE)).box(x, y - 0.4, 1, 2, () => ink(i % 3 ? BLUE : TEAL));
  }
};
const WHEELS = [[62, 17, -0.42, 3.2, 9], [56, 20, 0.62, 3, 8], [20, 50, 0.1, 2.8, 7]] as const;
for (const [rx, ry, lean, wide, eyes] of WHEELS) wheel(rx, ry, lean, wide, eyes, 0);
// Wings, folded over the middle of it, out of manners.
const feather = ramp(DUSK, 33, TAN, CREAM, WHITE, WHITE);
for (const side of [-1, 1]) for (let row = 2; row >= 0; row--) for (let k = 6; k >= 0; k--) {
  const a = -1.15 + k * 0.33 + row * 0.1;
  const l = [30, 23, 15][row] * (1 - k * 0.05);
  const [x1, y1] = [CX + side * 5, CY - 6 + k * 1.6];
  const [x2, y2] = [x1 + side * Math.cos(a) * l, y1 + Math.sin(a) * l];
  b.limb([x1, y1, 4, (x1 + x2) / 2 + side, (y1 + y2) / 2 - 1.5, 6.5, x2, y2, 3], () => ink(33)).limb([x1, y1, 2.4, (x1 + x2) / 2 + side, (y1 + y2) / 2 - 1.5, 4.6, x2, y2, 1.4], (_, __, u, v) => feather(0.66 - u * 0.22 + v * 0.2 - row * 0.02));
}
b.round(CX, CY, 9, 9, (_, __, u, v) => ramp(WHITE, WHITE, CREAM, AMBER)(Math.hypot(u, v))).lamp(CX, CY, 74, 62, ink(CREAM), 0.5, 0.3);
b.shape([CX - 7, CY, CX - 3, CY - 4, CX + 3, CY - 4, CX + 7, CY, CX + 3, CY + 4, CX - 3, CY + 4], () => ink(WHITE), ink(WOOD)).round(CX, CY, 3, 3.2, (_, __, u, v) => ramp(BLACK, TEAL, CYAN)(Math.hypot(u, v) * 1.3)).dot(CX - 1, CY - 2, ink(WHITE));
for (const [rx, ry, lean, wide, eyes] of WHEELS) wheel(rx, ry, lean, wide, eyes, 1);

// The city, which hasn't noticed. Some people are working late.
const block = (x: number, top: number, w: number, tone: number, seed: number, lights: number) => b.box(x, top, w, 136 - top, (i, j) => {
  const u = (i - x) / w;
  const lit = Math.max(0, 1 - Math.abs(x + w / 2 - CX) / 150);
  const face = CX > x + w / 2 ? u > 0.84 : u < 0.16;
  if (j - top < 1) return glory(0.3 + lit * 0.5);
  const pane = (i - x) % 4 === 2 || (i - x) % 4 === 1;
  if (pane && (j - top) % 4 > 1 && u < 0.95) { const on = chance((i - x) >> 2, (j - top) >> 2, seed); if (on < lights) return ink(on < lights * 0.5 ? AMBER : on < lights * 0.8 ? CREAM : CYAN); return night(tone * 0.5); }
  return face ? glory(0.12 + lit * 0.34) : night(tone - (j - top) * 0.0012);
});
for (let i = 0; i < 24; i++) block(i * 14 - 4, 96 - chance(i, 21) * 18 + (Math.abs(i * 14 - CX) < 50 ? 8 : 0), 15, 0.5, i + 50, 0.14);
for (const [x, top, w, lights] of [[-6, 94, 24, 0.2], [21, 100, 18, 0.25], [43, 92, 20, 0.16], [67, 103, 24, 0.24], [95, 97, 17, 0.2], [115, 106, 25, 0.22], [143, 95, 18, 0.2], [164, 104, 24, 0.25], [300, 92, 24, 0.2], [284, 106, 15, 0.2]]) block(x, top, w, 0.26, x + 9, lights);
b.box(51, 80, 1, 12, () => ink(BLACK)).dot(51, 79, ink(32)).lamp(51, 79, 8, 8, ink(32), 1, 0.6);

// The roof, and some of last night's snow.
const roof = ramp(NAVY, BLUE, DUSK, 14, TAN, CREAM, WHITE);
b.box(0, 118, 320, 18, (x, y) => { const edge = 121 - lumps(x / 30, 1, 3, 3) * 5; return y < edge ? null : roof(0.3 + 0.55 * Math.exp(-(((x - CX) / 62) ** 2)) + (y - edge < 1.5 ? 0.22 : 0) - (y - edge) * 0.02 + (lumps(x / 9, y / 2.4, 4, 3) - 0.5) * 0.5); });

// Pip. Four wheels, one arm, one scarf, and standing between you and all that.
const [PX, PY] = [214, 131];
const shell = ramp(BLACK, NAVY, TEAL, CYAN, PALE, WHITE);
const dark = ink(BLACK);
b.limb([PX - 2, PY, 9, PX - 28, PY + 4, 12, PX - 62, PY + 9, 14], (x, y) => mix(b.at(x, y), ink(MIDNIGHT), 0.75));
for (const x of [-10, 9]) b.round(PX + x, PY - 2, 6, 5.5, () => dark).round(PX + x, PY - 2, 4.6, 4.3, (_, __, u, v) => ramp(SILVER, MID, DARK, BLACK, DARK)(Math.hypot(u, v)));
b.shape([PX - 13, PY - 20, PX + 12, PY - 20, PX + 15, PY - 6, PX - 15, PY - 6], (x, y, u, v) => shell(0.38 + u * 0.44 - v * 0.14 - ((y === PY - 15 || y === PY - 11) && Math.abs(x - PX) < 7 ? 0.3 : 0) + (v < 0.1 ? 0.25 : 0)), dark);
b.box(PX - 15, PY - 7, 31, 2, (_, __, u) => ink(u > 0.6 ? AMBER : WOOD));
b.limb([PX, PY - 20, 7, PX - 1, PY - 27, 7, PX, PY - 34, 7], () => dark).limb([PX, PY - 20, 4, PX - 1, PY - 27, 4, PX, PY - 34, 4], (_, y, u) => (y % 3 === 0 ? ink(DARK) : ramp(SILVER, MID, DARK)(0.5 - u * 0.4)));
// The one arm, up. It's a wave, if you're the sort of person who'd rather it was.
b.limb([PX + 12, PY - 15, 6, PX + 21, PY - 19, 6, PX + 24, PY - 32, 5.5], () => dark).limb([PX + 12, PY - 15, 3.4, PX + 21, PY - 19, 3.4, PX + 24, PY - 32, 3], (_, y, u) => (y % 4 === 0 ? ink(DARK) : ramp(WHITE, SILVER, MID)(0.4 - u * 0.5)));
for (const q of [[24, -33, 20, -38, 21, -43], [24, -33, 28, -38, 27, -43]]) b.limb([PX + q[0], PY + q[1], 4.6, PX + q[2], PY + q[3], 4.6, PX + q[4], PY + q[5], 4], () => dark).limb([PX + q[0], PY + q[1], 2.4, PX + q[2], PY + q[3], 2.4, PX + q[4], PY + q[5], 1.6], () => ink(AMBER));
// The scarf that somebody knitted. The wind has the other end.
const knit = (x: number, y: number, v: number) => ramp(35, 32, 33, CREAM)((Math.floor(v * 9) % 2 ? 0.92 : 0.36) - ((x + y) % 3 === 0 ? 0.16 : 0));
b.limb([PX - 4, PY - 23, 8, PX - 16, PY - 25, 8, PX - 27, PY - 20, 8, PX - 39, PY - 24, 7], () => dark).limb([PX - 4, PY - 23, 5.6, PX - 16, PY - 25, 5.6, PX - 27, PY - 20, 5.6, PX - 39, PY - 24, 4.6], (x, y, _, v) => knit(x, y, v));
b.limb([PX - 7, PY - 24, 9, PX, PY - 22, 9.5, PX + 7, PY - 24, 9], () => dark).limb([PX - 7, PY - 24, 6.4, PX, PY - 22, 7, PX + 7, PY - 24, 6.4], (x, y, _, v) => knit(x, y, v * 0.6));
// A face on a screen, doing its best.
b.shape([PX - 18, PY - 58, PX - 16, PY - 60, PX + 16, PY - 60, PX + 18, PY - 58, PX + 18, PY - 35, PX + 16, PY - 33, PX - 16, PY - 33, PX - 18, PY - 35], (_, __, u, v) => ramp(MID, SILVER, CREAM, WHITE)(0.3 + u * 0.7 - v * 0.35), dark);
b.shape([PX - 15, PY - 57, PX + 15, PY - 57, PX + 15, PY - 36, PX - 15, PY - 36], (_, y, u, v) => ramp(NAVY, MIDNIGHT, BLUE, TEAL)(0.72 - Math.hypot(u - 0.5, v - 0.5) * 0.9 - (y % 2 ? 0.14 : 0)), dark);
for (const x of [-7, 7]) b.round(PX + x, PY - 49, 3, 4, (_, __, u, v) => ramp(WHITE, PALE, CYAN)(Math.hypot(u, v))).lamp(PX + x, PY - 49, 9, 9, ink(CYAN), 0.5, 0.25);
b.limb([PX - 6, PY - 42, 2, PX, PY - 39.5, 2, PX + 6, PY - 42, 2], () => ink(PALE)).box(PX - 12, PY - 43, 3, 1, () => ink(33)).box(PX + 10, PY - 43, 3, 1, () => ink(33));
b.limb([PX - 13, PY - 55, 1, PX - 9, PY - 55, 1], () => ink(PALE)).limb([PX + 10, PY - 60, 2, PX + 14, PY - 67, 2], () => ink(SILVER)).round(PX + 14, PY - 68, 3.4, 3.4, () => dark).round(PX + 14, PY - 68, 2.4, 2.4, (_, __, u) => ramp(AMBER, CREAM, WHITE)(0.5 + u * 0.5));
for (let i = 0; i < 60; i++) b.dot(chance(i, 31) * 320, chance(i, 32) * 130, ink(chance(i, 33) > 0.5 ? WHITE : PALE), 0.9);

// The name.
const plate = ramp(MAROON, ORANGE, WOOD, AMBER, CREAM, WHITE, WHITE);
b.carve('beNot', 9, 7, { rim: [1, dark], deep: [2, 2, (t) => ramp(BLUE, NAVY)(t)], bevel: 1.5, fine: true, face: (_, __, ___, v, ____, tilt) => ramp(TEAL, CYAN, PALE, WHITE, WHITE)(0.9 - v * 0.5 + tilt * 0.16) });
b.carve('afraid', 7, 37, { rim: [2, dark], deep: [2, 4, (t) => ramp(WOOD, MAROON, BLACK)(t)], bevel: 2, face: (x, _, __, v, ___, tilt) => plate(0.86 - Math.abs(v - 0.1) * 0.5 + tilt * 0.3 + (v > 0.5 && v < 0.56 ? -0.2 : 0) + Math.exp(-(((x - v * 20 - 60) / 7) ** 2)) * 0.25) });
void PINK;
b.carve('years', 92, 89, { rim: [1, dark], fine: true, bevel: 1, face: () => ink(CREAM) });
export const image = b.toImage();
/** Nothing at all, for on the way there. */
export const nothing = new Canvas(160, 136, BLACK).toImage();
