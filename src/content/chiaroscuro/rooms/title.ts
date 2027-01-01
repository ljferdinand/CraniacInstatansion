/** Title card: the Abbey of Seven Panes from across the water, with the Living Light above it and three small people on their way. */
import { Brush, chance, ease, ink, lumps, mix, ramp } from '../../brush.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, DUSK, LIGHT, MAROON, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, PURPLE, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';

const b = new Brush();
const SEA = 98;
const [RX, RY, RR] = [283, 70, 16];
const [LX, LY] = [283, 21];
const violet = ramp(BLACK, NAVY, MIDNIGHT, DUSK, PURPLE, 33, TAN, CREAM);
// Twilight that has forgotten how to end.
b.all((x, y) => violet(0.1 + (Math.min(y, SEA) / SEA) ** 1.5 * 0.5 + 0.16 * Math.exp(-Math.hypot(x - 40, y - 72) / 40) + (lumps(x / 60, y / 9, 3, 4) - 0.5) * 0.12));
for (let i = 0; i < 100; i++) { const [x, y] = [chance(i, 1) * 320, chance(i, 2) * 60]; const s = chance(i, 3); b.dot(x, y, ink(s > 0.75 ? WHITE : s > 0.4 ? PALE : LIGHT)); }
// The moon, coming up or going down. Nobody has been able to say for some time.
b.round(40, 73, 25, 25, (x, y, u, v) => ramp(33, TAN, CREAM, CREAM, WHITE)(0.84 - ease(0.45, 0.6, lumps(x / 13 + 4, y / 13, 5, 4)) * 0.3 - (u + v) * 0.12 - ease(0.75, 1, Math.hypot(u, v)) * 0.18));
b.box(0, 40, 320, 58, (x, y) => {
  const thick = ease(0.55, 0.68, lumps(x / 66 + y / 30, y / 5.5, 15, 5) + Math.exp(-(((y - 86) / 12) ** 2)) * 0.12 - 0.07 * Math.exp(-Math.hypot(x - 40, y - 70) / 24));
  return thick ? mix(b.at(x, y), violet(0.3 + (y / SEA) * 0.16 + (1 - thick) * 0.34), Math.min(1, thick * 1.5)) : null;
});
// A silver sea.
const silver = ramp(NAVY, MIDNIGHT, BLUE, LIGHT, SILVER, CREAM);
b.box(0, SEA, 320, 38, (x, y) => {
  const d = (y - SEA) / 38;
  const wave = lumps(x / (9 + d * 26), y * (1.5 - d * 0.7), 6, 3);
  const path = Math.exp(-(((x - 40 - Math.sin(y) * 3) / (9 + d * 20)) ** 2));
  return silver(0.34 - d * 0.16 + (wave - 0.5) * 0.5 + path * (wave > 0.46 ? 0.75 : 0.1) + (d < 0.03 ? 0.25 : 0));
});

