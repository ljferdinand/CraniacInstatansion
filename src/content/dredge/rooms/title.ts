/** The title card: a hill, a house, and one window lit. */
import { Brush, chance, ease, ink, lumps, mix, ramp } from '../../brush.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DUSK, INK, LIGHT, MAROON, MIDNIGHT, MOSS, NAVY, PALE, PINE, PURPLE, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';

const b = new Brush();
const [MX, MY, MR] = [247, 45, 37];
const night = ramp(BLACK, NAVY, MIDNIGHT, BLUE, LIGHT, SILVER);
const silver = ramp(BLUE, LIGHT, SILVER, CREAM, WHITE);
// The sky, and clouds that the moon gets into the edges of.
b.all((x, y) => night(0.06 + (y / 136) * 0.42 + 0.3 * Math.exp(-Math.hypot(x - MX, (y - MY) * 1.1) / 46)));
for (let i = 0; i < 90; i++) { const [x, y] = [chance(i, 1) * 320, chance(i, 2) * 70]; b.dot(x, y, ink(chance(i, 3) > 0.7 ? WHITE : chance(i, 3) > 0.35 ? SILVER : LIGHT)); }
b.round(MX, MY, MR, MR, (x, y, u, v) => {
  const sea = lumps(x / 17 + 3, y / 17, 9, 4);
  return silver(0.84 - ease(0.44, 0.6, sea) * 0.26 - ease(0.7, 1, Math.hypot(u, v)) * 0.2 - (u + v) * 0.07 + (lumps(x / 4, y / 4, 2, 2) - 0.5) * 0.12);
});
const cloud = (x: number, y: number) => lumps(x / 62 + y / 40, y / 13, 35, 5);
b.box(0, 0, 320, 120, (x, y) => {
  const d = cloud(x, y);
  const band = Math.exp(-(((y - 66) / 24) ** 2)) * 0.13 + Math.exp(-(((y - 16) / 12) ** 2)) * 0.06;
  const thick = ease(0.54, 0.7, d + band);
  if (!thick) return null;
  const near = Math.exp(-Math.hypot(x - MX, y - MY) / 50);
  const edge = ease(0.0, 0.5, thick) * (1 - ease(0.3, 0.95, thick));
  return mix(b.at(x, y), night(0.14 + (y / 136) * 0.24 + near * 0.16 + edge * (0.16 + near * 0.55)), Math.min(1, thick * 1.7));
});
// Hills behind hills.
for (const [base, tall, size, seed, tone] of [[104, 16, 46, 3, 0.36], [113, 13, 30, 8, 0.24]] as const) {
  b.all((x, y) => { const top = base - lumps(x / size, 0, seed, 4) * tall + chance(x, 0, seed) * 2; return y < top ? null : night(tone + (y - top) * 0.006 - (y - top < 1 ? -0.07 : 0)); });
}
// Firs, a near row in front of a far one, with mist lying between them.
const fir = (x: number, y: number, h: number, tone: number) => {
  for (let k = 0; k < h; k++) {
    const half = (k / h) * h * 0.26 * (0.55 + 0.45 * ((k % 5) / 4)) + 0.4;
    b.box(x - half, y - h + k, half * 2 + 1, 1, (i) => pine(tone + (i > x ? 0.14 : 0) * (k % 5 > 2 ? 1 : 0.3) + (chance(i, y - h + k, 8) - 0.5) * 0.12));
  }
};
const pine = ramp(BLACK, NAVY, MIDNIGHT, 25, CYAN);
for (let i = 0; i < 52; i++) fir(i * 4.6 + chance(i, 5) * 4, 127, 13 + chance(i, 6) * 13, 0.4);
b.veil(0, 104, 320, 26, ink(LIGHT), (x, y) => 0.42 * ease(104, 122, y) * ease(0.3, 0.7, lumps(x / 40, y / 7, 14, 3)));
for (let i = 0; i < 26; i++) { const x = chance(i, 7) * 214; if (x < 20 || x > 84) fir(x, 138, 16 + chance(i, 9) * 20, 0.1); }
// The hill.
const top = (x: number) => 133 - 33 * Math.exp(-(((x - 252) / 50) ** 4)) - 12 * Math.exp(-(((x - 190) / 60) ** 2)) + (lumps(x / 7, 1, 5, 3) - 0.5) * 4;
const grass = ramp(BLACK, INK, PINE, MOSS, YELLOW);
b.all((x, y) => {
  const d = y - top(x);
  if (d < 0) return null;
  const tuft = lumps(x / 3.2 + y / 9, y / 2.1, 12, 3);
  return grass(0.44 - d * 0.014 + (tuft - 0.5) * 0.9 + (d < 1.5 ? 0.16 : 0) - Math.abs(x - 250) / 900);
});

