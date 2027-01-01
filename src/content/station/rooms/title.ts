/** The title card: one light on, a very long way from the next one. */
import { Brush, chance, ease, ink, lumps, mix, ramp } from '../../brush.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, GREEN, LIGHT, MAROON, MID, MIDNIGHT, NAVY, ORANGE, PALE, PINE, PURPLE, SILVER, TAN, TEAL, UMBER, WHITE, WOOD } from '../../palette.ts';

const b = new Brush();
const ICE = 92;
const night = ramp(BLACK, NAVY, MIDNIGHT, BLUE, TEAL, CYAN);
b.all((_, y) => night(0.03 + (y / ICE) ** 2 * 0.5));
for (let i = 0; i < 150; i++) { const [x, y] = [chance(i, 1) * 320, chance(i, 2) * 84]; const s = chance(i, 3); b.dot(x, y, ink(s > 0.8 ? WHITE : s > 0.45 ? PALE : LIGHT)); }
// The lights: curtains, hung from nothing, folded over each other.
const green = ramp(NAVY, PINE, 24, GREEN, 13, CREAM);
const violet = ramp(NAVY, MIDNIGHT, PURPLE, 33, TAN);
for (const [base, sway, seed, colors, tall, strong] of [[40, 15, 4, violet, 34, 0.75], [60, 17, 9, green, 48, 1], [84, 9, 14, green, 30, 0.7]] as const) {
  for (let x = 0; x < 320; x++) {
    const foot = base + Math.sin(x / 41 + seed) * sway + Math.sin(x / 17 + seed * 2) * sway * 0.35 - (x - 160) * 0.05;
    const fold = 0.45 + 0.55 * lumps(x / 5 + Math.sin(x / 23) * 3, seed, seed, 3);
    const high = tall * (0.5 + fold * 0.8);
    for (let y = Math.floor(foot - high); y < foot + 3; y++) {
      const t = y > foot ? 1 - (y - foot) / 3 : Math.max(0, 1 - (foot - y) / high) ** 1.5;
      const on = t * fold * strong;
      b.dot(x, y, mix(b.at(x, y), colors(0.25 + on * 0.85), Math.min(1, on * 1.5)));
    }
  }
}
// Ice, all the way to the edge of everything. The wind has been combing it.
const snow = ramp(MIDNIGHT, BLUE, LIGHT, CYAN, PALE, WHITE);
b.box(0, ICE, 320, 136 - ICE, (x, y) => {
  const d = (y - ICE) / (136 - ICE);
  const comb = lumps(x / (22 + d * 40) + y * 0.09, y * (1.3 - d * 0.75), 7, 4);
  const edge = lumps(x / (22 + d * 40) + y * 0.09, (y - 1) * (1.3 - d * 0.75), 7, 4);
  return snow(0.5 - d * 0.1 + (comb - 0.5) * 0.75 + (comb - edge) * 2.4 + (d < 0.03 ? 0.3 : 0) + (chance(x, y, 4) > 0.985 ? 0.3 : 0));
});

