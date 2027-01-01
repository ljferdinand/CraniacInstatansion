/** The title card: a harbor, and nothing in it but what the sea left behind. */
import { Brush, chance, ease, ink, lumps, mix, ramp } from '../../brush.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, INK, MAROON, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';

const b = new Brush();
const [MX, MY] = [206, 27];
const SHORE = 78;
const night = ramp(BLACK, NAVY, MIDNIGHT, TEAL, CYAN, PALE, CREAM);
b.all((x, y) => night(0.04 + (y / SHORE) ** 1.5 * 0.5 + 0.34 * Math.exp(-Math.hypot(x - MX, (y - MY) * 1.15) / 34)));
for (let i = 0; i < 80; i++) b.dot(chance(i, 1) * 320, chance(i, 2) * 46, ink(chance(i, 3) > 0.7 ? WHITE : chance(i, 3) > 0.3 ? CYAN : TEAL));
b.round(MX, MY, 18, 18, (x, y, u, v) => ramp(TAN, CREAM, CREAM, WHITE)(0.8 - ease(0.46, 0.6, lumps(x / 9 + 2, y / 9, 27, 4)) * 0.55 - (u + v) * 0.16 - ease(0.8, 1, Math.hypot(u, v)) * 0.25));
// Long low clouds, lit from behind.
b.box(0, 0, 320, SHORE, (x, y) => {
  const thick = ease(0.53, 0.68, lumps(x / 70 + y / 30, y / 6.5, 8, 5) + Math.exp(-(((y - 50) / 15) ** 2)) * 0.1 - 0.02);
  if (!thick) return null;
  const near = Math.exp(-Math.hypot(x - MX, (y - MY) * 1.3) / 48);
  return mix(b.at(x, y), night(0.16 + (y / SHORE) * 0.16 + near * 0.14 + (1 - thick) * (0.1 + near * 0.6)), Math.min(1, thick * 1.6));
});
// Headlands.
for (const [base, tall, size, seed, tone] of [[79, 20, 52, 4, 0.42], [80, 12, 30, 9, 0.28]] as const) b.box(0, 40, 320, 42, (x, y) => { const top = base - lumps(x / size, 0, seed, 4) * tall * (0.35 + 0.65 * ease(90, 300, x)); return y < top ? null : night(tone + (y - top < 1 ? 0.1 : 0) - (y - top) * 0.004); });

// Where the sea was: mud, ridged by the last of it going out, and pools that still have the sky in them.
const mud = ramp(BLACK, UMBER, INK, 25, TAN, CREAM);
const near = (y: number) => (y - SHORE) / (136 - SHORE);
b.box(0, SHORE, 320, 136 - SHORE, (x, y) => {
  const d = near(y);
  const scale = 0.16 + d;
  const ridge = Math.sin((y - SHORE) / (0.9 + d * 2.3) * 2.1 + lumps(x / (34 * scale + 6), y / 9, 3, 3) * 9);
  const wet = lumps((x - 160) / (46 * scale + 6) + 9, Math.log(d + 0.12) * 5.5, 27, 4);
  const shine = Math.exp(-(((x - MX + d * 26) / (14 + d * 44)) ** 2));
  if (wet > 0.565) {
    const rim = wet < 0.585;
    return rim ? mud(0.06) : night(0.46 - d * 0.12 + shine * 0.5 + (chance(x >> 2, y, 5) > 0.82 ? 0.12 : 0));
  }
  return mud(0.37 - d * 0.03 + ridge * 0.11 + shine * 0.24 + (chance(x, y, 6) - 0.5) * 0.14 + (wet > 0.54 ? 0.1 : 0));
});

