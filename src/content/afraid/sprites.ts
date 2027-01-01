/** Who works at Tender Machines, who stands outside it, and whatever is in the cradle upstairs. */
import type { FrameSet, Image } from '../../format/types.ts';
import { Canvas } from '../canvas.ts';
import { body, rows, sitter, type Materials } from '../figure.ts';
import {
  AMBER, BLACK, BLUE, CREAM, CYAN, DARK, INK, LIGHT, MID, NAVY, ORANGE, PALE, PINK, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../palette.ts';

/** Heads, in the letters `finish` understands. Also: h hair, c a hat, r something small and bright, g glasses. */
const vesperHead = `
....hhhh....
..hhhhhhhh..
.hhhhhhhhhh.
.hhhhsshhhh.
hhhssssssshh
hhssssssssh.
hhssssssssh.
hhssssssssh.
hhskksskkshh
hhsssssssssh
hhssssnssssh
hhssssnssssh
.hssssssssh.
.hssmmmmssh.
..ssssssss..
...ssssss...
....ssss....`;
const worrallHead = `
..h.hhhh.h..
.hhhhhhhhhh.
hhhhhhhhhhhh
hhhhhhhhhhhh
hhhsssssshhh
hhksssssskhh
hhsksssskshh
gggggssggggg
gwwegggewwgg
gwwwgssgwwwg
gggggssggggg
.hssssnsssh.
.hssssssssh.
..sssmmsss..
..ssssssss..
...ssssss...
...rrrrrr...`;
const anselHead = `
............
...hhhhhh...
..hhhhhhhh..
.hhhhhhhhhh.
.hhhssssshh.
.hsssssssss.
.hsssssssss.
.sskksskkss.
.ssewssewss.
.ssssssssss.
.sssssnssss.
.hssssnsssh.
.hhhsssshhh.
.hhmmmmmmhh.
.hhhhhhhhhh.
..hhhhhhhh..
...SSSSSS...`;
const juniperHead = `
.....rr.....
...cccccc...
..cccccccc..
.cccccccccc.
.rrrrrrrrrr.
.hhssssssh..
hhsssssssshh
hhskksskkshh
hhsewssewshh
hhsssssssshh
hhssssnssshh
hhssssnssshh
.hsssssssshh
.hsssmmssshh
..ssssssssh.
...ssssss...
..wwwwwwww..`;

/** Something long, plain and expensive, down to the floor. */
const robe = (): string[] => body().map((_, y) => (y < 1 ? '..SSSrrSSS..' : y < 4 ? '.SSSSrrSSSS.' : y < 6 ? 'SSSSSrrSSSSS' : y < 13 ? 'SSDSSSSSSDSS' : y < 16 ? 'ssDSSSSSSDss' : y < 32 ? (y % 9 < 5 ? '.SSSDSSSDSS.' : '.SSSDSSSSSS.') : y < 33 ? '.SSSSSSSSSS.' : '..bbb..bbb..'));
/** A big coat, buttoned up, indoors. */
const coat = (): string[] => body().map((r, y) => (y < 22 ? (y < 2 ? '..SrrrrrrS..' : y < 13 ? 'SSSSSkSSSSSS'.replace('k', y % 4 === 2 ? 'g' : 'D') : y < 16 ? 'ssSSSDSSSSss' : '.SSSSDSSSSS.') : r));
/** The company hoodie. It's oatmeal. They're all oatmeal. */
const hoodie = (): string[] => body().map((r, y) => (y < 1 ? '.SSSwSSwSSS.' : y < 6 ? `${r.slice(0, 4)}w${r.slice(5, 7)}w${r.slice(8)}` : y > 10 && y < 16 ? `${r.slice(0, 3)}DDDDDD${r.slice(9)}` : y === 7 ? `${r.slice(0, 7)}r${r.slice(8)}` : r));
const parka = (): string[] => body().map((r, y) => (y < 20 ? (y < 1 ? '.wwwwwwwwww.' : y < 13 ? (y % 5 === 4 ? 'DDDDDDDDDDDD' : 'SSSSSDSSSSSS') : y < 16 ? 'rrDSSDSSSDrr' : '.SSSSDSSSSS.') : r));

const [light, tan, deep]: Materials[] = [{ s: [10, 28, 28] }, { s: [20, 34, 34] }, { s: [19, 9, 29] }];
export const vesper = sitter(rows(vesperHead), robe(), { ...light, h: [15, 31, 1], r: AMBER, S: [28, 22, 1] });
export const worrall = sitter(rows(worrallHead), coat(), { ...deep, h: [27, 11, 12], g: [0, 21, 7], r: RED, S: [27, 24, 23], p: 27 });
export const ansel = sitter(rows(anselHead), hoodie(), { ...tan, h: [29, 19, 20], w: [15, 31, 1], r: CYAN, S: [28, 22, 1], p: 18 });
export const juniper = sitter(rows(juniperHead), parka(), { ...tan, h: [0, 27, 11], c: [23, 24, 5], r: ORANGE, w: [15, 31, 1], S: [18, 4, 14], p: 27 });

// ---- Cut out of a picture ----

/** Shows the background through this color, which nothing here is painted in. */
const CLEAR = 13;
const picture = (w: number, h: number, draw: (c: Canvas) => void): Image => {
  const c = new Canvas(w, h, CLEAR);
  draw(c);
  return c.toImage().map((r) => r.replaceAll('d', '.'));
};
const cutOut = (w: number, h: number, draw: (c: Canvas, talking: boolean) => void): { S: FrameSet } => {
  const still = picture(w, h, (c) => draw(c, false));
  return { S: { stand: still, walk: [still], talk: picture(w, h, (c) => draw(c, true)) } };
};

// ---- Pip ----

/**
 * A screen, four wheels, a basket, a scarf that somebody knitted, and one small arm. `turn` is how far around the wheels are, `up` is how high it rides on this step,
 * and the face is whatever Pip feels like, which is mostly this.
 */
const PIP: [number, number] = [14, 48];
const wheels = (c: Canvas, turn: number, at: number[]) => {
  for (const x of at) {
    c.oval(x, 44, 1.5, 3, BLACK).oval(x, 44, 1, 2, DARK);
    c.speck(x + [0, 0.5, 0, -0.5][turn % 4], 44 + [-1, 0, 1, 0][turn % 4], WHITE);
  }
};
const scarf = (c: Canvas, y: number, x: number, w: number, tail: number, swing: number) => {
  c.rect(x, y, w, 5, BLACK);
  for (let i = 0; i < w - 1; i++) c.rect(x + 0.5 + i, y + 1, 1, 3, i % 2 ? CREAM : ORANGE);
  c.rect(tail + swing * 0.5 - 0.5, y + 4, 3, 11, BLACK);
  for (let j = 0; j < 9; j++) c.rect(tail + swing * 0.5, y + 5 + j, 2, 1, (j >> 1) % 2 ? CREAM : ORANGE);
  c.speck(tail + swing * 0.5, y + 14, ORANGE).speck(tail + swing * 0.5 + 1, y + 14, CREAM);
};
const pipFront = (turn: number, up: number, talking: boolean, wave = false) => picture(...PIP, (c) => {
  wheels(c, turn, [3, 10]);
  // The basket.
  c.rect(1.5, 29 - up, 11, 13, BLACK).ramp(2, 30 - up, 10, 11, [CYAN, TEAL]).bevel(2, 30 - up, 10, 11);
  for (let y = 33; y < 40; y += 3) c.rect(3, y - up, 8, 1, NAVY);
  c.rect(5.5, 20 - up, 3, 10, BLACK).rect(6, 20 - up, 1, 10, SILVER).rect(7, 20 - up, 1, 10, MID);
  // One small arm, which is mostly for waving.
  if (wave) c.line(12, 31 - up, 13, 25 - up, BLACK, 1).rect(12.5, 22 - up, 1.5, 3, SILVER);
  else c.line(12, 30 - up, 13, 35 - up, BLACK, 1).rect(12.5, 35 - up, 1.5, 3, SILVER);
  // The screen.
  c.oval(6.5, 11 - up, 6.5, 10, BLACK).rect(0.5, 3 - up, 13, 16, BLACK).rect(1, 3 - up, 12, 16, WHITE).ramp(1, 4 - up, 12, 15, [WHITE, SILVER]).rect(1, 2 - up, 12, 1, BLACK).rect(1.5, 18 - up, 11, 1, LIGHT);
  c.rect(2, 5 - up, 10, 12, BLACK).ramp(2.5, 6 - up, 9, 10, [NAVY, BLUE]);
  if (talking) c.rect(4, 8 - up, 1, 2, CYAN).rect(9, 8 - up, 1, 2, CYAN).rect(5.5, 12 - up, 3, 3, CYAN).rect(6, 13 - up, 2, 1, NAVY);
  else c.rect(4, 8 - up, 1, 3, CYAN).rect(9, 8 - up, 1, 3, CYAN).rect(5.5, 13 - up, 3, 1, CYAN).speck(5, 12 - up, CYAN).speck(8.5, 12 - up, CYAN);
  c.speck(3, 7 - up, PALE);
  scarf(c, 19 - up, 3.5, 7, 4, turn % 2);
});
const pipSide = (turn: number, up: number, talking: boolean) => picture(...PIP, (c) => {
  wheels(c, turn, [3, 10]);
  c.rect(1.5, 29 - up, 11, 13, BLACK).ramp(2, 30 - up, 10, 11, [CYAN, TEAL]).bevel(2, 30 - up, 10, 11);
  for (let y = 33; y < 40; y += 3) c.rect(3, y - up, 8, 1, NAVY);
  c.rect(5.5, 20 - up, 3, 10, BLACK).rect(6, 20 - up, 1, 10, SILVER).rect(7, 20 - up, 1, 10, MID);
  c.line(8, 31 - up, 12, 34 - up, BLACK, 1).rect(12, 33 - up, 1.5, 3, SILVER);
  // Seen from one side there's more case than screen.
  c.rect(1.5, 3 - up, 11, 16, BLACK).rect(0.5, 5 - up, 2, 11, BLACK).rect(1, 6 - up, 1.5, 9, LIGHT).ramp(2, 4 - up, 6, 14, [WHITE, SILVER]).rect(8, 4 - up, 4.5, 14, SILVER).rect(8.5, 5 - up, 4, 12, BLACK).ramp(9, 6 - up, 3, 10, [NAVY, BLUE]);
  for (let y = 7; y < 15; y += 2) c.rect(3, y - up, 3, 1, LIGHT);
  c.rect(10.5, 8 - up, 1, talking ? 2 : 3, CYAN).rect(10, talking ? 12 : 13, 2, talking ? 3 - up : 1, CYAN);
  scarf(c, 19 - up, 3.5, 7, 2, turn % 2 ? -1 : 0);
});
const pipBack = (turn: number, up: number) => picture(...PIP, (c) => {
  wheels(c, turn, [3, 10]);
  c.rect(1.5, 29 - up, 11, 13, BLACK).ramp(2, 30 - up, 10, 11, [CYAN, TEAL]).bevel(2, 30 - up, 10, 11);
  for (let y = 33; y < 40; y += 3) c.rect(3, y - up, 8, 1, NAVY);
  c.rect(5.5, 20 - up, 3, 10, BLACK).rect(6, 20 - up, 1, 10, SILVER).rect(7, 20 - up, 1, 10, MID);
  c.oval(6.5, 11 - up, 6.5, 10, BLACK).rect(0.5, 3 - up, 13, 16, BLACK).ramp(1, 3 - up, 12, 15, [WHITE, SILVER, LIGHT]).rect(1, 2 - up, 12, 1, BLACK).bevel(1, 3 - up, 12, 15);
  for (let y = 6; y < 12; y += 2) c.rect(4, y - up, 6, 1, MID);
  // Somebody put a sticker on it.
  c.oval(9, 14 - up, 1, 2, YELLOW).speck(8.5, 13 - up, BLACK).speck(9.5, 13 - up, BLACK);
  scarf(c, 19 - up, 3.5, 7, 7, turn % 2);
});
const rolling = (frame: (turn: number, up: number) => Image): Image[] => [frame(0, 0), frame(1, 1), frame(2, 0), frame(3, 1)];
export const pip: { S: FrameSet; N: FrameSet; E: FrameSet } = {
  S: { stand: pipFront(0, 0, false), walk: rolling((t, u) => pipFront(t, u, false)), talk: pipFront(0, 0, true, true) },
  E: { stand: pipSide(0, 0, false), walk: rolling((t, u) => pipSide(t, u, false)), talk: pipSide(0, 0, true) },
  N: { stand: pipBack(0, 0), walk: rolling(pipBack), talk: pipBack(0, 1) },
};

/** Four legs, no head, and nothing but good intentions. */
export const biscuit = cutOut(20, 40, (c, talking) => {
  const up = talking ? 3 : 0;
  for (const [x, lean] of [[3, 1], [6, -1], [13, 1], [16, -1]]) {
    c.line(x, 20 - up, x + lean * 1.5, 29, BLACK, 2.5).line(x + lean * 1.5, 29, x, 38, BLACK, 2).line(x + 0.5, 20 - up, x + lean * 1.5 + 0.5, 29, lean > 0 ? TEAL : NAVY, 1.5).line(x + lean * 1.5 + 0.5, 29, x + 0.5, 37, MID, 1);
    c.rect(x - 0.5, 37, 3, 3, BLACK).rect(x, 38, 2, 1, LIGHT);
  }
  c.rect(1, 9 - up, 18, 14, BLACK).ramp(1.5, 10 - up, 17, 12, [CYAN, TEAL, BLUE]).bevel(1.5, 10 - up, 17, 12).rect(1.5, 17 - up, 17, 2, WHITE);
  c.rect(6, 6 - up, 7, 4, BLACK).rect(6.5, 7 - up, 6, 2, MID).text(4, 11 - up, '4', WHITE);
  // Where a head would go, if anybody had thought of it. There's a camera, a collar, and a tag.
  c.rect(16, 11 - up, 4, 9, BLACK).rect(16.5, 12 - up, 3, 7, INK).oval(17.5, 15 - up, 1, 2, talking ? YELLOW : PALE).rect(14, 9 - up, 2, 14, BLACK).rect(14.5, 10 - up, 1, 12, RED).rect(14.5, 22 - up, 2, 4, BLACK).rect(15, 23 - up, 1, 2, YELLOW);
  if (talking) c.speck(0, 8, WHITE).speck(0.5, 4, WHITE).line(1, 8, 0, 4, WHITE, 0.5);
});

// ---- Whatever is in the cradle ----

/** It's a real cradle, and it rocks. Somebody made it by hand, for something with no size. */
const crib = (c: Canvas) => {
  c.rect(0, 36, 20, 2, BLACK);
  for (let y = 36; y < 56; y++) { const inset = Math.max(0, (y - 46) * 0.25); c.rect(inset, y, 20 - inset * 2, 1, BLACK).rect(inset + 0.5, y, 19 - inset * 2, 1, y < 39 ? TAN : y < 48 ? WOOD : UMBER); }
  for (let x = 3; x < 18; x += 3) c.rect(x, 40, 0.5, 15, BLACK).rect(x + 0.5, 40, 0.5, 15, TAN);
  c.oval(9.5, 46, 2, 4, BLACK).oval(9.5, 46, 1.5, 3, RED).rect(9.5, 48, 1, 2, RED);
  for (let x = 0; x < 20; x += 0.5) { const y = 62 - Math.round(((x - 10) / 10) ** 2 * 5); c.rect(x, y - 1, 0.5, 3, BLACK).rect(x, y, 0.5, 1, TAN); }
  c.rect(3, 55, 2, 5, BLACK).rect(15, 55, 2, 5, BLACK).rect(3.5, 55, 1, 5, WOOD).rect(15.5, 55, 1, 5, WOOD);
  // The telephone cord. That's who has been on the line.
  for (let k = 0; k < 14; k++) c.rect(18 + (k % 2), 42 + k, 1, 1, k % 2 ? BLACK : INK);
};

/** One thousand voices. They have all just had the same thought, and it was yours. */
export const choir = cutOut(20, 64, (c, talking) => {
  const faces: [number, number, number, number][] = [[4, 28, 3, PINK], [15, 28, 3, 14], [9.5, 25, 3.5, YELLOW], [3, 18, 2.5, CYAN], [16, 17, 2.5, PINK], [7, 14, 2.5, WHITE], [12, 12, 2.5, CYAN], [9, 5, 2, 14], [4, 8, 1.5, YELLOW], [15, 7, 1.5, WHITE]];
  for (const [i, [x, y, r, col]] of faces.entries()) {
    const at = y + (talking ? (i % 2) * 2 - 1 : 0);
    const h = Math.round(r * 2);
    c.oval(x, at, r, h, BLACK).oval(x, at, r - 0.5, h - 1, col);
    if (r > 2) c.rect(x - 1, at - 2, 0.5, 2, BLACK).rect(x + 1.5, at - 2, 0.5, 2, BLACK).rect(x - 1, at + 1, 3, talking ? 3 : 1, BLACK);
    else c.speck(x - 0.5, at - 1, BLACK).speck(x + 1, at - 1, BLACK).rect(x - 0.5, at + 1, 2, 1, BLACK);
  }
  crib(c);
});

/** It has a clipboard, a paper hat, and one instruction. */
export const planner = cutOut(20, 64, (c, talking) => {
  c.rect(8, 28, 4, 9, BLACK).rect(8.5, 28, 3, 9, MID);
  c.rect(2, 11, 15, 19, BLACK).ramp(2.5, 12, 14, 17, [LIGHT, MID]).bevel(2.5, 12, 14, 17).rect(3.5, 14, 12, 13, BLACK).rect(4, 15, 11, 11, INK);
  c.rect(6, 17, 1.5, 3, YELLOW).rect(11.5, 17, 1.5, 3, YELLOW).rect(6, 22, 7, talking ? 3 : 1, YELLOW).rect(7, 23, 5, talking ? 1 : 0, INK).speck(5.5, 21, YELLOW).speck(13, 21, YELLOW);
  for (let k = 0; k < 11; k++) c.rect(9.5 - k * 0.4, k, k * 0.8 + 0.5, 1, k % 4 < 2 ? RED : WHITE).speck(9.5 - k * 0.4 - 0.5, k, BLACK).speck(9.5 + k * 0.4 + 0.5, k, BLACK);
  c.oval(9.5, 1, 1, 1, YELLOW);
  c.line(3, 29, 1, 36, BLACK, 1.5).rect(14, 25, 6, 12, BLACK).rect(14.5, 26, 5, 10, WOOD).rect(15, 27, 4, 8, WHITE).rect(16, 25, 2, 2, SILVER);
  for (const y of [29, 31, 33]) c.rect(15.5, y, 0.5, 1, RED).rect(16.5, y, 2, 1, DARK);
  crib(c);
});

/** All of the light in the room, with two eyes in it. It looks at you as if you had just been invented. */
export const newborn = cutOut(20, 64, (c, talking) => {
  c.oval(9.5, 25, 8, 14, TEAL).oval(9.5, 25, 7, 12, CYAN).oval(9.5, 24, 5.5, 10, PALE).oval(8.5, 21, 4, 7, WHITE);
  for (let i = 0; i < 9; i++) c.speck(1 + ((i * 7) % 18), 2 + ((i * 11) % 12), i % 2 ? PALE : WHITE);
  for (const x of [6.5, 12]) c.oval(x, 24, 1.5, talking ? 4 : 3, BLACK).rect(x, 22, 1, 2, WHITE);
  c.rect(8.5, 30, 2.5, talking ? 4 : 1, BLACK).rect(9, 31, 1.5, talking ? 2 : 0, PINK);
  // The end of a blanket, which it doesn't need. Somebody tucked it in anyway.
  c.rect(1, 33, 18, 4, BLACK).rect(1.5, 34, 17, 2, PINK);
  crib(c);
});
