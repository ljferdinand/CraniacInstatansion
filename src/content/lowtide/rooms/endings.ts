/** Places that only exist once a night has gone wrong. Each is 320 by 136. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, DUSK, INK, LIGHT, MAROON, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, PINK, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';
import { passengers } from '../sprites.ts';
import { board, haze, moon, planks } from './town.ts';

/** Nothing at all. */
export const dark = new Canvas(160, 136, BLACK).toImage();

// ---- The plug: from the end of the pier, with no sea to look at ----

/** A shelf of rock or mud, running along the edge of what used to be the sea. */
const ledge = (c: Canvas, y: number, h: number, seed: number, colors: number[]) => {
  for (let x = 0; x < 160; x += 0.5) {
    const top = y + Math.round(3 * Math.sin(x / 9 + seed) + 2 * Math.sin(x / 3.1 + seed * 2));
    c.rect(x, top, 0.5, h + 8, colors[0]).rect(x, top, 0.5, 1, colors[1]);
  }
  return c.grain(0, y - 5, 160, h + 10, 6).grain(0, y - 5, 160, h + 10, 13, 1);
};
const DECK = 116;
const rail = (c: Canvas) => {
  planks(c, DECK, [UMBER, WOOD, BLACK]).rect(0, DECK - 1, 160, 1, BLACK);
  for (let x = 3; x < 160; x += 38) c.rect(x, 102, 2.5, 17, BLACK).rect(x + 0.5, 103, 1.5, 15, WOOD);
  return c.rect(0, 106, 160, 3, BLACK).rect(0, 107, 160, 1, WOOD);
};
const HORIZON = 40;
/** The sea with this much gone out of it. What it leaves behind goes down in steps, and every step is longer. */
const basin = (gone: number, light = true): Canvas => {
  const c = haze(new Canvas(160, 136, BLACK), HORIZON);
  if (light) moon(c, 128, 18, 9);
  c.ramp(0, HORIZON, 160, 136 - HORIZON, [NAVY, MIDNIGHT, BLACK, BLACK, BLACK]);
  if (gone < 4) {
    const top = HORIZON + [0, 14, 30, 48][gone];
    c.ramp(0, top, 160, 136 - top, [PALE, TEAL, BLUE, NAVY, MIDNIGHT]);
    for (let y = top + 1; y < DECK; y += 3) for (let x = (y * 31) % 13; x < 160; x += 11 + (y % 5) * 3) c.rect(x, y, 2 + (y - top) / 12, 1, y % 2 ? CYAN : TEAL);
  }
  const steps = [[HORIZON, [PINE, TEAL]], [HORIZON + 14, [DARK, MID]], [HORIZON + 30, [INK, DARK]]] as const;
  for (const [i, [y, colors]] of steps.entries()) if (gone > i) {
    // From side to side, with the middle falling away.
    const under = c.cut(0, 0, 160, 136);
    ledge(c, y, [14, 16, 18][i], i * 2 + 1, [...colors]);
    const next = y + [14, 16, 18][i];
    for (let x = 0; x < 160; x += 0.5) {
      const edge = next + Math.round(3 * Math.sin(x / 7 + i));
      const strip = under.cut(x, edge, 0.5, 136 - edge);
      c.stamp(strip.toImage(), x, edge);
    }
  }
  return c;
};
/** The lid of an eye, or the lid and what is under it. `open` is how far, from 0 to 1, and `look` where it is looking. */
const eye = (c: Canvas, open: number, look: [number, number], wide: number): Canvas => {
  const [cx, cy, rx, ry] = [80, 78, 74, 35];
  // Skin, in folds, which go on past both sides of everything.
  c.blend([null, BLACK, NAVY, MIDNIGHT, PINE], (x, y) => {
    if (y < HORIZON + 4) return null;
    const d = Math.hypot((x - cx) / 104, (y - cy) / 52);
    return d > 1 ? null : 0.25 + 0.55 * (1 - d) + 0.12 * Math.sin(d * 34);
  });
  for (let x = cx - rx; x <= cx + rx; x += 0.5) {
    const arch = Math.sqrt(1 - ((x - cx) / rx) ** 2) ** 1.4;
    const [top, bottom] = [Math.round(cy + 4 - arch * ry * open), Math.round(cy + 4 + arch * ry * 0.8 * open)];
    c.rect(x, top - 2, 0.5, 3, BLACK).rect(x, bottom, 0.5, 2, BLACK);
    for (let y = top + 1; y < bottom; y++) {
      const [u, v] = [x - cx - look[0], (y - cy - look[1]) / 2];
      const r = Math.hypot(u, v);
      const a = Math.atan2(v, u);
      const slit = Math.abs(u) / wide + Math.abs(v) / 14.5;
      const col = slit < 1 ? BLACK : r < 17 ? (r > 16 ? BLACK : Math.sin(a * 23) + (r - 9) / 5 > 0.6 ? WOOD : r < 9 ? YELLOW : AMBER) : y < top + 5 ? PINE : (Math.round(x * 2) * 7 + y * 13) % 37 === 0 ? TEAL : PALE;
      c.rect(x, y, 0.5, 1, col);
    }
  }
  if (open > 0.5) c.rect(cx + look[0] - 9, cy + look[1] - 12, 4, 5, WHITE).rect(cx + look[0] - 8, cy + look[1] - 14, 2, 9, WHITE);
  return c;
};
export const brink = rail(basin(0)).toImage();
/** The rest of the ocean, going down like a bath. Then something in the dark at the bottom, and it is awake. */
const night = () => basin(4);
const rolling = night();
rolling.blend([null, BLACK, NAVY, MIDNIGHT], (x, y) => {
  const [u, v] = [(x - 80) / 96, (y - 112) / 40];
  const d = u * u + v * v;
  return d > 1 || y < HORIZON + 20 ? null : 0.3 + 0.5 * (1 - d) + 0.15 * Math.sin(v * 22 + u * 3);
});
export const draining = [
  basin(1), basin(2), basin(3), night(), rolling,
  eye(night(), 0.02, [0, 0], 4), eye(night(), 0.3, [-6, 2], 4), eye(night(), 0.72, [-6, 0], 5), eye(night(), 1, [0, 6], 2.5),
].map((c) => rail(c).toImage());