const wood = ramp(BLACK, INK, DUSK, PURPLE, LIGHT, SILVER);
const slate = ramp(BLACK, NAVY, MIDNIGHT, BLUE, LIGHT, PALE);
/** A wall of boards. Moonlight comes from behind and to the right, so only the right-hand edges have any. */
const wall = (x: number, y: number, w: number, h: number, lit = 0) => b.shape([x, y, x + w, y, x + w, y + h, x, y + h], (i, j, u) => wood(0.2 + lit + u * 0.2 - (j % 3 === 0 ? 0.13 : 0) - (chance(i >> 2, j, 2) > 0.86 ? 0.12 : 0) + (i >= x + w - 1 ? 0.3 : 0)), ink(BLACK));
const roof = (p: number[], lit = 0) => b.shape(p, (i, j, u) => slate(0.16 + lit + u * 0.26 - (j % 3 === 0 ? 0.14 : 0) - ((i + ((j / 3) | 0) * 2) % 4 === 0 ? 0.07 : 0) - (chance(i >> 1, (j / 3) | 0, 4) > 0.88 ? 0.2 : 0)), ink(BLACK));
const pane = (x: number, y: number, w = 5, h = 8, lit = false) => {
  b.box(x - 1, y - 1, w + 2, h + 2, () => wood(lit ? 0.3 : 0.5)).box(x - 1, y - 2, w + 2, 1, () => wood(0.72));
  b.box(x, y, w, h, (i, j, _, v) => (i === x + (w >> 1) || j === y + (h >> 1) ? ink(lit ? MAROON : BLACK) : lit ? ramp(AMBER, CREAM, WHITE)(1 - v * 0.9) : slate(0.12 + (1 - v) * 0.2 + (i - x === j - y ? 0.35 : 0))));
};
const chimney = (x: number, y: number, h: number) => b.shape([x, y, x + 6, y, x + 6, y + h, x, y + h], (i, j, u) => ramp(BLACK, MAROON, 2, TAN)(0.25 + u * 0.55 - (j % 3 === 0 || (i + (j / 3 | 0) * 2) % 4 === 0 ? 0.25 : 0)), ink(BLACK)).box(x - 1, y - 1, 9, 2, (_, j) => ink(j < y ? TAN : MAROON));

