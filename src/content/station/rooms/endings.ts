/** Places that nobody comes back from. Most of what happens there is out of sight. */
import type { Image } from '../../../format/types.ts';
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, CYAN, DUSK, INK, MAROON, MID, MIDNIGHT, MOSS, NAVY, ORANGE, PALE, PINE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { base, bulb, hut, ice, night, snow, thePole } from './base.ts';

const copy = (c: Canvas) => c.cut(0, 0, c.w, c.h);
/** One picture for each state of whatever fills the screen. */
export const pictures = (...images: Image[]): Image[] => images;
export const dark = new Canvas(160, 136, BLACK).toImage();

// ---- Breakfast ----

const room = hut(160, [MOSS, TEAL, MOSS], [BROWN, WOOD, BROWN], [TAN, BRICK]);
room.rect(56, 10, 48, 34, BLACK).rect(56.5, 11, 47, 32, WOOD).rect(59, 14, 42, 26, BLACK).ramp(59.5, 15, 41, 24, [SILVER, WHITE, PALE]).rect(79.5, 14, 1, 26, WOOD);
bulb(room, 36); bulb(room, 124);
/** The table, from the side where nobody sits: `plates` places laid on it. */
const laid = (plates: number): Image => {
  const c = copy(room);
  c.rect(2, 112, 156, 24, BLACK).ramp(3, 113, 154, 22, [TAN, WOOD, UMBER]).rect(3, 113, 154, 1, CREAM);
  for (let i = 0; i < plates; i++) {
    const x = plates > 1 ? 11 + i * 12.5 : 79.5;
    c.oval(x, 121, 4, 4, BLACK).oval(x, 120, 3.5, 3, WHITE).oval(x, 120, 2, 2, SILVER).rect(x - 5.5, 117, 0.5, 8, SILVER).rect(x + 4, 114, 2.5, 6, BLACK).rect(x + 4.5, 115, 1.5, 4, RED);
  }
  return c.toImage();
};
export const breakfast = laid(12);
export const onePlate = laid(1);

// ---- The good set ----

const cold = new Canvas(160, 136, BLACK);
ice(cold, 0, 0, 160, 104).ramp(0, 104, 160, 32, [BLUE, PALE, WHITE]).rect(0, 103, 160, 2, BLACK).rect(0, 12, 160, 3, BLACK).rect(0, 13, 160, 1, SILVER);
for (let x = 0; x < 160; x += 7) cold.rect(x, 15, 1.5, 4 + ((x * 3) % 9), WHITE);
/** Hooks, all the way along. Six of them are taken, and those have labels. */
const hook = (c: Canvas, x: number) => c.rect(x, 15, 0.5, 14, SILVER).rect(x, 28, 2, 1, SILVER).rect(x + 1.5, 26, 0.5, 2, SILVER);
for (const x of [20, 44, 68, 92, 116, 140]) cold.rect(x - 7, 18, 14, 8, BLACK).rect(x - 6.5, 19, 13, 6, CREAM).rect(x - 5, 21, 9, 1, NAVY).rect(x - 5, 23, 6, 1, MID).rect(x, 26, 0.5, 26, SILVER);
for (const x of [4, 150, 155]) hook(cold, x);
export const inFreezer = cold.toImage();
// Their breath isn't on it. Nobody's is.
const rime = copy(cold);
for (let i = 0; i < 90; i++) { const [x, y] = [(i * 47) % 160, i % 3 ? 104 + ((i * 13) % 30) : (i * 11) % 104]; rime.rect(x - 1, y, 2.5, 1, WHITE).speck(x, y - 1, WHITE).speck(x, y + 1, PALE); }
export const frosted = rime.toImage();

// ---- From the air ----