// ---- High tide: under it ----

const sunk = new Canvas(160, 136, NAVY);
sunk.ramp(0, 0, 160, 136, [TEAL, BLUE, NAVY, MIDNIGHT, BLACK, BLACK]);
for (let i = 0; i < 40; i++) sunk.rect((i * 53) % 160, (i * 7) % 30, 6 - (i % 4), 1, i % 2 ? CYAN : TEAL);
for (const [x, y] of [[20, 116], [60, 122], [110, 118], [142, 124]]) for (let k = 0; k < 20; k++) sunk.rect(x + Math.sin(k / 4 + x), y - k, 1, 1, BLACK);
export const under = sunk.toImage();
/** Three flashlights. `at` is where each one is, and which way it points. */
const beams = (...at: [x: number, y: number, dir: number][]) => {
  const c = sunk.cut(0, 0, 160, 136);
  for (const [x, y, dir] of at) {
    c.blend([null, TEAL, PALE], (px, py) => {
      const [u, v] = [px - x, (py - y) / 2];
      const [along, across] = [u * Math.cos(dir) + v * Math.sin(dir), Math.abs(v * Math.cos(dir) - u * Math.sin(dir))];
      return along > 0 && along < 34 && across < 1 + along * 0.28 ? 0.8 - along / 44 : null;
    });
    c.oval(x, y, 1.5, 2, BLACK).oval(x, y, 1, 1, WHITE);
  }
  return c.toImage();
};
export const lights = [
  beams([54, 26, 0.9], [82, 18, 1.9], [108, 30, 1.4]),
  beams([50, 62, 0.3], [84, 54, 2.6], [112, 68, 1.2]),
  beams([46, 104, -0.5], [82, 98, 0.1], [116, 106, 3.3]),
  beams([46, 102, 0.1], [84, 98, -0.6], [114, 104, 3.9]),
];

// ---- The town sign, with the water where it should be ----

