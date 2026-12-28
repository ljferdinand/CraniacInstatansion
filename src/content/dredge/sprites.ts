/** Who lives in the house on Dredge Hill, and whatever it is that gives them orders. */
import type { FrameSet, Image } from '../../format/types.ts';
import { Canvas } from '../canvas.ts';
import { body, finish, rows, sitter, type Materials } from '../figure.ts';
import {
  AMBER, BLACK, BRICK, BROWN, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, NAVY, ORANGE, PALE, PINE, PINK, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../palette.ts';

/** Heads, in the letters `finish` understands. Also: h hair, r a ribbon or a bow tie. */
const auntHead = `
....hhhh....
...hhhhhh...
....hhhh....
..hhhhhhhh..
.hhhhhhhhhh.
.hhssssshhh.
.hssssssssh.
.sskksskkss.
.ssewssewss.
.ssssssssss.
.sssssnssss.
..ssssnsss..
..ssssssss..
..sssmmsss..
..ssssssss..
...ssssss...
...wwrrww...`;
const uncleHead = `
............
...ssssss...
..ssssssss..
.ssssssssss.
.hssssssssh.
hhssssssssh.
.kkkkkkkkkk.
hkwwwkkwwwkh
.kwewkkwewk.
.skkksskkks.
.sssssnssss.
.shhhnnhhhs.
.hhhhhhhhhh.
.hhhmmmmhhh.
.hhhhhhhhhh.
..hhhhhhhh..
...hhhhhh...`;
const wickHead = `
..h..hh..h..
.hhh.hh.hhh.
hhhhhhhhhhhh
.hhhhhhhhhh.
hhhhhhhhhhhh
.hhsshhsshh.
.hssssssssh.
.ssssssssss.
.swwwsswwws.
.swewsswews.
.ssssssssss.
sssssnnsssss
.ssssssssss.
.ssmmmmmmss.
.ssssssssss.
..ssssssss..
....rrrr....`;
const portraitHead = `
...wwwwww...
..wwwwwwww..
.wwhhhhhhww.
.whhhhhhhhw.
.whhsssshhw.
.whsssssshw.
.wsssssssss.
..skksskks..
..sewssews..
..ssssssss..
..ssssnsss..
..ssssnsss..
..ssssssss..
..sssmmsss..
...ssssss...
..wwwwwwww..
.wwwwwwwwww.`;

/** A long dress with an apron over it. */
const dress = (): string[] => Array.from({ length: 35 }, (_, y) => {
  if (y > 32) return '...bbb.bbb..';
  if (y < 13) return y < 1 ? '..SSSSSSSS..' : y < 5 ? '.SSSwwwwSSS.' : '.SDwwwwwwDS.';
  if (y < 16) return '.sSwwwwwwSs.';
  if (y < 28) return y < 20 ? '..SwwwwwwS..' : '.SSwwwwwwSS.';
  return '.SSSSSSSSSS.';
});
/** Suspenders, with a bell on each. */
const jumper = (): string[] => body().map((r, y) => (y > 0 && y < 17 ? `${r.slice(0, 3)}${y === 9 ? 'y' : 'r'}${r.slice(4, 8)}${y === 9 ? 'y' : 'r'}${r.slice(9)}` : r));

const PALE_SKIN: Materials = { s: [10, 28, 28] };
export const aunt = sitter(rows(auntHead), dress(), { ...PALE_SKIN, h: [12, 15, 31], w: [15, 31, 1], r: 32, S: [16, 18, 4] });
export const wick = sitter(rows(wickHead), jumper(), { s: [20, 34, 34], h: [19, 2, 20], w: [31, 1, 1], r: 32, y: [8, 21, 22], S: [21, 7, 22], p: 25 });
/** Behind the desk, and has been for some time. */
export const uncle = sitter(rows(uncleHead), body().slice(0, 14).map((r) => r.replaceAll('D', 'S')), { ...PALE_SKIN, h: [12, 31, 1], w: [15, 31, 1], S: [23, 24, 5] });
export const portrait = sitter(rows(portraitHead), body().slice(0, 18).map((r, y) => (y > 15 ? '............' : y < 3 ? r.replace('SSSSSSSS', 'SwwwwwwS') : r).replaceAll('s', 'S')).slice(0, 16),
  { s: [20, 28, 22], h: [29, 8, 30], w: [15, 31, 1], S: [27, 11, 12] });

/** All there is to see of the Lodger. */
const eyes = (blink: boolean): Image => finish(blink ? ['............', '............', '.kkkkkkkkkk.', '.kkkkkkkkkk.', '............', '............'] : ['............', '.kkkkkkkkkk.', '.kwwwkkwwwk.', '.kwwekkwwek.', '.kkkkkkkkkk.', '............'], {});
export const lodger: { S: FrameSet } = { S: { stand: eyes(false), walk: [eyes(false)], talk: eyes(true) } };

// ---- Cut out of a picture ----

/** Shows the background through this color, which nothing here is painted in. */
const CLEAR = 13;
const cutOut = (w: number, h: number, draw: (c: Canvas, talking: boolean) => void): { S: FrameSet } => {
  const picture = (talking: boolean): Image => {
    const c = new Canvas(w, h, CLEAR);
    draw(c, talking);
    return c.toImage().map((r) => r.replaceAll('d', '.'));
  };
  const still = picture(false);
  return { S: { stand: still, walk: [still], talk: picture(true) } };
};

/** Up to the waist in the sandbox, if a worm has one. All rings, and sunglasses, which are for not being recognized. */
export const sly = cutOut(18, 44, (c, talking) => {
  // Leaning, so that nobody can say it was standing there.
  const at = (y: number) => 8.5 + Math.round(5 * Math.sin((y - 4) / 12)) / 2;
  // Each ring bulges a little.
  const wide = (y: number) => (y < 5 ? [2, 3.5, 4.5, 5.5, 6][y] : 6 + (y % 6 > 0 && y % 6 < 5 ? 0.5 : 0));
  for (let y = 0; y < 44; y++) {
    const [x, w] = [at(y), wide(y)];
    c.rect(x - w, y, w * 2, 1, BLACK);
    if (!y) continue;
    c.rect(x - w + 0.5, y, w * 2 - 1, 1, y % 6 === 5 ? AMBER : YELLOW);
    if (y % 6 === 5) c.rect(x + w - 3, y, 2.5, 1, WOOD);
    else c.rect(x + w - 2.5, y, 2, 1, AMBER).rect(x - w + 1.5, y, 1, 1, y % 6 === 2 ? WHITE : CREAM);
  }
  const g = at(9);
  c.rect(g - 6.5, 8, 13, 1, BLACK);
  for (const x of [g - 5, g + 0.5]) c.rect(x, 8, 4.5, 5, BLACK).rect(x + 0.5, 9, 3.5, 3, NAVY).rect(x + 0.5, 9, 1, 1, CYAN).speck(x + 2, 10, CYAN);
  const m = at(20);
  if (talking) {
    c.oval(m - 0.5, 20, 3.5, 5, WOOD).oval(m - 0.5, 20, 3, 4, BLACK);
    // Teeth all the way around, pointing in.
    for (const [dx, dy] of [[-0.5, -4], [-0.5, 3], [-3, -1], [2, -1], [-2.5, -3], [1.5, -3], [-2.5, 2], [1.5, 2]]) c.rect(m + dx, 20 + dy, 0.5, 2, WHITE);
  } else c.rect(m - 2.5, 20, 5, 1, BLACK).rect(m + 2.5, 19, 1, 1, BLACK).rect(m - 1.5, 21, 0.5, 1, WHITE).rect(m + 1, 21, 0.5, 1, WHITE);
  // Sand, where it comes up.
  c.rect(at(43) - 7, 42, 14, 2, CREAM).rect(at(43) - 5, 41, 2, 1, CREAM).rect(at(43) + 1, 41, 4, 1, TAN).rect(at(43) - 7, 43, 14, 1, TAN);
});

// ---- In the cellar ----

/** On a silver platter, on a barrel. Two slices of pineapple, and a cherry in each. */
export const ham = cutOut(20, 56, (c, talking) => {
  c.rect(3, 34, 14, 22, BLACK).ramp(3.5, 35, 13, 20, [WOOD, BROWN, UMBER]).rect(3, 39, 14, 2, MID).rect(3, 50, 14, 2, MID).rect(3, 39, 14, 1, LIGHT).rect(3, 50, 14, 1, LIGHT);
  for (const x of [6, 9.5, 13]) c.rect(x, 35, 0.5, 20, BLACK);
  c.oval(9.5, 32, 9, 3, BLACK).oval(9.5, 32, 8, 2, SILVER).oval(9.5, 31, 8, 1, WHITE);
  c.oval(9.5, 17, 8, 15, BLACK).oval(9.5, 17, 7.5, 14, BRICK).oval(8.5, 15, 6, 11, PINK).oval(7.5, 11, 3.5, 5, TAN).rect(9, 0, 2, 5, CREAM).rect(8, 0, 4, 2, WHITE).rect(8, 2, 4, 1, SILVER);
  for (const [x, y] of [[3, 20], [6, 27], [12, 28], [15, 22], [9.5, 8], [15, 11], [4, 10]]) c.rect(x, y, 1, 2, MAROON);
  for (const x of [6, 12.5]) c.oval(x, 16, 2.5, 5, BLACK).oval(x, 16, 2, 4, YELLOW).oval(x, 16, 1, 2, AMBER).oval(x + 0.5, 16, 0.5, 1, RED).speck(x + 0.5, 15, WHITE);
  if (talking) c.rect(6, 23, 7, 4, BLACK).rect(7, 24, 5, 2, MAROON);
  else c.rect(6, 24, 7, 1, MAROON).rect(6, 23, 1, 1, MAROON);
});

/** It takes no money for its opinions. */
export const machine = cutOut(20, 64, (c, talking) => {
  c.rect(0.5, 0, 19, 64, BLACK).ramp(1, 1, 18, 60, [RED, RED, MAROON]).bevel(1, 1, 18, 60).rect(2, 3, 16, 8, BLACK).rect(2.5, 4, 15, 6, talking ? WHITE : CREAM).text(3, 5, talking ? 'WANT' : 'BUY', RED);
  c.rect(2, 13, 12, 32, BLACK).ramp(2.5, 14, 11, 30, talking ? [WHITE, PALE] : [PALE, TEAL]);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) c.rect(3.5 + i * 3.4, 16 + r * 7, 2.5, 5, BLACK).rect(4 + i * 3.4, 17 + r * 7, 1.5, 3, [GREEN, AMBER, RED, CYAN, ORANGE][(r * 2 + i * 3) % 5]);
  for (let y = 21; y < 45; y += 7) c.rect(2.5, y, 11, 1, MID);
  c.rect(15, 14, 3, 8, BLACK).rect(16, 15, 1, 6, SILVER).rect(15, 25, 3, 14, INK);
  for (let y = 26; y < 38; y += 3) c.rect(15.5, y, 2, 2, AMBER);
  // Two lamps and a slot. It isn't a face.
  c.oval(5.5, 27, 1.5, 3, BLACK).oval(10.5, 27, 1.5, 3, BLACK).oval(5.5, 27, 1, 2, YELLOW).oval(10.5, 27, 1, 2, YELLOW);
  c.rect(3, 48, 14, 9, BLACK).rect(4, talking ? 50 : 49, 12, talking ? 6 : 3, talking ? MAROON : MID).rect(2, 61, 3, 3, INK).rect(15, 61, 3, 3, INK);
});