// The rock it stands on.
const stone = ramp(BLACK, NAVY, DARK, MID, 15, SILVER, CREAM);
const cliff = [176, 136, 190, 124, 205, 118, 211, 108, 220, 101, 320, 97, 320, 136];
b.shape(cliff, (x, y, u) => stone(0.36 - u * 0.1 + (lumps(x / 7, y / 4, 8, 4) - 0.5) * 1.1 - (y - 100) * 0.005), ink(BLACK));
// Blocks, no two the same, each catching a little of the moon on its left.
const courses = (x: number, y: number, tone: number) => {
  const row = Math.floor(y / 4);
  const start = x + (row % 2) * 4 + chance(row, 1, 5) * 3;
  const [at, block] = [((start % 8) + 8) % 8, Math.floor(start / 8)];
  const moss = ease(0.5, 0.7, lumps(x / 6, y / 7, 19, 3)) * ease(84, 102, y);
  const l = tone + (chance(block, row, 7) - 0.5) * 0.2 - (y % 4 === 0 || at < 1 ? 0.17 : at < 2 ? -0.1 : 0) + (chance(x, y, 2) - 0.5) * 0.08;
  return moss > 0.5 ? ramp(BLACK, PINE, MOSS, YELLOW)(l + 0.1) : stone(l);
};
const wall = (x: number, y: number, w: number, h: number, tone = 0.4) => b.shape([x, y, x + w, y, x + w, y + h, x, y + h], (i, j, u) => courses(i, j, tone + 0.16 - u * 0.3), ink(BLACK));
const slate = (p: number[], tone = 0) => b.shape(p, (x, y, u) => ramp(BLACK, NAVY, MIDNIGHT, DUSK, LIGHT, PALE)(0.62 + tone - u * 0.5 - (y % 3 === 0 ? 0.14 : 0) + (chance((x + (y / 3 | 0) * 2) >> 2, (y / 3) | 0, 4) - 0.5) * 0.2), ink(BLACK));
const lancet = (x: number, y: number, w: number, h: number, lit: number) => b.box(x - 1, y - 2, w + 2, h + 3, (i, j) => (j < y && Math.abs(i - x - w / 2 + 0.5) > w / 2 - (y - j) * 0.8 ? null : stone(0.68))).box(x, y - 1, w, h + 1, (i, j, _, v) => (j < y && (i === x || i === x + w - 1) ? null : lit ? ramp(WHITE, CREAM, AMBER, 34)(v * 0.9 + (1 - lit)) : ink(j < y + 2 ? NAVY : BLACK)));

// The nave, running off to the right, and the buttresses that lean on it.
slate([250, 64, 262, 52, 320, 50, 320, 66]); wall(252, 64, 70, 38, 0.3);
// The front of it, and the great window.
wall(256, 62, 54, 42, 0.44);
b.shape([254, 64, 283, 32, 312, 64], (x, y, u) => courses(x, y, 0.6 - u * 0.28), ink(BLACK));
b.limb([253, 65, 3, 283, 32, 3], (_, __, u) => stone(0.86 + u * -0.1)).limb([283, 32, 3, 313, 65, 3], (_, __, u) => stone(0.5 - u * 0.2));
for (const x of [254, 306]) { wall(x, 58, 6, 46, x < 280 ? 0.54 : 0.34); slate([x - 1, 58, x + 3, 44, x + 7, 58]); }
b.round(RX, RY, RR + 4, RR + 4, () => ink(BLACK)).round(RX, RY, RR + 3, RR + 3, (_, __, u, v) => stone(0.62 - (u + v) * 0.3));
b.round(RX, RY, RR + 0.5, RR + 0.5, () => ink(BLACK));
const PANES = [[MAROON, 34, AMBER, CREAM], [MIDNIGHT, TEAL, CYAN, PALE], [MIDNIGHT, PURPLE, 33, TAN], [MAROON, 35, 32, TAN], [TEAL, CYAN, PALE, WHITE], [NAVY, TEAL, CYAN, CYAN], [MOSS, 5, YELLOW, CREAM]].map((p) => ramp(...p));
const turn = (x: number, y: number) => ((Math.atan2(y - RY, x - RX) / (Math.PI * 2) + 1.25) % 1) * 7;
b.round(RX, RY, RR, RR, (x, y, u, v) => {
  const d = Math.hypot(u, v);
  const a = turn(x, y);
  const across = Math.abs((a % 1) - 0.5) * d * RR * 0.9;
  if (d < 0.27) return ramp(WHITE, CREAM, AMBER)(d * 2.6);
  if (d < 0.35 || across > d * RR * 0.45 - 0.75) return ink(BLACK);
  if (d > 0.72 && Math.hypot((d - 0.72) * RR, across) > 4.4) return ink(NAVY);
  return PANES[Math.floor(a)](0.96 - d * 0.5 - across * 0.06 + (chance(x >> 1, y >> 1, 3) - 0.5) * 0.3);
});
// A door, left open.
b.box(275, 92, 17, 12, () => stone(0.72)).box(276, 92, 15, 12, () => ink(BLACK)).shape([276, 104, 276, 95, 279, 91, 283.5, 89, 288, 91, 291, 95, 291, 104], (_, __, u, v) => ramp(CREAM, AMBER, 34, MAROON)(Math.abs(u - 0.5) * 1.3 + (1 - v) * 0.4), ink(BLACK));
// The bell tower: open at the top, so that everybody hears.
wall(226, 46, 25, 58, 0.5); b.box(224, 64, 29, 2, (_, y) => stone(y === 64 ? 0.9 : 0.1)).box(224, 84, 29, 2, (_, y) => stone(y === 84 ? 0.8 : 0.1));
slate([222, 41, 238.5, 8, 255, 41], 0.06); b.box(238, 2, 1, 8, () => ink(AMBER)).box(236, 4, 5, 1, () => ink(AMBER));
wall(224, 42, 29, 4, 0.6); wall(226, 46, 25, 18, 0.5);
b.shape([230, 62, 230, 52, 234, 48, 238.5, 46, 243, 48, 247, 52, 247, 62], (_, y) => violet(0.34 + (y - 46) * 0.012), ink(BLACK));
b.shape([233, 59, 235, 56, 235.5, 51, 238, 49, 240, 49, 242.5, 51, 243, 56, 245, 59], (_, y, u) => ramp(UMBER, WOOD, AMBER, CREAM)(0.9 - u * 0.9 - (y === 57 ? 0.3 : 0)), ink(BLACK)).box(238, 60, 2, 2, () => ink(WOOD));
lancet(237, 71, 4, 9, 0); lancet(237, 91, 4, 8, 0.9); lancet(262, 92, 4, 8, 0.8); lancet(299, 92, 4, 8, 0.7);
for (const x of [232, 243]) lancet(x, 72, 2, 6, 0);