chimney(219, 42, 24); chimney(262, 33, 20);
// The wing that was added later, and leans.
wall(204, 76, 26, 30); roof([200, 77, 207, 64, 229, 62, 232, 77]); pane(209, 83); pane(219, 83); pane(209, 95, 5, 7); pane(219, 95, 5, 7);
// The middle.
wall(226, 62, 42, 44, 0.03); roof([221, 63, 228, 47, 265, 47, 273, 63], 0.04);
for (let x = 228; x < 266; x += 3) b.box(x, 44, 1, 3, () => slate(0.5));
wall(238, 48, 15, 14, 0.06); roof([235, 50, 245, 32, 256, 50], 0.1); b.round(245, 53, 3.6, 3.6, (x, y, u, v) => (Math.hypot(u, v) > 0.7 ? wood(0.72) : x === 245 || y === 53 ? ink(BLACK) : slate(0.3 - u * 0.2)));
pane(230, 68, 5, 9); pane(240, 68, 5, 9); pane(248, 68, 5, 9); pane(258, 68, 5, 9);
// The tower, which is older than the rest and doesn't talk to it.
wall(267, 44, 19, 62, 0.08); b.box(265, 60, 23, 2, (_, j) => wood(j === 60 ? 0.8 : 0.1)).box(265, 80, 23, 2, (_, j) => wood(j === 80 ? 0.8 : 0.1));
roof([263, 45, 270, 32, 276, 6, 283, 32, 291, 45], 0.1); b.box(276, 0, 1, 8, () => ink(BLACK)).shape([277, 1, 283, 3, 277, 5], () => slate(0.5));
pane(273, 49, 7, 9); pane(273, 65, 7, 11); pane(273, 86, 7, 11);
// The porch, its door, and the one window.
b.box(228, 82, 39, 24, () => ink(BLACK)); wall(230, 86, 36, 20, -0.04); roof([224, 87, 230, 79, 265, 79, 270, 87], 0.06);
b.box(244, 90, 9, 16, (x, _, u) => ramp(BLACK, MAROON, 35, 32)(0.3 + u * 0.3 + ((x === 246 || x === 250) ? -0.25 : 0))).box(246, 92, 5, 4, () => ink(AMBER)); pane(233, 91, 7, 10, true); pane(257, 91, 6, 9);
for (const x of [226, 241, 254, 267]) b.box(x, 87, 2, 19, (i) => wood(i === x ? 0.45 : 0.85));
for (let x = 228; x < 241; x += 2) b.box(x, 102, 1, 4, () => wood(0.6)); for (let x = 256; x < 267; x += 2) b.box(x, 102, 1, 4, () => wood(0.6));
b.box(224, 101, 17, 1, () => wood(0.8)).box(256, 101, 13, 1, () => wood(0.8)).box(222, 106, 49, 2, (_, j) => wood(j === 106 ? 0.7 : 0.15));
// A path nobody has to take.
b.limb([248, 108, 7, 250, 113, 8, 240, 119, 11, 222, 125, 15, 214, 132, 20, 220, 140, 26], (x, y, u) => ramp(BLACK, UMBER, WOOD, TAN)(0.42 - u * 0.22 + (lumps(x / 4, y / 2, 3, 3) - 0.5) * 0.9));
b.lamp(236, 97, 30, 26, ink(AMBER), 0.95, 0.35).lamp(234, 116, 34, 10, ink(AMBER), 0.7, 0.2);
// An iron fence, a gate that doesn't shut, and a tree that has seen the end of this.
const iron = (x: number, h: number) => { const y = top(x) + 6; b.box(x, y - h, 1, h, () => ink(BLACK)).dot(x, y - h - 1, ink(BLACK)).dot(x + 1, y - h + 1, ink(LIGHT), 0.6); };
for (let x = 276; x < 322; x += 5) iron(x, 15); b.limb([274, top(276) - 5, 1, 320, top(318) - 5, 1], () => ink(BLACK));
const bark = (x: number, y: number, u: number) => ramp(BLACK, BLACK, UMBER, WOOD, TAN)(0.16 + ease(0.25, 1, u * -0.8) * 0.5 + (lumps(x / 2, y / 7, 6, 3) - 0.5) * 0.45);
for (const q of [[309, 140, 16, 305, 118, 10, 309, 98, 8, 302, 78, 6, 306, 58, 4, 300, 40, 2, 303, 26, 1], [306, 104, 7, 316, 90, 5, 314, 76, 3, 322, 62, 2], [305, 92, 5, 294, 82, 4, 292, 70, 2, 285, 62, 1], [292, 72, 2, 296, 62, 1, 294, 54, 1], [303, 70, 4, 312, 58, 2, 310, 46, 1, 316, 36, 1], [302, 50, 3, 293, 42, 2, 291, 32, 1], [300, 130, 6, 290, 134, 4, 284, 140, 2]]) b.limb(q, bark);

// The name of it, cut out of the same stone as the family plot.
const dark = ink(BLACK);
b.carve('houseOn', 9, 5, { rim: [1, dark], deep: [1, 2, () => ink(MAROON)], bevel: 1, face: (_, __, ___, v) => ramp(WHITE, CREAM, CREAM, AMBER)(v) });
const stone = (colors: (t: number) => readonly [number, number, number]) => (x: number, y: number, _: number, v: number, edge: number, tilt: number) => {
  const crack = Math.abs(lumps(x / 15, y / 15, 44, 3) - 0.5) < 0.012 ? 0.3 : 0;
  return colors(0.66 - v * 0.3 + tilt * 0.36 + (lumps(x / 5, y / 3, 17, 3) - 0.5) * 0.34 - (edge > 2.5 ? crack : 0));
};
b.carve('dredge', 7, 26, { rim: [2, dark], deep: [3, 5, (t) => ramp(DUSK, MIDNIGHT, NAVY)(t)], bevel: 2.5, face: stone(ramp(NAVY, DUSK, PURPLE, 33, TAN, CREAM, WHITE)) });
b.carve('hill', 10, 78, { rim: [2, dark], deep: [3, 5, (t) => ramp(PINE, PINE, BLACK)(t)], bevel: 2.5, face: stone(ramp(BLACK, PINE, MOSS, 5, YELLOW, CREAM, WHITE)) });
export const image = b.toImage();