/** All the bases there are, further and further off. */
const above = (n: number): Image => {
  const c = night(new Canvas(160, 136, BLACK), 40);
  c.ramp(0, 40, 160, 96, [NAVY, MIDNIGHT, BLUE, DUSK, BLUE]).grain(0, 40, 160, 96, 13).grain(0, 40, 160, 96, 29, 1);
  const row = (y: number, s: number, gap: number, shift: number) => {
    for (let x = shift; x < 166; x += gap) { c.pool(x, y, 30 * s, 26 * s, 1).pool(x, y, 22 * s, 16 * s, 1); base(c, x, y, s); thePole(c, x + 34 * s, y - Math.round(20 * s), y, Math.max(1, 3 * s)); }
  };
  if (n > 1) for (const [y, s, gap, shift] of [[46, 0.08, 9, 3], [51, 0.13, 14, 8], [58, 0.2, 24, 2], [68, 0.3, 36, 20]]) row(y, s, gap, shift);
  if (n > 0) row(88, 0.5, n > 1 ? 62 : 200, 34);
  row(120, n ? 0.8 : 1.2, 300, n ? 104 : 78);
  // The edge of a window.
  return c.rect(0, 0, 160, 3, BLACK).rect(0, 132, 160, 4, BLACK).rect(0, 0, 4, 136, BLACK).rect(156, 0, 4, 136, BLACK).rect(4, 3, 0.5, 129, MID).rect(155.5, 3, 0.5, 129, MID).toImage();
};
export const fromTheAir = above(0);
export const moreBases = [above(1), above(2)];

// ---- A very warm puddle ----

const sinking = (down: number): Image => {
  const c = night(new Canvas(160, 136, BLACK), 72);
  snow(c, 72).pool(80, 96, 70, 30, 1);
  c.oval(80, 106, 60, 20, BLUE).oval(80, 107, 58, 18, CYAN).oval(80, 109, 54, 15, TEAL);
  const top = c.cut(0, 0, 160, 136);
  if (down < 3) base(top, 72, 112 + down * 24, 2);
  // Nothing of it shows below the water.
  for (let y = 0; y < 136; y++) if (y < 108) c.stamp(top.cut(0, y, 160, 1).toImage(), 0, y);
  for (let i = 0; i < 18; i++) c.rect((i * 47) % 104 + 28, 109 + ((i * 7) % 13), 4 + (i % 5), 1, i % 2 ? WHITE : PALE);
  for (const [x, h] of [[50, 30], [76, 44], [104, 34]]) for (let k = 0; k < h; k += 5) c.pool(x + 3 * Math.sin(k / 5), 98 - k, 3 + k / 9, 5, 1);
  if (down > 1) c.rect(78, 92, 1, 16, UMBER).oval(78, 90, 9, 3, RED).rect(74, 88, 3, 4, YELLOW).rect(81, 88, 3, 4, YELLOW);
  return c.toImage();
};
export const puddle = sinking(0);
export const melting = [sinking(1), sinking(2), sinking(3)];

// ---- The world, going down ----

const space = (r: number, x = 80, y = 66, squash = 0): Image => {
  const c = new Canvas(160, 136, BLACK);
  for (let i = 0; i < 90; i++) c.speck((i * 53) % 160, (i * 37) % 136, i % 4 ? MID : WHITE);
  c.oval(134, 28, 5, 10, CREAM).oval(132, 25, 1, 2, SILVER).oval(136, 31, 1, 3, SILVER);
  if (!r) return c.rect(79, 66, 2, 1, BLUE).speck(81, 67, WHITE).toImage();
  c.oval(x, y, r, Math.round(r * 2) - squash, BLUE).oval(x - r * 0.15, y - Math.round(r * 0.2), r * 0.85, Math.round(r * 1.7) - squash, TEAL).oval(x - r * 0.2, y - Math.round(r * 0.3), r * 0.7, Math.round(r * 1.4) - squash, CYAN);
  for (const [dx, dy, w, h] of [[-0.4, -0.8, 0.3, 0.4], [-0.25, 0.2, 0.2, 0.5], [0.3, -0.5, 0.35, 0.5], [0.35, 0.4, 0.2, 0.3]]) c.oval(x + dx * r, y + Math.round(dy * r), w * r, Math.max(1, Math.round(h * r)), PINE).oval(x + dx * r - 1, y + Math.round(dy * r) - 1, w * r * 0.6, Math.max(1, Math.round(h * r * 0.6)), MOSS);
  // The bottom of it, where the air comes out.
  c.oval(x, y + Math.round(r * 1.8) - squash, r * 0.45, Math.max(1, Math.round(r * 0.2)), WHITE);
  for (let i = 0; i < 14; i++) c.oval(x + Math.sin(i * 2) * (1 + i * 0.6), y + Math.round(r * 2) - squash + i * 3, 0.5 + i * 0.12, 1 + (i >> 2), i % 2 ? WHITE : PALE);
  return c.toImage();
};
export const farOff = space(26);
export const worlds = [space(24, 80, 62, 6), space(13, 112, 40, 3), space(6, 44, 88, 2), space(0)];