// The Living Light, with the crack in it.
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2 + 0.2;
  const far = k % 2 ? 30 : 46;
  b.box(LX - 50, LY - 50, 100, 100, (x, y) => {
    const d = Math.hypot(x - LX, y - LY);
    const off = Math.abs(Math.atan2(Math.sin(Math.atan2(y - LY, x - LX) - a), Math.cos(Math.atan2(y - LY, x - LX) - a)));
    return d > far || off > 0.07 || (y > 30 && Math.abs(x - 283) < (y - 30) * 0.9) ? null : mix(b.at(x, y), ink(k % 2 ? PALE : CREAM), 0.5 * (1 - d / far));
  });
}
b.lamp(LX, LY, 54, 42, ink(PALE), 0.9, 0.5);
for (const side of [-1, 1]) {
  // Two halves that keep drifting apart, each still hot along the break.
  const [cx, cy] = [LX + side * 2.5, LY + side * 1.5];
  const ragged = [[-12, 0], [-9, 1.6], [-5, -1], [-1, 1.4], [3, -0.8], [7, 1.2], [11, 0]].map(([y, x]) => [cx + x, cy + y]);
  const back = [[cx + side * 6, cy + 7], [cx + side * 6, cy - 8]];
  b.shape([[cx, cy - 16], ...ragged, [cx, cy + 16], ...back].flat(), (x, y) => {
    const at = cy + [...ragged].reduce((n, [, q]) => (Math.abs(q - y) < Math.abs(n - y) ? q : n), ragged[0][1]) - cy;
    const broken = Math.abs(x - ragged.find(([, q]) => q === at)![0]);
    const tip = y < cy - 8 || y > cy + 7;
    return broken < 1.6 ? ink(WHITE) : ramp(TEAL, CYAN, PALE, WHITE)((side < 0 ? 0.72 : 0.42) - (tip ? 0.2 : 0) + (broken < 3 ? 0.14 : 0));
  }, ink(MIDNIGHT));
}

