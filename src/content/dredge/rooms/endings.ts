/** Places that only exist once a night has gone wrong. Each is 320 by 136. */
import { colorOf } from '../../../format/screen.ts';
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, DARK, DUSK, GREEN, INK, LIGHT, MAROON, MID, MIDNIGHT, NAVY, PALE, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW, sky,
} from '../../palette.ts';
import { canvas as porch } from './porch.ts';
import { noHills } from './yard.ts';

/** Nothing at all. */
export const dark = new Canvas(160, 136, BLACK).toImage();
export const white = new Canvas(160, 136, WHITE).toImage();

// ---- The furnace: the house, coming apart in the light ----

const front = porch.cut(56, 0, 160, 136);
front.rect(109, 38, 30, 36, WHITE).rect(145, 38, 6, 30, WHITE).rect(47, 34, 16, 68, WHITE);
export const glare = [0.12, 0.35, 0.6, 0.85].map((amount) => front.cut(0, 0, 160, 136).bleach(amount).toImage());

/** A small bedroom, four towns over, and somebody who is supposed to be asleep. */
const room = new Canvas(160, 136, NAVY);
room.ramp(0, 0, 160, 98, [NAVY, MIDNIGHT, NAVY]).ramp(0, 98, 160, 38, [UMBER, BLACK]).rect(0, 97, 160, 1, BLACK);
for (let y = 8, r = 0; y < 90; y += 14, r++) for (let x = r % 2 ? 4 : 11; x < 160; x += 14) room.rect(x, y, 1, 2, DUSK);
room.rect(52, 14, 62, 54, BLACK).rect(53, 15, 60, 52, WOOD).ramp(56, 18, 54, 46, [BLACK, NAVY, MIDNIGHT, BLUE]);
for (const [x, y] of [[60, 24], [71, 31], [88, 22], [101, 28], [95, 40], [66, 42]]) room.speck(x, y, WHITE);
for (let x = 56; x < 110; x += 0.5) room.rect(x, 58 - Math.round(3 * Math.sin(x / 9)), 0.5, 6 + Math.round(3 * Math.sin(x / 9)), BLACK);
room.rect(82, 18, 2, 46, WOOD).rect(56, 39, 54, 2, WOOD).rect(50, 66, 66, 4, WOOD).rect(50, 69, 66, 1, BLACK);
// A toy rocket on the sill, a mobile, a bed.
room.rect(105, 54, 4, 12, SILVER).rect(106, 50, 2, 4, RED).rect(103, 62, 8, 4, RED).rect(20, 0, 0.5, 16, MID).rect(12, 16, 17, 1, MID).oval(13, 24, 2, 4, AMBER).oval(28, 26, 2, 4, TEAL).rect(13, 17, 0.5, 4, MID).rect(28, 17, 0.5, 6, MID);
room.rect(0, 90, 74, 46, BLACK).ramp(1, 92, 72, 44, [BLUE, NAVY]).rect(1, 92, 72, 2, DUSK);
for (let x = 6; x < 72; x += 11) room.oval(x, 108, 2, 4, DUSK).oval(x + 5, 122, 2, 4, DUSK);
/** Kneeling on the bed, elbows on the sill, seen from behind. */
const child = (c: Canvas, lit: boolean) => {
  c.oval(68, 66, 6, 12, BLACK).oval(68, 65, 5, 11, lit ? BLACK : BROWN).rect(60, 78, 17, 30, BLACK).rect(61, 79, 15, 29, lit ? BLACK : PALE);
  if (!lit) for (let y = 82; y < 106; y += 5) c.rect(61, y, 15, 2, TEAL);
  return c.rect(75, 70, 9, 5, BLACK).rect(75, 71, 8, 3, lit ? BLACK : TAN);
};
export const bedroom = child(room.cut(0, 0, 160, 136), false).toImage();
const flash = room.cut(0, 0, 160, 136);
for (const x of [56, 84]) flash.rect(x, 18, 26, 21, WHITE).rect(x, 41, 26, 23, WHITE);
flash.pool(83, 42, 90, 90, 1).pool(83, 42, 60, 60, 1);
child(flash, true);
/** Dark again, with a glow over the hills that wasn't there. */
const after = room.cut(0, 0, 160, 136);
after.ramp(56, 40, 26, 16, [MIDNIGHT, MAROON, BRICK]).ramp(84, 40, 26, 16, [MIDNIGHT, MAROON, BRICK]).rect(56, 39, 54, 2, WOOD);
child(after, false);
export const bedroomLit = [flash.toImage(), after.toImage(), flash.cut(0, 0, 160, 136).bleach(0.6).toImage()];

// ---- The family portrait ----