// ---- Twelve down ----

const NAMES: [string, number, number][] = [['COOKIE', 3, 1], ['BLY', 0, 3], ['VESPER', 5, 3], ['SPARKS', 0, 5], ['GASKET', 3, 6], ['AUGER', 1, 8]];
const puzzle = (words: number, out: boolean): Image => {
  const c = new Canvas(160, 136, UMBER);
  c.grain(0, 0, 160, 136, 5).rect(20, 4, 122, 128, BLACK).rect(21, 5, 120, 126, CREAM).grain(21, 5, 120, 126, 31);
  c.text(26, 9, 'TODAY', BLACK, 2, 2);
  const cell = (col: number, r: number, letter: string, filled: boolean, off: boolean) => {
    const [x, y] = [26 + col * 8, 20 + r * 12];
    c.rect(x, y, 8.5, 13, BLACK).rect(x + 0.5, y + 1, 7.5, 11, off ? INK : WHITE);
    if (filled) c.text(x + 2.5, y + 4, letter, off ? MID : NAVY);
  };
  NAMES.forEach(([word, col, r], i) => [...word].forEach((l, k) => cell(col + k, r, l, i < words, out || i < words - 2)));
  // Three short ones, in the corner.
  for (const [i, [col, r]] of ([[10, 6], [10, 7], [10, 8]] as const).entries()) for (let k = 0; k < 3; k++) cell(col + k, r, '?', false, out && i < 3);
  // The pencil. It isn't anybody's hand that's doing it.
  if (!out) { const [x, y] = [66 + words * 9, 34 + words * 12]; c.line(x, y, x + 14, y - 26, BLACK, 3).line(x + 1, y - 2, x + 14, y - 25, YELLOW, 1.5).rect(x, y, 1, 2, BLACK).rect(x + 13, y - 29, 3, 4, RED); }
  return c.toImage();
};
export const grid = puzzle(1, false);
export const filled = [puzzle(4, false), puzzle(6, false), puzzle(6, true)];

// ---- Past the red line ----