// The base: boxes on legs, drifted up on one side, and somebody has left all the lights on.
const red = ramp(BLACK, MAROON, 35, 32, 33, CREAM);
const steel = ramp(BLACK, NAVY, DARK, MID, SILVER, WHITE);
const box = (x: number, y: number, w: number, h: number, windows: number) => {
  for (let k = 3; k < w; k += 11) b.box(x + k, y + h, 2, 8, (i) => steel(i === x + k ? 0.6 : 0.2));
  b.shape([x, y, x + w, y, x + w, y + h, x, y + h], (i, j, u, v) => red(0.56 - u * 0.16 - v * 0.2 - ((i - x) % 5 === 0 ? 0.2 : (i - x) % 5 === 1 ? -0.1 : 0) + (lumps(i / 5, j / 3, 6, 2) - 0.5) * 0.2), ink(BLACK));
  b.box(x + 1, y + h - 3, w - 2, 1, () => red(0.1));
  b.shape([x - 2, y + 1, x - 1, y - 2, x + w * 0.3, y - 4, x + w * 0.7, y - 3, x + w + 2, y - 1, x + w + 2, y + 1], (_, j) => snow(j < y - 1 ? 0.95 : 0.55), ink(BLACK));
  for (let k = 0; k < windows; k++) { const at = Math.round(x + ((k + 0.5) * w) / windows - 3); b.box(at - 1, y + 3, 8, 7, () => ink(BLACK)).box(at, y + 4, 6, 5, (i, _, __, v) => (i === at + 3 ? ink(WOOD) : ramp(WHITE, CREAM, AMBER)(v))); }
};
box(160, 77, 38, 14, 3); box(243, 79, 32, 13, 2); box(195, 71, 50, 20, 0);
b.box(200, 76, 8, 6, () => ink(BLACK)).box(201, 77, 6, 4, (_, __, ___, v) => ramp(WHITE, CREAM, AMBER)(v)).box(232, 76, 8, 6, () => ink(BLACK)).box(233, 77, 6, 4, (_, __, ___, v) => ramp(WHITE, CREAM, AMBER)(v));
// The door is open. In this weather.
b.box(213, 75, 13, 17, () => ink(BLACK)).box(214, 76, 11, 16, (_, __, u, v) => ramp(WHITE, CREAM, AMBER, ORANGE)(Math.abs(u - 0.5) * 0.9 + (1 - v) * 0.35)).shape([212, 92, 227, 92, 232, 98, 208, 98], (_, y) => steel(y % 2 ? 0.7 : 0.25), ink(BLACK));
// A mast, a dish, and a stovepipe with its smoke going straight sideways.
b.box(236, 38, 1, 32, () => ink(BLACK)).dot(236, 37, ink(32)).lamp(236, 37, 9, 9, ink(32), 1, 0.7); for (const y of [46, 54, 62]) b.box(234, y, 5, 1, () => ink(BLACK)); b.limb([236, 42, 1, 258, 78, 1], () => ink(NAVY)).limb([236, 42, 1, 204, 70, 1], () => ink(NAVY));
b.round(183, 69, 7, 6, (_, __, u, v) => (u + v * 0.6 > 0.45 ? null : steel(0.85 + u * 0.5))).limb([183, 70, 1, 187, 65, 1], () => ink(BLACK)).box(183, 72, 1, 4, () => ink(BLACK));
b.box(262, 68, 3, 9, (i) => steel(i === 262 ? 0.7 : 0.2));
b.lamp(219, 84, 66, 34, ink(AMBER), 0.75, 0.24);
// What comes out of the door lies down on the snow.
b.box(150, 93, 150, 43, (x, y) => {
  const d = (y - 93) / 43;
  const off = Math.abs(x - 219 + d * 10) / (8 + d * 62);
  return off > 1 ? null : mix(b.at(x, y), ramp(ORANGE, AMBER, CREAM, WHITE)(0.72 - d * 0.5 + (lumps(x / 30, y * 0.9, 7, 3) - 0.5) * 0.6), (1 - off ** 3) * (0.9 - d * 0.5));
});
// Eleven people work here. Every one of them has a shadow.
const coat = [ramp(BLACK, MAROON, 35, 32), ramp(BLACK, NAVY, BLUE, LIGHT), ramp(BLACK, UMBER, WOOD, AMBER), ramp(BLACK, NAVY, TEAL, CYAN)];
const crew: [number, number][] = [[176, 108], [185, 111], [194, 108], [202, 112], [211, 109], [221, 113], [230, 109], [239, 112], [247, 108], [256, 111], [264, 107], [281, 113]];
crew.forEach(([x, y], i) => {
  if (i < 11) { const lean = (x - 219) * 0.34; b.limb([x, y, 4, x + lean * 0.5, y + 8, 4, x + lean, y + 18, 3], (a, c) => mix(b.at(a, c), ink(MIDNIGHT), 0.8)); }
  b.box(x - 2, y - 4, 2, 5, () => ink(BLACK)).box(x + 1, y - 4, 2, 5, () => ink(BLACK));
  b.shape([x - 3, y - 3, x - 3.5, y - 9, x - 1.5, y - 11, x + 2.5, y - 11, x + 4, y - 9, x + 3.5, y - 3], (_, __, u, v) => coat[i % 4](i === 11 ? 0.2 : 0.3 + Math.abs(u - 0.5) * 1.1 - v * 0.2), ink(BLACK));
  b.round(x, y - 13, 2.6, 2.8, () => ink(BLACK)).round(x, y - 13, 1.8, 2, (_, __, u) => coat[i % 4](i === 11 ? 0.15 : 0.35 + Math.abs(u) * 0.5));
});
// The Pole itself, which is a barber's.
b.limb([301, 142, 9, 301, 51, 9], () => ink(BLACK));
b.box(298, 50, 7, 86, (x, y, u) => ((Math.floor((y + x * 1.1) / 7) % 2 ? ramp(NAVY, CYAN, PALE, WHITE, SILVER) : ramp(MAROON, 32, 33, 32, MAROON))(u * 0.95 + 0.05)));
b.round(301, 39, 13.5, 13.5, () => ink(BLACK)).round(301, 39, 12.5, 12.5, (x, y, u, v) => {
  const d = Math.hypot(u, v);
  const line = v - 0.12 - u * u * 0.18;
  if (line > 0) return d < 0.9 && Math.abs(u + 0.34) < 0.2 - line * 0.1 && line < 0.5 ? ramp(CREAM, AMBER, ORANGE)(line * 2) : snow(0.85 - line * 0.7 - d * 0.2);
  if (line > -0.16 && u > -0.75 && u < 0.1) return (x + 1) % 3 && line > -0.12 ? ink(AMBER) : ink(MAROON);
  return d > 0.9 ? night(0.6) : mix(night(0.15 + d * 0.3), green(0.8), ease(0.5, 0.75, lumps(x / 3, y / 9, 5, 2)) * (1 - d) * 1.3);
});
for (const [x, y] of [[295, 31], [296, 30], [297, 30], [295, 32], [294, 33]]) b.dot(x, y, ink(WHITE));
// It's blowing, a little. It always is.
for (let i = 0; i < 90; i++) { const [x, y, l] = [chance(i, 11) * 320, 60 + chance(i, 12) * 76, 1 + Math.floor(chance(i, 13) * 4)]; b.box(x, y, l, 1, () => ink(chance(i, 14) > 0.4 ? WHITE : PALE), 0.75); }