const gallery = new Canvas(160, 136, MAROON);
gallery.ramp(0, 0, 160, 136, [MAROON, BRICK, MAROON, BLACK]);
for (let x = 0; x < 160; x += 8) gallery.shade(x, 0, 3, 136, -1);
gallery.rect(18, 6, 124, 112, BLACK).ramp(19, 7, 122, 110, [CREAM, AMBER, WOOD]).bevel(19, 7, 122, 110).rect(25, 15, 110, 94, BLACK).ramp(26, 16, 108, 92, [UMBER, BROWN, UMBER]).grain(26, 16, 108, 92, 7);
gallery.rect(64, 120, 32, 11, BLACK).rect(65, 121, 30, 9, AMBER).text(68, 123, 'FAMILY', BLACK);
/** Somebody at the table, as a painter in a hurry would have it. */
const sitting = (c: Canvas, x: number, y: number, hair: number, skin: number, clothes: number) =>
  c.rect(x - 7, y + 13, 15, 30, BLACK).rect(x - 6, y + 14, 13, 29, clothes).shade(x + 3, y + 14, 4, 29, -1).oval(x, y + 4, 5, 10, BLACK).oval(x, y + 4, 4, 9, skin).rect(x - 4, y - 5, 9, 6, hair).rect(x - 2, y + 4, 1, 2, BLACK).rect(x + 2, y + 4, 1, 2, BLACK).rect(x - 1.5, y + 9, 4, 1, MAROON);
const table = (c: Canvas) => {
  c.rect(26, 86, 108, 22, BLACK).rect(26, 87, 108, 5, WHITE).ramp(26, 92, 108, 16, [SILVER, LIGHT]);
  for (let x = 34; x < 130; x += 16) c.oval(x, 88, 5, 1, PALE);
  return c;
};
sitting(gallery, 48, 34, LIGHT, TAN, PURPLE);
sitting(gallery, 80, 28, SILVER, TAN, GREEN);
sitting(gallery, 112, 34, MAROON, BRICK, YELLOW);
const empty = table(gallery.cut(0, 0, 160, 136));
export const family = empty.toImage();
/** The same family, and it has grown. The new ones are still only blocked in, so they could be any kids at all. */
const grown = gallery.cut(0, 0, 160, 136);
for (const [x, y] of [[33, 50], [64, 50], [96, 50]]) sitting(grown, x, y, INK, INK, INK).rect(x - 2, y + 4, 1.5, 2, PALE).rect(x + 2, y + 4, 1.5, 2, PALE);
export const grownFamily = table(grown).toImage();

// ---- From inside the machine ----

const shelf = new Canvas(160, 136, INK);
shelf.ramp(0, 0, 160, 136, [DARK, INK, BLACK]);
shelf.rect(0, 12, 160, 90, BLACK).ramp(2, 14, 156, 86, [NAVY, INK]);
for (let k = 0; k < 40; k++) shelf.shade(20 + k, 14 + k * 2, 14, 2, 1);
for (const [x, code] of [[28, 'A1'], [80, 'A2'], [132, 'A3']] as const) {
  shelf.rect(x - 22, 98, 44, 5, BLACK).rect(x - 22, 99, 44, 2, LIGHT).rect(x - 9, 108, 19, 14, BLACK).rect(x - 8, 109, 17, 12, CREAM).text(x - 3, 112, code, RED);
  for (let k = 0; k < 5; k++) shelf.oval(x, 72, 17 - k, 26 - k * 2, k % 2 ? BLACK : [LIGHT, MID, DARK][k >> 1]);
  // Whoever is in there, from behind the glass.
  shelf.oval(x, 58, 4, 9, BLACK).rect(x - 6, 67, 13, 30, BLACK).rect(x - 2, 57, 1, 2, WHITE).rect(x + 2, 57, 1, 2, WHITE);
}
export const inside = shelf.toImage();
const hand = shelf.cut(96, 0, 64, 136);
hand.rect(34, 0, 30, 60, BLACK).ramp(35, 0, 29, 58, [TEAL, BLUE]).oval(46, 66, 13, 20, BLACK).oval(46, 66, 12, 18, TAN);
for (const x of [35, 41, 47, 53]) hand.rect(x, 74, 5, 22, BLACK).rect(x + 0.5, 74, 4, 20, TAN);
export const reaching = hand.toImage();

// ---- The board ----

