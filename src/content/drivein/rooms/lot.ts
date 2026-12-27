/** The lot: 960 by 136, outdoors at night. */
import { Canvas } from '../../canvas.ts';
import { BLACK, BLUE, CYAN, DARK, GREEN, NIGHT, ORANGE, RED, WHITE, YELLOW, fence, gravel, signpost, sky } from './palette.ts';

const lot = sky(new Canvas(480, 136, BLACK), 92);
lot.oval(158, 18, 6, 12, YELLOW).oval(161, 15, 5, 10, BLACK);
fence(lot, 112, 480, 92);
gravel(lot, 92);
for (let x = 120; x < 460; x += 36) for (let k = 0; k < 24; k++) lot.rect(x + 12 - (k >> 1), 108 + k, 2, 1, WHITE);
fence(lot, 0, 18, 92);
signpost(lot, 0, 58, 'OUT', 98);
signpost(lot, 452, 58, 'SWINGS', 98);

// ---- Snack bar, with the projection booth on its roof ----

lot.rect(16, 32, 98, 64, BLACK).rect(18, 34, 94, 60, RED);
for (let y = 38; y < 94; y += 4) lot.rect(18, y, 94, 1, BLACK);
lot.rect(14, 24, 102, 10, BLACK).rect(15, 26, 100, 5, YELLOW);
lot.rect(60, 4, 52, 18, BLACK).frame(61, 5, 50, 16, YELLOW).text(68, 10, 'SNACK BAR', WHITE);
lot.rect(66, 21, 2, 4, DARK).rect(104, 21, 2, 4, DARK);
lot.rect(24, 0, 32, 25, BLACK).rect(25, 1, 30, 23, DARK).rect(25, 7, 30, 1, BLACK).rect(25, 15, 30, 1, BLACK);
lot.rect(46, 5, 9, 9, BLACK).rect(47, 6, 8, 7, YELLOW).rect(28, 4, 9, 20, BLACK).rect(29, 6, 7, 18, BLUE);
// Ladder up to it.
lot.rect(17, 20, 1, 76, WHITE).rect(23, 20, 1, 76, WHITE);
for (let y = 24; y < 96; y += 6) lot.rect(17, y, 7, 2, WHITE);
// A window with somebody home, the door, and the restroom round the side.
lot.rect(30, 46, 16, 26, BLACK).rect(31, 48, 14, 22, YELLOW).rect(37, 48, 1, 22, BLACK).rect(31, 58, 14, 1, BLACK);
lot.rect(52, 40, 16, 56, BLACK).rect(54, 44, 12, 52, YELLOW).rect(54, 44, 4, 52, BLACK).rect(52, 96, 16, 2, BLACK);
lot.rect(86, 42, 16, 54, BLACK).rect(88, 44, 12, 50, CYAN).frame(89, 64, 10, 28, BLACK).rect(97, 60, 2, 3, WHITE);
lot.rect(88, 34, 12, 8, BLACK).text(91, 35, 'WC', WHITE);
lot.rect(104, 60, 5, 10, BLACK).rect(105, 61, 3, 8, YELLOW).rect(106, 63, 1, 4, BLACK);

// ---- Mrs. Pell's convertible ----

lot.rect(128, 82, 60, 18, BLACK).rect(129, 83, 58, 13, CYAN).rect(129, 89, 58, 2, WHITE).rect(128, 96, 60, 4, BLACK);
lot.line(144, 82, 149, 66, BLACK, 2).line(146, 82, 150, 69, WHITE);
lot.rect(148, 78, 24, 5, BLACK).rect(170, 74, 8, 9, BLACK).rect(171, 75, 6, 8, RED);
lot.rect(129, 85, 2, 4, YELLOW).rect(150, 85, 1, 11, BLACK).rect(168, 85, 1, 11, BLACK).rect(164, 86, 3, 1, WHITE);
for (const x of [140, 176]) lot.oval(x, 100, 5, 9, BLACK).oval(x, 100, 2, 4, WHITE);

/** A speaker on a pole. */
const speaker = (x: number, torn: boolean) => {
  lot.rect(x + 3, 64, 2, 42, BLACK).rect(x, 56, 8, 16, BLACK).rect(x + 1, 58, 6, 12, CYAN).rect(x + 1, 104, 6, 2, BLACK);
  if (torn) lot.oval(x + 4, 64, 2, 4, BLACK).line(x + 2, 60, x + 5, 68, WHITE);
  else for (let y = 60; y < 68; y += 2) lot.rect(x + 2, y, 4, 1, BLACK);
};
speaker(192, true);
speaker(208, false);
const coneIn = lot.cut(192, 56, 8, 16);
coneIn.rect(1, 2, 6, 12, CYAN).oval(4, 8, 2, 5, WHITE).rect(4, 7, 1, 3, RED);

// ---- The station wagon, nose to the left. Every part of it answers. ----