const sign = new Canvas(160, 136, TEAL);
sign.ramp(0, 0, 160, 136, [CYAN, TEAL, BLUE, NAVY]).ramp(0, 112, 160, 24, [PINE, INK]).grain(0, 112, 160, 24, 4);
for (let i = 0; i < 26; i++) sign.rect((i * 37) % 160, 3 + ((i * 11) % 90), 4, 1, i % 2 ? CYAN : TEAL);
for (const x of [36, 104]) sign.rect(x, 80, 4, 40, BLACK).rect(x + 1, 80, 1.5, 39, WOOD);
board(sign, 26, 14, 92, 72, PALE).rect(30, 19, 84, 62, CREAM).text(52, 23, 'SLACK', NAVY, 2, 2).text(48, 38, 'HARBOR', NAVY, 2, 2).rect(34, 54, 76, 1, TEAL).text(38, 60, 'POP', MAROON, 2, 2).text(68, 60, '212', MAROON, 2, 2);
for (const [x, h] of [[10, 34], [132, 28], [150, 44]]) for (let k = 0; k < h; k++) sign.rect(x + Math.round(3 * Math.sin(k / 6 + x)) / 2, 118 - k, 1.5, 1, k % 5 ? MOSS : PINE);
export const signBelow = sign.toImage();
const more = sign.cut(64, 56, 32, 24);
more.rect(2, 2, 27, 18, CREAM).text(4, 4, '215', RED, 2, 2).rect(23, 16, 0.5, 4, RED).rect(10, 16, 0.5, 6, RED);
export const repainted = more.toImage();

// ---- In the snow globe, looking out ----

const globe = new Canvas(160, 136, NAVY);
globe.ramp(0, 0, 160, 100, [MIDNIGHT, NAVY, TEAL]).ramp(0, 100, 160, 36, [WHITE, SILVER, PALE]);
for (const [x, w, h, col] of [[12, 22, 34, RED], [128, 22, 38, BLUE], [102, 18, 30, YELLOW]]) {
  globe.rect(x, 104 - h, w, h, BLACK).rect(x + 1, 105 - h, w - 2, h - 2, col).bevel(x + 1, 105 - h, w - 2, h - 2).rect(x + w / 2 - 2, 90, 5, 14, BLACK).rect(x + 4, 108 - h, 4, 8, BLACK).rect(x + 4.5, 109 - h, 3, 6, YELLOW);
  for (let k = 0; k < 10; k++) globe.rect(x + w / 2 - k * (w / 18) - 1, 94 - h + k, k * (w / 9) + 2, 1, WHITE);
}
const snow = (c: Canvas, seed: number) => { for (let i = 0; i < 70; i++) c.rect(((i * 47 + seed * 13) % 320) / 2, (i * 29 + seed * 17) % 112, i % 3 ? 1 : 0.5, i % 3 ? 2 : 1, WHITE); return c; };
const glass = (c: Canvas) => { for (let y = 0; y < 136; y++) { const w = Math.round(26 * ((y - 60) / 76) ** 2); c.rect(0, y, w, 1, y % 9 ? CYAN : WHITE).rect(160 - w, y, w, 1, TEAL).rect(w, y, 0.5, 1, WHITE); } return c; };
export const inGlobe = glass(snow(globe.cut(0, 0, 160, 136), 0)).toImage();
/** Whoever picked it up. */
const giant = globe.cut(0, 0, 160, 136);
giant.oval(80, 34, 60, 76, BLACK).oval(80, 34, 59, 74, TAN).shade(118, 0, 24, 100, -1);
for (const x of [54, 106]) giant.oval(x, 32, 17, 20, BLACK).oval(x, 32, 16, 18, WHITE).oval(x, 38, 8, 13, TEAL).oval(x, 39, 4, 8, BLACK).rect(x - 5, 30, 3, 5, WHITE);
giant.rect(74, 58, 14, 14, BRICK).shade(74, 58, 4, 14, 1);
const houses = globe.cut(0, 0, 160, 136).toImage().map((r, y) => [...r].map((p, i) => (y >= 100 || (y > 58 && (i < 72 || i > 200) && !'gip'.includes(p)) ? p : '.')).join(''));
giant.stamp(houses, 0, 0);
export const lookedAt = glass(snow(giant, 5)).toImage();

// ---- Above the clouds, on a line ----