const board = new Canvas(160, 136, BLACK);
for (let r = 0; r < 6; r++) {
  const y = 34 + r * r * 2.6 + r * 6;
  const next = 34 + (r + 1) ** 2 * 2.6 + (r + 1) * 6;
  for (let j = Math.round(y); j < Math.round(next); j++) {
    const w = 9 + (j - 34) * 0.17;
    for (let i = -10; i < 10; i++) board.rect(80 + i * w, j, w, 1, (i + r) & 1 ? CREAM : MAROON);
  }
}
board.shade(0, 34, 160, 14, -1);
const piece = (x: number, y: number, s: number, color: number) => {
  const [neck, foot, head] = [14, 3, 17].map((n) => Math.round(n * s));
  board.rect(x - 5 * s, y - foot, 10 * s, foot, BLACK).rect(x - 3 * s, y - neck, 6 * s, neck, BLACK).oval(x, y - head, 3 * s, Math.round(6 * s), BLACK)
    .rect(x - 2.5 * s, y - neck, 5 * s, neck - foot + 1, color).rect(x - 4.5 * s, y - foot + 1, 9 * s, foot - 2, color).oval(x, y - head, 2.5 * s, Math.round(5 * s), color).shade(x + s, y - neck, 1.5 * s, neck - foot, -1);
};
for (const x of [26, 53, 80, 107, 134]) piece(x, 52, 1.5, INK);
for (const x of [48, 80, 112]) piece(x, 118, 2, SILVER);
export const chessboard = board.toImage();

// ---- Down the well, looking up ----

const well = new Canvas(160, 136, BLACK);
for (let r = 96; r > 26; r -= 7) well.oval(80, 56, r / 2 + 3, r, r % 2 ? INK : BLACK);
well.oval(80, 56, 15, 26, DARK).oval(80, 56, 13, 23, MIDNIGHT).speck(76, 48, WHITE).speck(86, 60, WHITE).speck(80, 70, PALE);
export const wellUp = well.toImage();
const looking = well.cut(60, 24, 40, 64);
looking.oval(23, 42, 4, 9, BLACK).rect(17, 50, 13, 8, BLACK);
export const lookingDown = looking.toImage();

// ---- A line-up ----

const lineup = new Canvas(160, 136, SILVER);
lineup.ramp(0, 0, 160, 108, [SILVER, LIGHT]).ramp(0, 108, 160, 28, [MID, DARK]).rect(0, 107, 160, 1, BLACK);
for (let y = 10, n = 7; y < 104; y += 16, n--) lineup.rect(0, y, 160, 1, MID).text(2, y + 2, `${n}0`, DARK);
const suspect = (x: number, w: number, h: number, wall: number, roof: number, n: string) => {
  lineup.rect(x, 116 - h, w, h, BLACK).rect(x + 1, 117 - h, w - 2, h - 2, wall).bevel(x + 1, 117 - h, w - 2, h - 2);
  for (let k = 0; k < 18; k++) lineup.rect(x + w / 2 - (k * (w / 2 + 2)) / 18, 98 - h + k, (k * (w + 4)) / 18, 1, k % 4 === 3 ? BLACK : roof);
  lineup.rect(x + 4, 122 - h, 6, 10, BLACK).rect(x + 5, 123 - h, 4, 8, YELLOW).rect(x + w - 10, 122 - h, 6, 10, BLACK).rect(x + w - 9, 123 - h, 4, 8, YELLOW).rect(x + 6.5, 126 - h, 1, 3, BLACK).rect(x + w - 7.5, 126 - h, 1, 3, BLACK);
  lineup.rect(x + w / 2 - 3, 116 - 22, 6, 20, BLACK).rect(x + w / 2 - 9, 118, 18, 11, BLACK).rect(x + w / 2 - 8, 119, 16, 9, WHITE).text(x + w / 2 - 1.5, 121, n, BLACK);
};
suspect(20, 30, 42, CREAM, BRICK, '1');
suspect(62, 36, 66, PURPLE, MAROON, '2');
suspect(112, 30, 38, GREEN, UMBER, '3');
export const lineUp = lineup.toImage();

// ---- The yard, without its hills ----

const skyOnly = sky(new Canvas(160, 136, BLACK), 100);
export const flat = noHills.toImage();
/** Something behind the house stands up, and goes on standing up. It has rings, like a tree, and nothing else to compare it to. */
export const rising = [46, 14].map((top) => {
  const c = noHills.cut(0, 0, 160, 136);
  for (let x = 40; x < 160; x += 0.5) {
    const y = Math.round(top + ((x - 108) / 9) ** 2 * 0.9);
    if (y > 100) continue;
    c.rect(x, y, 0.5, 100 - y, BLACK).rect(x, y, 0.5, 1, DUSK);
    for (let r = y + 11; r < 98; r += 13) c.rect(x, r, 0.5, 1, INK);
  }
  // The sandbox, the well and the washing are still in front of it.
  for (const [x, y, w, h] of [[31, 88, 27, 20], [60, 36, 44, 72], [108, 40, 50, 66]]) {
    const near = noHills.cut(x, y, w, h).toImage();
    const plain = skyOnly.cut(x, y, w, h).toImage();
    near.forEach((row, j) => [...row].forEach((p, i) => { if (y + j < 100 && p !== plain[j][i]) c.rect(x + i / 2, y + j, 0.5, 1, colorOf(p)); }));
  }
  return c.toImage();
});