// The town, on legs that used to be in the water.
const boards = ramp(BLACK, NAVY, TEAL, CYAN, PALE);
const house = (x: number, y: number, w: number, h: number, peak: number, lights: number) => {
  for (let k = 1; k < w; k += 4) b.box(x + k, y + h, 1, 86 - y - h, () => ink(BLACK));
  b.box(x, y, w, h, (i, j, u) => boards(0.14 + u * 0.1 + (1 - Math.min(1, Math.abs(i - x) / 2)) * 0.3 - (j % 3 === 0 ? 0.08 : 0)));
  b.shape([x - 1, y + 1, x + w * 0.4, y - peak, x + w * 0.7, y - peak, x + w + 1, y + 1], (_, j, u) => boards(0.42 - u * 0.36 - (j % 2 ? 0.06 : 0)), ink(BLACK));
  for (let k = 0; k < lights; k++) b.box(x + 3 + k * 5, y + 3, 2, 3, (_, j) => ink(j === y + 3 ? CREAM : AMBER)).lamp(x + 4 + k * 5, y + 5, 9, 9, ink(AMBER), 0.55, 0.3);
};
([[226, 66, 13, 12, 6, 1], [238, 61, 11, 17, 8, 2], [250, 67, 16, 11, 5, 2], [267, 58, 10, 20, 9, 1], [277, 66, 15, 12, 6, 2], [165, 71, 12, 7, 4, 0], [176, 69, 10, 9, 5, 1]] as const).forEach(([x, y, w, h, peak, lights]) => house(x, y, w, h, peak, lights));
b.box(160, 80, 136, 2, (_, y) => boards(y === 80 ? 0.5 : 0.05)); for (let x = 190; x < 226; x += 5) b.box(x, 81, 1, 6, () => ink(BLACK));
// The lighthouse on its rock, dark until somebody does something about it.
const rock = ramp(BLACK, NAVY, DARK, TEAL, CYAN);
b.shape([276, 98, 283, 88, 290, 86, 294, 80, 313, 79, 320, 83, 320, 104, 300, 106, 284, 103], (x, y, u) => rock(0.62 - u * 0.5 + (lumps(x / 5, y / 5, 7, 3) - 0.5) * 0.8), ink(BLACK));
b.shape([297, 80, 299.5, 30, 309.5, 30, 312, 80], (_, y, u) => { const red = Math.floor((y + 4) / 11) % 2; const t = 0.95 - Math.abs(u - 0.28) * 1.15; return (red ? ramp(BLACK, MAROON, 35, 32, 33) : ramp(NAVY, TEAL, MID, SILVER, WHITE))(t); }, ink(BLACK));
b.box(297, 28, 16, 2, (_, y) => ink(y === 28 ? SILVER : BLACK)).box(300, 18, 10, 10, (x, _, u) => (x % 3 === 0 ? ink(BLACK) : ramp(PALE, TEAL, NAVY)(u))).box(296, 24, 18, 1, () => ink(DARK)).shape([298, 19, 304.5, 10, 311, 19], (_, __, u) => ramp(33, 32, 35, MAROON)(u), ink(BLACK)).box(304, 6, 1, 5, () => ink(BLACK));
for (const y of [44, 62]) b.box(303, y, 3, 5, () => ink(BLACK)).dot(303, y, ink(CYAN));

// The ferry Perseverance, lying down.
const hull = ramp(BLACK, MAROON, 35, 2, 20, TAN);
const paint = ramp(BLACK, NAVY, TEAL, CYAN, PALE, WHITE);
const rust = (x: number, y: number) => (lumps(x / 6, y / 11, 33, 4) > 0.6 ? hull(0.45 + (chance(x, y, 4) - 0.5) * 0.3) : null);
b.veil(146, 118, 150, 16, ink(BLACK), (x, y) => 0.85 * (1 - Math.hypot((x - 222) / 74, (y - 125) / 7)));
b.limb([222, 92, 3, 236, 62, 2, 241, 51, 1], (_, __, u) => hull(0.5 - u * 0.5)).limb([231, 74, 1, 244, 78, 1], () => ink(BLACK));
b.limb([241, 51, 1, 262, 76, 1, 279, 99, 1], () => ink(BLACK)).limb([241, 51, 1, 205, 74, 1, 168, 92, 1], () => ink(BLACK));
b.shape([207, 77, 232, 82, 228, 99, 203, 94], (_, __, u, v) => ramp(NAVY, TEAL, MID, SILVER, WHITE)(0.86 - u * 0.5 - v * 0.25), ink(BLACK)).shape([204, 75, 236, 81, 235, 84, 203, 78], (_, __, u) => hull(0.8 - u * 0.4), ink(BLACK));
for (const k of [0, 1, 2]) b.shape([210 + k * 6, 82 + k * 1.2, 214 + k * 6, 82.8 + k * 1.2, 213 + k * 6, 88 + k * 1.2, 209 + k * 6, 87.2 + k * 1.2], (_, __, u, v) => ramp(BLACK, NAVY, CYAN)(u > 0.5 && v < 0.4 ? 1 : 0.3), ink(BLACK));
b.shape([158, 89, 180, 94, 232, 101, 282, 97, 276, 110, 262, 123, 190, 126, 173, 113], (x, y, u) => {
  const deck = 92 + (x - 160) * 0.09; const plank = (y + Math.round((x - 220) * (x - 220) / 900)) % 5 === 0 ? -0.16 : 0;
  const keel = y > 112 - Math.abs(x - 226) / 9;
  return keel ? hull(0.68 - u * 0.45 + plank + (lumps(x / 4, y / 3, 5, 3) - 0.5) * 0.5) : rust(x, y) ?? paint(0.78 - u * 0.4 - (y - deck) * 0.012 + plank + (lumps(x / 9, y / 2, 15, 3) - 0.5) * 0.3);
}, ink(BLACK));
b.limb([157, 88, 3, 180, 94, 2, 232, 101, 2, 284, 96, 3], (_, __, u) => ramp(UMBER, WOOD, TAN, CREAM)(0.65 - u * 0.5)).limb([172, 112, 1, 190, 126, 2, 262, 123, 2, 276, 110, 1], () => ink(BLACK));
b.limb([184, 103, 1, 182, 111, 1, 186, 117, 2], (_, __, u) => rock(0.8 - u * 0.4));
for (let k = 0; k < 7; k++) b.box(194 + k * 5, 102 + (k > 3 ? 1 : 0), 3, 4, (x, y) => (chance(k, y, 2) > 0.24 && (y % 2 || x % 2) ? ink(NAVY) : null));
// What else it left: an anchor, a boot, starfish, and the marks of something that walked home.
b.limb([44, 112, 2, 41, 121, 3, 37, 130, 2], (_, __, u) => hull(0.6 - u * 0.4)).limb([23, 121, 1, 28, 131, 3, 38, 133, 3, 49, 129, 1], (_, __, u) => hull(0.6 - u * 0.4)).limb([37, 113, 2, 50, 117, 2], (_, __, u) => hull(0.7 - u * 0.4)).limb([45, 111, 1, 62, 115, 1, 74, 124, 1, 96, 121, 1, 118, 129, 1], (x) => hull(x % 4 < 2 ? 0.8 : 0.1));
for (const [x, y, s, c] of [[82, 130, 4, 32], [128, 117, 2.6, 33], [14, 118, 2.4, 32], [294, 129, 4, 33]] as const) for (let k = 0; k < 5; k++) { const a = k * 1.257 - 1.4; b.limb([x, y, s * 0.7, x + Math.cos(a) * s * 1.5, y + Math.sin(a) * s * 0.8, 1], (_, __, u) => ramp(35, c, TAN)(0.5 - u * 0.5)); }
for (let k = 0; k < 15; k++) { const [x, y] = [150 - k * 3.4 - k * k * 0.16, 90 + k * 1.1 + k * k * 0.14]; b.round(x + (k % 2 ? k * 0.5 : 0), y, 1 + k * 0.22, 0.8 + k * 0.09, (_, __, ___, v) => mud(v > 0.3 ? 0.55 : 0)); }