const aloft = new Canvas(160, 136, BLACK);
aloft.ramp(0, 0, 160, 136, [TEAL, BLUE, MIDNIGHT, NAVY, MIDNIGHT, DUSK]);
for (let i = 0; i < 50; i++) aloft.speck((i * 41) % 160, 44 + ((i * 17) % 60), i % 3 ? MID : WHITE);
for (let i = 0; i < 26; i++) aloft.oval((i * 31) % 160, 122 + ((i * 5) % 12), 10, 7, i % 2 ? SILVER : LIGHT);
// A surface, up there, and the bottom of a very large rowboat.
for (let x = 0; x < 160; x += 0.5) aloft.rect(x, 18 + Math.round(2 * Math.sin(x / 5)), 0.5, 1, PALE);
aloft.oval(82, 16, 44, 14, BLACK).oval(82, 15, 43, 13, WOOD);
for (let k = -10; k <= 10; k += 5) aloft.rect(42, 15 + k, 80, 1, UMBER);
aloft.rect(42, 14, 80, 3, UMBER).line(126, 4, 142, 30, AMBER, 2).rect(80, 30, 0.5, 42, SILVER);
export const caught = aloft.toImage();

// ---- On Miss Inkwell's shelf ----

const pantry = new Canvas(160, 136, INK);
pantry.ramp(0, 0, 160, 136, [DUSK, PURPLE, MIDNIGHT]).rect(0, 118, 160, 6, BLACK).rect(0, 119, 160, 3, WOOD).rect(0, 124, 160, 12, UMBER);
for (const [x, label] of [[32, 'KID'], [80, 'KID'], [128, 'KID']] as const) {
  pantry.rect(x - 17, 26, 34, 92, BLACK).ramp(x - 16, 27, 32, 90, [CYAN, TEAL, TEAL]).rect(x - 15, 30, 2, 84, WHITE).rect(x - 14, 14, 28, 13, BLACK).rect(x - 13, 15, 26, 11, RED).bevel(x - 13, 15, 26, 11);
  board(pantry, x - 10, 99, 20, 14).text(x - 6, 103, label, BLACK);
}
export const jars = pantry.toImage();

// ---- Inside the shell ----

const whorl = new Canvas(160, 136, PINK);
whorl.blend([BLACK, MAROON, BRICK, PINK, TAN, CREAM], (x, y) => {
  const [u, v] = [x - 80, (y - 62) / 2];
  const r = Math.hypot(u, v);
  return Math.min(1, (((Math.log(r + 1) * 1.7 + Math.atan2(v, u) / (Math.PI * 2) + 9) % 1) * 0.75 + r / 260) * Math.min(1, r / 22));
});
whorl.oval(80, 62, 4, 8, BLACK).ramp(0, 118, 160, 18, [TEAL, BLUE]).rect(0, 117, 160, 1, WHITE);
for (let x = 0; x < 160; x += 9) whorl.rect(x, 121 + (x % 5), 4, 1, CYAN);
export const shellIn = whorl.toImage();

// ---- The street under the water ----

const low = new Canvas(160, 136, NAVY);
low.ramp(0, 0, 160, 106, [BLACK, MIDNIGHT, BLUE, TEAL]).ramp(0, 106, 160, 30, [DARK, INK]).grain(0, 106, 160, 30, 4);
for (let i = 0; i < 6; i++) {
  const [x, h] = [i * 28 - 4, 56 + ((i * 19) % 24)];
  low.rect(x, 106 - h, 25, h, BLACK).ramp(x + 1, 107 - h, 23, h - 1, [[TEAL, PINE], [DUSK, MIDNIGHT], [BLUE, NAVY]][i % 3]);
  for (let k = 0; k < 12; k++) low.rect(x + 12 - k, 95 - h + k, k * 2 + 1, 1, BLACK);
  for (const [dx, dy] of [[4, 8], [15, 8], [4, 26], [15, 26]]) low.rect(x + dx, 106 - h + dy, 6, 10, BLACK).rect(x + dx + 0.5, 107 - h + dy, 5, 8, (i + dx) % 5 ? AMBER : YELLOW);
  low.rect(x + 9, 84, 8, 22, BLACK).rect(x + 9.5, 85, 7, 21, UMBER);
}
for (const x of [20, 76, 132]) low.rect(x, 62, 1.5, 48, BLACK).oval(x + 0.5, 58, 3, 6, BLACK).oval(x + 0.5, 58, 2.5, 5, CREAM).pool(x, 60, 20, 34, 1);
for (let i = 0; i < 14; i++) low.oval((i * 43) % 160, (i * 23) % 100, 0.5, 1, CYAN);
export const oldStreet = low.toImage();
const taken = low.cut(120, 80, 24, 24);
board(taken, 4, 4, 17, 14).text(7, 8, 'LET', RED);
export const letSign = taken.toImage();