/** Cracks, each a wandering line from the base out to the edge of the map: where it starts, which way it leans, and when it turns up. */
const CRACKS = [[82, 92, -0.1, 1], [82, 92, 1.5, 2], [80, 90, -1.7, 2], [90, 104, 2.6, 2], [70, 106, -2.6, 3], [60, 76, -1.2, 3], [112, 80, 1.1, 3], [40, 100, -2, 3], [128, 104, 2.4, 3], [100, 66, 0.4, 3], [52, 62, -0.6, 3]];
const HORIZON = 48;
/** `at` is how far it has got: 0 is a quiet night, 8 is broad daylight, from below. Everything is gold, and nothing is white. */
const theIce = (at: number): Image => {
  const c = new Canvas(160, 136, BLACK);
  if (at < 4) night(c, HORIZON);
  else c.ramp(0, 0, 160, HORIZON, [[BLACK, NAVY, DUSK, MAROON], [NAVY, DUSK, MAROON, BRICK], [DUSK, MAROON, BRICK, ORANGE], [MAROON, BRICK, ORANGE, AMBER], [BRICK, ORANGE, AMBER, CREAM]][at - 4]);
  if (at >= 4) {
    // Clouds, lit from the wrong side, with three shadows on them.
    for (let i = 0; i < 9; i++) c.oval((i * 41) % 160, 8 + ((i * 13) % 30), 15 + (i % 3) * 4, 4, at < 6 ? MAROON : BRICK).rect(((i * 41) % 160) - 12, 12 + ((i * 13) % 30), 24, 1, at < 6 ? ORANGE : AMBER);
    for (const x of [56, 80, 104]) c.oval(x, 14, 3.5, 6, INK).rect(x - 4, 20, 9, HORIZON - 20, INK).rect(x - 6.5, 22, 2.5, 18, INK).rect(x + 5, 22, 2.5, 18, INK);
  }
  c.ramp(0, HORIZON, 160, 136 - HORIZON, at < 5 ? [NAVY, MIDNIGHT, BLUE, DUSK, BLUE] : [INK, NAVY, DUSK, MIDNIGHT]).rect(0, HORIZON, 160, 1, at < 4 ? BLUE : ORANGE).grain(0, HORIZON, 160, 80, 17);
  if (at < 7) { base(c, 80, 94, 0.5); thePole(c, 104, 82, 94, 1.5); }
  // Every crack three times: the glow along it, then the gold, then the brightest part.
  for (const pass of [0, 1, 2]) {
    for (const [x0, y0, lean, when] of CRACKS) {
      if (at < when) continue;
      for (const dir of [-1, 1]) {
        let [x, veer] = [x0, 0];
        for (let y = y0; y > HORIZON && y < 124; y += dir) {
          const near = (y - HORIZON) / 80;
          // It changes its mind every few steps, the way ice does.
          if ((y + x0) % 5 === 0) veer = (((y * 37 + x0 * 13) % 11) - 5) * 0.55;
          x += (lean * 0.6 * -dir + veer) * (0.25 + near);
          const w = Math.max(0.5, near * (at - when + 1) * (at > 4 ? 1.5 : 0.9));
          if (pass === 0 && at >= 2) c.rect(x - w / 2 - 1 - near, y, w + 2 + near * 2, 1, at < 4 ? UMBER : BRICK);
          if (pass === 1) c.rect(x - w / 2, y, w, 1, at < 2 ? BLACK : at < 3 ? ORANGE : AMBER);
          if (pass === 2 && at >= 3 && w > 1.5) c.rect(x - w / 5, y, w / 2.5, 1, CREAM);
        }
      }
    }
  }
  if (at >= 5) {
    // It comes up through the middle, and takes its time.
    const [r, y] = [[24, 104], [36, 98], [50, 90], [64, 82]][at - 5];
    const top = c.cut(0, 0, 160, 136);
    top.oval(80, y, r + 3, r + 4, BRICK).oval(80, y, r, r, ORANGE);
    for (let k = 1; k < 8; k++) top.oval(80, y, r * (1 - k * 0.09), Math.round(r * (1 - k * 0.09)), k % 2 ? AMBER : ORANGE);
    top.oval(80, y, r * 0.66, Math.round(r * 0.66), AMBER).oval(80, y, r * 0.42, Math.round(r * 0.42), CREAM);
    c.stamp(top.toImage(), 0, 0);
    // What's left of the ice, in front of it.
    for (let i = 0; i < 16; i++) {
      const [x, fy, w] = [(i * 37 + 9) % 160, HORIZON + 10 + ((i * 23) % 60), 9 + (i % 4) * 5];
      const lift = Math.round((at - 4) * 1.5 * Math.sin(i * 2.1));
      for (let k = 0; k < 5; k++) c.rect(x - w / 2 + k, fy + lift + k, w - k * 1.5, 1, k ? INK : BRICK);
    }
  }
  // Where the three of them are standing.
  for (let x = 0; x < 160; x += 0.5) { const y = 121 + Math.round(2 * Math.sin(x / 13) + Math.sin(x / 4)); c.rect(x, y, 0.5, 136 - y, at < 5 ? BLUE : INK).rect(x, y, 0.5, 1, at < 3 ? PALE : AMBER); }
  return c.toImage();
};
export const allTheIce = theIce(0);
export const dawning = [1, 2, 3, 4, 5, 6, 7, 8].map(theIce);