// The name, stenciled on something that has been outside since 1957.
const frost = ramp(MIDNIGHT, BLUE, TEAL, CYAN, PALE, WHITE, WHITE);
const hazard = ramp(BLACK, MAROON, 35, 32, ORANGE, AMBER, CREAM, WHITE);
b.carve('station', 8, 6, { rim: [2, ink(BLACK)], deep: [3, 4, (t) => ramp(BLUE, MIDNIGHT, NAVY)(t)], bevel: 2, face: (x, y, _, v, edge, tilt) => frost(0.82 - v * 0.42 + tilt * 0.3 + (lumps(x / 6 + y / 6, y / 3, 3, 4) - 0.5) * 0.5 + (edge > 2 && Math.abs(lumps(x / 12, y / 12, 9, 3) - 0.5) < 0.014 ? 0.35 : 0)) });
b.carve('zero', 8, 49, { rim: [2, ink(BLACK)], deep: [3, 4, (t) => ramp(35, MAROON, BLACK)(t)], bevel: 2, face: (x, y, _, v, __, tilt) => {
  const rust = ease(0.56, 0.66, lumps(x / 6, y / 8, 21, 4));
  return mix(mix(hazard(0.5 + tilt * 0.4), ramp(CREAM, AMBER, 34, 32, 35)(v * 0.95 - tilt * 0.2), 0.7), ramp(UMBER, WOOD)(0.5 + tilt * 0.4), rust * 0.75);
} });
// Snow has settled on it, and then thought better of it.
const settle = (x: number, y: number, w: number, thick: number) => {
  for (let i = 0; i < w; i++) { const h = thick * Math.sqrt(Math.max(0, 1 - ((i - w / 2) / (w / 2)) ** 2)) + chance(x + i, y) * 1.2; b.box(x + i, y - h, 1, h + 1.5, (_, j) => snow(j > y - 0.5 ? 0.62 : 1)); }
  for (let i = 2; i < w - 2; i += 4 + Math.floor(chance(x, i) * 4)) { const l = 2 + chance(x + i, y, 2) * 6; b.box(x + i, y + 1, 1, l, (_, j) => snow(0.95 - ((j - y) / l) * 0.45)); }
};
for (const [x, y, w, t] of [[10, 7, 22, 2], [38, 7, 24, 2.6], [70, 7, 13, 2], [96, 7, 24, 2.4], [124, 7, 7, 1.6], [136, 7, 20, 2], [165, 7, 9, 2], [185, 7, 8, 1.6], [10, 50, 26, 3], [43, 50, 28, 2.6], [77, 50, 24, 3], [112, 50, 24, 2.6]]) settle(x, y, w, t);
export const image = b.toImage();