// ---- In line, on deck ----

const deck = haze(new Canvas(160, 136, BLACK), 70);
deck.ramp(0, 70, 160, 40, [TEAL, PINE, INK]).rect(0, 88, 160, 3, BLACK).rect(0, 88, 160, 2, SILVER);
for (let x = 2; x < 160; x += 13) deck.rect(x, 90, 1.5, 18, BLACK).rect(x, 90, 0.5, 18, SILVER);
planks(deck, 106, [UMBER, WOOD, BLACK]);
/** They have been facing the same way for a very long time. */
for (const [i, who] of passengers.entries()) deck.stamp(who, 2 + i * 17, 118 - who.length);
deck.rect(148, 60, 12, 50, BLACK).rect(149, 61, 11, 48, CREAM);
export const queue = deck.toImage();

// ---- The last ferry ----

const leaving = haze(new Canvas(160, 136, BLACK), 64);
moon(leaving, 28, 24, 11);
leaving.ramp(0, 64, 160, 52, [PINE, TEAL, INK]).grain(0, 64, 160, 52, 5);
for (let i = 0; i < 30; i++) leaving.rect((i * 71) % 160, 68 + ((i * 13) % 44), 4 + (i % 5), 1, i % 2 ? TEAL : MID);
export const gone = rail(leaving.cut(0, 0, 160, 136)).toImage();
/** Going, on dry mud, without a sound: close enough to see who is at the rail, and then small. */
const near = leaving.cut(0, 0, 160, 136);
near.rect(108, 6, 52, 66, BLACK).rect(109, 7, 51, 64, CREAM).rect(114, 0, 20, 7, BLACK).rect(114.5, 0, 19, 6, RED);
for (const x of [115, 129, 143]) near.rect(x, 20, 9, 14, BLACK).ramp(x + 0.5, 21, 8, 12, [YELLOW, AMBER]);
for (let x = 24; x < 108; x += 12) near.rect(x, 50, 1.5, 22, BLACK).rect(x, 50, 0.5, 22, SILVER);
near.rect(18, 48, 90, 3, BLACK).rect(18, 49, 90, 1, SILVER);
for (let y = 72; y < 112; y++) near.rect(12 + (y - 72) * 0.5, y, 160, 1, y < 74 || y === 111 ? BLACK : y < 84 ? WHITE : y < 88 ? RED : NAVY);
near.text(30, 76, 'PERSEVERANCE', NAVY).pool(100, 112, 90, 6, -1);
const sails = (x: number, y: number, s: number): Canvas => {
  const c = leaving.cut(0, 0, 160, 136);
  const n = (v: number) => Math.round(v * s);
  c.pool(x, y + n(12), n(40), 5, -1);
  for (let j = 0; j < n(14); j++) c.rect(x - n(34) + j * 0.6, y + j, n(68) - j * 1.2, 1, j < 1 ? BLACK : j < n(5) ? WHITE : j < n(7) ? RED : NAVY);
  c.rect(x - n(22), y - n(16), n(42), n(16), BLACK).rect(x - n(22) + 0.5, y - n(16) + 1, n(42) - 1, n(16) - 1, CREAM).rect(x - n(4), y - n(30), n(7), n(14), BLACK).rect(x - n(4) + 0.5, y - n(30) + 1, n(7) - 1, n(14) - 1, RED);
  for (let i = 0; i < 6; i++) c.rect(x + n(-19 + i * 6.4), y - n(12), Math.max(0.5, n(3)), Math.max(1, n(6)), YELLOW);
  return c;
};
export const lastFerry = [near, sails(104, 72, 0.6), sails(124, 67, 0.25)].map((c) => rail(c).toImage());