/** It has been winning since 1957. */
export const chess = cutOut(20, 56, (c, talking) => {
  c.rect(2, 0, 16, 24, BLACK).ramp(2.5, 1, 15, 22, [CREAM, TAN, WOOD]).bevel(2.5, 1, 15, 22).rect(4, 3, 12, 16, BLACK).ramp(4.5, 4, 11, 14, [PINE, BLACK, PINE]);
  if (talking) for (let x = 5; x < 15; x += 1) c.rect(x, 11 - Math.round(4 * Math.abs(Math.sin(x * 1.9))), 0.5, 1 + 2 * Math.round(4 * Math.abs(Math.sin(x * 1.9))), 7);
  else c.rect(6, 7, 2, 4, 7).rect(12, 7, 2, 4, 7).rect(7, 14, 6, 1, 7);
  c.rect(5, 20, 1, 1, RED).rect(7, 20, 1, 1, talking ? YELLOW : MAROON).rect(12, 20, 4, 1, DARK);
  c.rect(0, 28, 20, 3, BLACK).rect(0.5, 28, 19, 2, WOOD);
  for (let i = 0; i < 8; i++) c.rect(2 + i * 2, 28, 2, 2, i % 2 ? CREAM : BRICK);
  for (const [x, col] of [[1, WHITE], [4.5, WHITE], [16, INK], [18, INK]]) c.rect(x, 23, 1, 5, col).rect(x - 0.5, 27, 2, 1, col);
  c.rect(2, 31, 16, 22, BLACK).ramp(2.5, 32, 15, 20, [MID, DARK]).bevel(2.5, 32, 15, 20);
  for (const x of [6, 13]) c.oval(x, 40, 2, 5, BLACK).oval(x, 40, 1.5, 4, LIGHT).oval(x, 40, 0, 1, BLACK).rect(x + (talking ? 1 : -1), 38, 0.5, 2, BLACK);
  for (let y = 47; y < 51; y += 2) c.rect(5, y, 10, 1, BLACK);
  c.rect(3, 53, 2, 3, INK).rect(15, 53, 2, 3, INK);
});