// Seven colors laid out over the water, where the window says they should be.
b.box(0, 66, 268, 70, (x, y) => {
  const a = Math.atan2(y - RY, RX - x);
  const [from, to] = [0.13, 0.5];
  if (a < from || a > to || x > RX - RR) return null;
  const at = ((a - from) / (to - from)) * 7;
  const gap = ease(0, 0.18, at % 1) * ease(1, 0.82, at % 1);
  const solid = y > SEA ? 1 : 0.4;
  return mix(b.at(x, y), PANES[Math.floor(at) % 7](0.66 + (lumps(x / 9, y * 1.1, 6, 3) - 0.5) * 0.9), gap * solid * 0.62 * ease(8, 200, x) * (x > 222 ? 0.3 : 1));
});
b.lamp(RX, RY, 46, 44, ink(AMBER), 0.55, 0.22).lamp(283, 104, 34, 12, ink(AMBER), 0.9, 0.3);
// A way across, and who's on it.
b.limb([150, 142, 22, 176, 131, 14, 206, 124, 9, 240, 116, 6, 270, 109, 7, 283, 104, 8], (x, y, u) => ramp(BLACK, UMBER, MID, TAN, CREAM)(0.36 - u * 0.3 + (x - 150) * 0.0024 + (chance(x >> 2, y >> 1, 3) - 0.5) * 0.3 - ((x + y * 2) % 7 === 0 ? 0.15 : 0)));
/** A kid in a cloak, from behind: k the edge, h and i hair, d m l the cloak from dark to light, b boots. */
const KID = `
.....kkkk....
....khhhik...
...khhhhiik..
...khhhhiik..
...khhhhiik..
...khhhhiik..
....khhiik...
...kkdddlkk..
..kddmdmmllk.
.kddmmdmmmllk
.kdmmddmmmmlk
.kdmmdmmmdllk
.kdmmdmmddmlk
kddmmdmmdmmlk
kdmmddmmdmmlk
kdmmdmmmdmllk
kdmddmmddmmlk
kddmdmmdmmmlk
kddddmmdmmllk
.kkddkdmkdlk.
...kkkkkkkk..
....kbk.kbk..`.trim().split('\n');
const kid = (x: number, foot: number, size: number, [d, m, l]: number[], [h, i]: number[]) => {
  const colors: Record<string, number> = { k: BLACK, d, m, l, h, i, b: UMBER };
  const [w, tall] = [Math.round(13 * size), Math.round(22 * size)];
  b.limb([x - 2, foot, 7 * size, x - 9 * size, foot + 3 * size, 6 * size, x - 18 * size, foot + 5 * size, 3], (a, c) => mix(b.at(a, c), ink(BLACK), 0.8));
  b.box(x - (w >> 1), foot - tall + 1, w, tall, (_, __, u, v) => { const c = KID[Math.floor(v * 22)][Math.floor(u * 13)]; return c === '.' ? null : ink(colors[c]); });
};
kid(219, 123, 0.64, [PINE, MOSS, 5], [MAROON, 2]); kid(202, 128, 0.8, [MIDNIGHT, BLUE, LIGHT], [WOOD, AMBER]);
b.limb([191, 134, 1, 190, 120, 1, 190, 106, 1, 194, 104, 1], () => ink(WOOD)).box(193, 105, 4, 6, () => ink(BLACK)).box(194, 106, 2, 4, () => ink(WHITE));
kid(180, 133, 1, [MAROON, 35, 32], [BLACK, UMBER]);
b.lamp(195, 108, 24, 22, ink(AMBER), 0.9, 0.42);

// The name, leaded and glazed. The letters nearest the window have the most light in them.
const gold = ramp(UMBER, WOOD, 34, AMBER, CREAM, WHITE);
/** Where each letter stops, and its pane. */
const LETTERS = [[28, 2], [49, 0], [59, 3], [79, 1], [98, 6], [121, 0], [137, 4], [156, 2], [177, 3], [197, 1], [999, 0]];
b.carve('chiaroscuro', 7, 9, { rim: [2, ink(BLACK)], deep: [2, 3, (t) => ramp(WOOD, MAROON, BLACK)(t)], bevel: 2, face: (x, y, u, v, edge, tilt) => (edge < 1.3 ? gold(0.68 + tilt * 0.42) : PANES[LETTERS.find(([end]) => x < end)![1]](1.02 - v * 0.62 + u * 0.1 + (lumps(x / 5, y / 5, 4, 2) - 0.5) * 0.3)) });
b.carve('living', 75, 59, { fine: true, rim: [1, ink(BLACK)], deep: [1, 2, () => ink(MAROON)], bevel: 1, face: (_, __, ___, v) => ramp(WHITE, CREAM, CREAM, AMBER)(v) });
export const image = b.toImage();