// The name, in driftwood that has been under for a good while: bleached on top, and weed up to the waterline.
const drift = ramp(BLACK, UMBER, WOOD, TAN, CREAM, WHITE);
const weed = ramp(BLACK, PINE, MOSS, YELLOW);
const sea = ramp(NAVY, BLUE, TEAL, CYAN, PALE, WHITE);
const grain = (x: number, y: number, edge: number) => (Math.sin(x / 2.1 + lumps(x / 9, y / 16, 41, 3) * 13) * 0.07 + (chance(x, y, 12) - 0.5) * 0.08) * (edge > 1 ? 1 : 0.3);
b.carve('low', 9, 5, { rim: [2, ink(BLACK)], deep: [3, 4, (t) => ramp(TEAL, MIDNIGHT, NAVY)(t)], bevel: 2.5, face: (x, y, _, v, edge, tilt) => sea(0.84 - v * 0.4 + tilt * 0.34 + grain(x, y, edge) + (lumps(x / 8, y / 4, 3, 3) - 0.5) * 0.2) });
b.carve('tide', 9, 58, { rim: [2, ink(BLACK)], deep: [3, 4, (t) => ramp(WOOD, UMBER, BLACK)(t)], bevel: 2.5, face: (x, y, _, v, edge, tilt) => {
  const line = 0.64 + (lumps(x / 5, 2, 19, 3) - 0.5) * 0.5;
  const barnacle = v > line - 0.22 && chance(x >> 1, y >> 1, 23) > 0.9;
  return barnacle ? ink((x + y) % 2 ? WHITE : MID) : v > line ? weed(0.48 + tilt * 0.4 + (lumps(x / 2, y / 6, 6, 3) - 0.5) * 0.9) : drift(0.76 - v * 0.28 + tilt * 0.34 + grain(x, y, edge) * 1.4);
} });
// Weed hanging off it, still dripping.
for (const [x, y, l] of [[20, 104, 11], [36, 103, 7], [66, 104, 13], [92, 104, 8], [121, 104, 14], [140, 104, 7]]) b.limb([x, y, 2, x + 1, y + l * 0.5, 2, x - 1, y + l, 1], (i, j) => weed(0.5 + (chance(i, j, 3) - 0.5) * 0.7));
export const image = b.toImage();