lot.rect(236, 60, 58, 3, BLACK).rect(240, 58, 50, 1, WHITE).rect(244, 58, 1, 3, BLACK).rect(286, 58, 1, 3, BLACK);
lot.rect(236, 63, 58, 20, BLACK);
for (let k = 0; k < 18; k++) lot.rect(236 - (k >> 1), 64 + k, 10, 1, BLACK);
for (let k = 0; k < 14; k++) lot.rect(238 - (k >> 1), 66 + k, 4, 1, CYAN);
lot.rect(243, 66, 13, 14, CYAN).rect(258, 66, 16, 14, CYAN).rect(276, 66, 14, 14, CYAN);
lot.rect(220, 80, 76, 20, BLACK).rect(221, 81, 74, 15, RED).rect(221, 88, 74, 4, ORANGE).rect(236, 80, 60, 1, BLACK);
lot.rect(221, 83, 2, 4, YELLOW).rect(293, 83, 2, 4, YELLOW).rect(219, 94, 5, 3, WHITE).rect(293, 94, 4, 3, WHITE);
for (const x of [236, 256, 276]) lot.rect(x, 80, 1, 16, BLACK);
lot.rect(251, 84, 3, 1, WHITE).rect(270, 84, 3, 1, WHITE).rect(283, 84, 5, 1, WHITE);
for (const x of [230, 282]) lot.oval(x, 98, 5, 9, BLACK).oval(x, 98, 2, 4, WHITE);

const hoodOpen = lot.cut(220, 56, 16, 40);
for (let k = 0; k < 14; k++) hoodOpen.rect(13 - k, 8 + (13 - k), 3, 2, RED);
hoodOpen.rect(1, 22, 15, 10, BLACK).rect(2, 24, 6, 6, DARK).rect(9, 25, 5, 4, DARK).rect(3, 25, 4, 1, WHITE);
const fuse = hoodOpen.cut(8, 16, 8, 16);
fuse.rect(1, 4, 6, 11, BLACK).rect(3, 5, 3, 9, YELLOW).rect(3, 5, 3, 2, WHITE).rect(3, 12, 3, 2, WHITE);

const doorOpen = lot.cut(236, 64, 20, 40);
doorOpen.rect(1, 1, 18, 32, BLACK).rect(8, 14, 9, 14, DARK).rect(9, 4, 6, 12, DARK).rect(0, 32, 20, 3, ORANGE);
const horn = doorOpen.cut(0, 8, 8, 16);
horn.oval(3, 7, 2, 6, WHITE).oval(3, 7, 1, 4, BLACK).rect(1, 7, 5, 1, WHITE).dot(3, 7, YELLOW);

const trunkOpen = lot.cut(276, 56, 20, 40);
trunkOpen.rect(0, 0, 19, 30, BLACK).rect(1, 2, 17, 6, RED).rect(1, 4, 17, 2, ORANGE).rect(2, 11, 15, 17, DARK);
const pickles = trunkOpen.cut(8, 8, 8, 24);
pickles.rect(2, 5, 4, 2, WHITE).rect(1, 7, 6, 13, GREEN).rect(3, 9, 1, 7, BLACK).rect(5, 10, 1, 7, BLACK);

// ---- The screen, dark, with a hole where the star used to be ----

lot.rect(344, 80, 3, 14, BLACK).rect(406, 80, 3, 14, BLACK);
lot.rect(334, 6, 84, 76, BLACK).rect(336, 8, 80, 72, DARK).mesh(336, 8, 80, 72, BLUE);
const star = (c: Canvas, x: number, y: number, color: number) =>
  c.oval(x, y + 9, 5, 9, color).rect(x - 6, y + 17, 13, 24, color).rect(x - 10, y + 17, 20, 6, color).rect(x - 5, y + 41, 4, 20, color).rect(x + 2, y + 41, 4, 20, color);
star(lot, 374, 18, BLACK);
lot.line(380, 36, 386, 46, WHITE).line(367, 58, 362, 66, WHITE).line(384, 41, 390, 38, WHITE);

/** The film running again: the tomb at sunset, in glorious two-color. */
const film = new Canvas(80, 72, CYAN);
film.rect(0, 52, 80, 20, YELLOW);
for (const [x, w] of [[2, 24], [56, 28]]) for (let k = 0; k < w; k++) film.rect(x + k, 52 - Math.min(k, w - k) * 2, 1, Math.min(k, w - k) * 2, DARK);
film.rect(26, 44, 28, 4, BLACK).rect(28, 48, 24, 12, BLACK).rect(29, 49, 22, 10, YELLOW);
for (let x = 31; x < 50; x += 4) film.rect(x, 51, 1, 6, BLACK);
const sulking = film.cut(0, 0, 80, 72);
sulking.oval(40, 20, 4, 7, WHITE).rect(38, 19, 2, 2, BLACK).rect(42, 19, 2, 2, BLACK).rect(39, 24, 4, 1, BLACK);
sulking.rect(35, 27, 11, 18, WHITE).rect(33, 31, 15, 5, WHITE).rect(34, 33, 13, 1, BLACK).rect(35, 44, 4, 14, WHITE).rect(42, 44, 4, 14, WHITE);
for (let y = 29; y < 56; y += 4) sulking.rect(36, y, 4, 1, BLACK);
const theEnd = new Canvas(80, 72, BLACK);
theEnd.frame(3, 5, 74, 62, WHITE).text(18, 9, 'THE', WHITE, 4, 3).text(18, 30, 'END', WHITE, 4, 3);

export const image = lot.toImage(NIGHT);
export const parts = Object.fromEntries(Object.entries({ coneIn, hoodOpen, fuse, doorOpen, horn, trunkOpen, pickles, film, sulking, theEnd })
  .map(([k, c]) => [k, c.toImage(NIGHT)]));
