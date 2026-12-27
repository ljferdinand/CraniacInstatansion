/** The lot: 960 by 136, outdoors at night. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, DUSK, GREEN, INK, LIGHT, MAROON, MID, MIDNIGHT, MOSS, NAVY, ORANGE, PALE, PINE, PINK, RED,
  SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW, fence, gravel, shadow, signpost, sky,
} from '../../palette.ts';

const wheel = (c: Canvas, x: number, y: number) => {
  c.oval(x, y, 5, 9, BLACK).oval(x, y, 4, 7, INK).oval(x, y, 2, 4, MID).oval(x - 0.5, y - 1, 1.5, 3, SILVER).oval(x, y, 0, 1, DARK);
};

const lot = sky(new Canvas(480, 136, BLACK), 92);
lot.pool(158, 18, 20, 36, 1).oval(158, 18, 6, 12, CREAM).oval(159, 17, 5, 11, YELLOW);
// The dark part of the moon hides the glow behind it.
lot.oval(161, 15, 5, 10, NAVY);
fence(lot, 112, 480, 92);
gravel(lot, 92);
for (let x = 120; x < 460; x += 36) for (let k = 0; k < 24; k++) lot.rect(x + 12 - k / 2, 108 + k, 1.5, 1, k % 7 === 3 ? MID : SILVER);
fence(lot, 0, 18, 92);
signpost(lot, 0, 58, 'OUT', 98);
signpost(lot, 452, 58, 'SWINGS', 98);

// ---- Snack bar, with the projection booth on its roof ----

lot.rect(16, 32, 98, 64, BLACK).rect(18, 34, 94, 60, RED);
lot.ramp(18, 34, 94, 60, [BRICK, RED, RED, RED]).grain(18, 34, 94, 60, 11);
for (let y = 38; y < 94; y += 4) lot.rect(18, y, 94, 1, MAROON).rect(18, y + 1, 94, 1, y < 60 ? BRICK : RED);
lot.shade(18, 34, 94, 5, -1).shade(18, 34, 94, 2, -1);
lot.rect(14, 24, 102, 10, BLACK).rect(15, 26, 100, 5, YELLOW).rect(15, 26, 100, 1, CREAM).rect(15, 30, 100, 1, AMBER);
lot.rect(60, 4, 52, 18, BLACK).frame(61, 5, 50, 16, YELLOW).shade(62, 6, 48, 14, 1).text(68.5, 11, 'SNACK BAR', RED).text(68, 10, 'SNACK BAR', WHITE);
for (let x = 62; x < 110; x += 4) lot.dot(x, 5, WHITE).dot(x + 2, 20, WHITE);
lot.rect(66, 21, 2, 4, DARK).rect(104, 21, 2, 4, DARK);
lot.rect(24, 0, 32, 25, BLACK).rect(25, 1, 30, 23, DARK).rect(25, 7, 30, 1, INK).rect(25, 15, 30, 1, INK).rect(25, 8, 30, 1, MID).rect(25, 16, 30, 1, MID).rect(25, 1, 30, 1, MID);
lot.rect(46, 5, 9, 9, BLACK).rect(47, 6, 7, 7, YELLOW).rect(47, 6, 7, 2, CREAM).rect(28, 4, 9, 20, BLACK).rect(29, 6, 7, 18, BLUE).rect(29, 6, 0.5, 18, CYAN).rect(30, 8, 5, 6, MIDNIGHT);
// Ladder up to it.
lot.shade(18, 34, 7.5, 62, -1);
for (let y = 24; y < 96; y += 6) lot.rect(17, y, 7, 1, SILVER).rect(17, y + 1, 7, 1, MID);
lot.rect(17, 20, 1, 76, WHITE).rect(17.5, 20, 0.5, 76, LIGHT).rect(23, 20, 1, 76, WHITE).rect(23.5, 20, 0.5, 76, LIGHT);
// A window with somebody home, the door, and the restroom round the side.
lot.rect(30, 46, 16, 26, BLACK).ramp(31, 48, 14, 22, [CREAM, YELLOW, YELLOW, AMBER]).oval(41, 63, 2, 5, WOOD).rect(39, 66, 5, 4, WOOD).rect(37, 48, 1, 22, BLACK).rect(31, 58, 14, 1, BLACK);
lot.rect(52, 40, 16, 56, BLACK).ramp(54, 44, 12, 52, [CREAM, YELLOW, YELLOW, AMBER]).rect(54, 44, 4, 52, BLACK).rect(54.5, 46, 2.5, 48, MAROON).rect(58, 86, 8, 10, AMBER).mesh(58, 86, 8, 10, YELLOW).rect(52, 96, 16, 2, BLACK);
lot.rect(86, 42, 16, 54, BLACK).rect(88, 44, 12, 50, CYAN).bevel(88, 44, 12, 50).rect(89.5, 47, 9, 13, TEAL).rect(90, 48, 8, 12, CYAN).rect(89.5, 65, 9, 26, TEAL).rect(90, 66, 8, 25, CYAN).rect(97, 60, 2, 3, AMBER).speck(97, 60, CREAM);
lot.rect(88, 34, 12, 8, BLACK).text(91, 35, 'WC', WHITE);
lot.rect(104, 60, 5, 10, BLACK).rect(105, 61, 3, 8, AMBER).rect(105, 61, 3, 1, CREAM).rect(106, 63, 1, 4, BLACK);

// Light spilling out of the door and window.
lot.pool(62, 100, 16, 12, 1).pool(62, 99, 9, 6, 1).pool(38, 74, 14, 14, 1);

// ---- Mrs. Pell's convertible ----

shadow(lot, 158, 107, 36);
lot.rect(128, 82, 60, 18, BLACK).ramp(129, 83, 58, 13, [PALE, CYAN, CYAN, TEAL]).rect(129, 83, 58, 1, SILVER).rect(129, 89, 58, 1, WHITE).rect(129, 90, 58, 1, LIGHT).rect(128, 96, 60, 4, BLACK);
lot.line(144, 82, 149, 66, BLACK, 2).line(146, 82, 150, 69, PALE);
lot.rect(148, 78, 24, 5, BLACK).rect(170, 74, 8, 9, BLACK).rect(171, 75, 6, 8, RED).rect(171, 75, 6, 1, PINK).rect(173, 76, 0.5, 7, MAROON).rect(175, 76, 0.5, 7, MAROON);
lot.rect(129, 85, 2, 4, YELLOW).rect(150, 85, 1, 11, BLACK).rect(168, 85, 1, 11, BLACK).rect(164, 86, 3, 1, WHITE);
for (const x of [140, 176]) wheel(lot, x, 100);

/** A speaker on a pole. */
const speaker = (x: number, torn: boolean) => {
  lot.rect(x + 3, 64, 2, 42, BLACK).rect(x, 56, 8, 16, BLACK).rect(x + 1, 58, 6, 12, CYAN).bevel(x + 1, 58, 6, 12).rect(x + 3.5, 73, 0.5, 31, MID).rect(x + 1, 104, 6, 2, BLACK);
  if (torn) lot.oval(x + 4, 64, 2, 4, BLACK).line(x + 2, 60, x + 5, 68, WHITE);
  else for (let y = 60; y < 68; y += 2) lot.rect(x + 2, y, 4, 1, BLACK);
};
speaker(192, true);
speaker(208, false);
const coneIn = lot.cut(192, 56, 8, 16);
coneIn.rect(1, 2, 6, 12, CYAN).bevel(1, 2, 6, 12).oval(3.5, 8, 2, 5, WHITE).oval(3.5, 8, 1, 3, SILVER).rect(4, 7, 1, 3, RED);

// ---- The station wagon, nose to the left. Every part of it answers. ----

shadow(lot, 257, 108, 46, 6);
lot.rect(236, 60, 58, 3, BLACK).rect(237, 61, 56, 1, MAROON).rect(240, 58, 50, 1, SILVER).rect(244, 58, 1, 3, BLACK).rect(286, 58, 1, 3, BLACK);
lot.rect(236, 63, 58, 20, BLACK);
for (let k = 0; k < 18; k++) lot.rect(236 - k / 2, 64 + k, 10, 1, BLACK);
for (let k = 0; k < 14; k++) lot.rect(238 - k / 2, 66 + k, 4, 1, k < 5 ? TEAL : CYAN).speck(239.5 - k / 2, 66 + k, PALE);
for (const [x, w] of [[243, 13], [258, 16], [276, 14]]) {
  // Glass: dark at the top, a seat behind it, and two streaks of moonlight.
  lot.ramp(x, 66, w, 14, [TEAL, CYAN, CYAN]).rect(x + w - 6, 74, 5, 6, TEAL);
  lot.line(x + 5, 66, x + 1.5, 79, PALE, 1.5).line(x + 8, 66, x + 4.5, 79, PALE, 0.5);
}
lot.rect(220, 80, 76, 20, BLACK).ramp(221, 81, 74, 15, [BRICK, RED, RED, MAROON]).rect(221, 81, 74, 1, PINK).rect(221, 87, 74, 1, CREAM).rect(221, 88, 74, 4, ORANGE).grain(221, 88, 74, 4, 5, 1).rect(221, 92, 74, 1, UMBER).rect(236, 80, 60, 1, BLACK);
lot.rect(221, 83, 2, 4, YELLOW).speck(221, 83, WHITE).rect(293, 83, 2, 4, PINK).rect(293, 83, 2, 1, TAN).rect(219, 94, 5, 3, SILVER).rect(219, 96, 5, 1, MID).rect(293, 94, 4, 3, SILVER).rect(293, 96, 4, 1, MID);
for (const x of [236, 256, 276]) lot.rect(x, 80, 1, 16, BLACK);
lot.rect(251, 84, 3, 1, WHITE).rect(270, 84, 3, 1, WHITE).rect(283, 84, 5, 1, WHITE);
for (const x of [230, 282]) wheel(lot, x, 98);

const hoodOpen = lot.cut(220, 56, 16, 40);
for (let k = 0; k < 14; k++) hoodOpen.rect(13 - k, 8 + (13 - k), 3, 2, RED).rect(13 - k, 8 + (13 - k), 2, 1, BRICK);
hoodOpen.rect(1, 22, 15, 10, BLACK).rect(2, 24, 6, 6, DARK).rect(9, 25, 5, 4, DARK).rect(3, 25, 4, 1, SILVER).rect(9, 25, 5, 1, MID).rect(2, 28, 6, 0.5, MID).rect(5, 23, 0.5, 6, RED);
const fuse = hoodOpen.cut(8, 16, 8, 16);
fuse.rect(1, 4, 6, 11, BLACK).rect(3, 5, 3, 9, YELLOW).rect(3, 5, 1, 9, CREAM).rect(4.5, 7, 0.5, 5, RED).rect(3, 5, 3, 2, SILVER).rect(3, 12, 3, 2, SILVER);

const doorOpen = lot.cut(236, 64, 20, 40);
doorOpen.rect(1, 1, 18, 32, BLACK).rect(8, 14, 9, 14, ORANGE).rect(9, 4, 6, 12, ORANGE).bevel(8, 20, 9, 8).bevel(9, 4, 6, 12).rect(0, 32, 20, 3, ORANGE).rect(0, 32, 20, 1, TAN);
const horn = doorOpen.cut(0, 8, 8, 16);
horn.oval(3, 7, 2, 6, SILVER).oval(3, 7, 1, 4, BLACK).rect(1, 7, 5, 1, WHITE).dot(3, 7, YELLOW);

const trunkOpen = lot.cut(276, 56, 20, 40);
trunkOpen.rect(0, 0, 19, 30, BLACK).ramp(1, 2, 17, 6, [BRICK, RED, MAROON]).rect(1, 4, 17, 2, ORANGE).ramp(2, 11, 15, 17, [INK, DARK, DARK]).rect(3, 20, 4, 8, WOOD).bevel(3, 20, 4, 8).rect(14, 23, 3, 5, TEAL).bevel(14, 23, 3, 5);
const pickles = trunkOpen.cut(8, 8, 8, 24);
pickles.rect(2, 5, 4, 2, SILVER).rect(2, 6, 4, 1, MID).rect(1, 7, 6, 13, GREEN).rect(2.5, 9, 1, 9, MOSS).rect(4.5, 10, 1, 8, MOSS).rect(1, 7, 6, 1, PALE).rect(1.5, 8, 0.5, 11, PALE).rect(6.5, 8, 0.5, 12, PINE);

// ---- The screen, dark, with a hole where the star used to be ----

lot.rect(344, 80, 3, 14, BLACK).rect(406, 80, 3, 14, BLACK);
lot.rect(334, 6, 84, 76, BLACK).ramp(336, 8, 80, 72, [DUSK, BLUE, BLUE, MIDNIGHT]);
for (let x = 346; x < 416; x += 10) lot.shade(x, 8, 0.5, 72, -1);
lot.shade(334, 82, 84, 9, -1);
const star = (c: Canvas, x: number, y: number, color: number) =>
  c.oval(x, y + 9, 5, 9, color).rect(x - 6, y + 17, 13, 24, color).rect(x - 10, y + 17, 20, 6, color).rect(x - 5, y + 41, 4, 20, color).rect(x + 2, y + 41, 4, 20, color);
star(lot, 374, 18, BLACK);
lot.line(380, 36, 386, 46, WHITE).line(367, 58, 362, 66, WHITE).line(384, 41, 390, 38, WHITE);

/** The film running again: the tomb at sunset, in glorious two-color. */
const film = new Canvas(80, 72, CYAN);
film.ramp(0, 0, 80, 52, [CYAN, PALE, CREAM]).ramp(0, 52, 80, 20, [YELLOW, AMBER]).oval(48, 26, 4, 8, WHITE);
for (const [x, w] of [[2, 24], [56, 28]]) for (let k = 0; k < w; k++) {
  // A sunny side and a shady one.
  const up = Math.min(k, w - k) * 2;
  film.rect(x + k, 52 - up, 1, up, k < w / 2 ? ORANGE : WOOD).grain(x + k, 52 - up, 1, up, 7);
}
film.rect(26, 44, 28, 4, BLACK).rect(28, 48, 24, 12, BLACK).rect(29, 49, 22, 10, AMBER).rect(29, 49, 22, 1, CREAM);
for (let x = 31; x < 50; x += 4) film.rect(x, 51, 1, 6, BLACK);
const sulking = film.cut(0, 0, 80, 72);
sulking.oval(40, 20, 4, 7, WHITE).rect(38, 19, 2, 2, BLACK).rect(42, 19, 2, 2, BLACK).rect(39, 24, 4, 1, BLACK);
sulking.rect(35, 27, 11, 18, WHITE).rect(33, 31, 15, 5, WHITE).rect(34, 33, 13, 1, BLACK).rect(35, 44, 4, 14, WHITE).rect(42, 44, 4, 14, WHITE);
for (let y = 29; y < 56; y += 4) sulking.rect(36, y, 4, 1, BLACK);
const theEnd = new Canvas(80, 72, BLACK);
theEnd.frame(3, 5, 74, 62, WHITE).shade(4, 6, 72, 60, 1).text(18.5, 11, 'THE', RED, 4, 3).text(18.5, 32, 'END', RED, 4, 3).text(18, 9, 'THE', WHITE, 4, 3).text(18, 30, 'END', WHITE, 4, 3);

export const image = lot.toImage();
/** For drawing something else on them. */
export const canvases = { lot, hoodOpen, trunkOpen };
export const parts = Object.fromEntries(Object.entries({ coneIn, hoodOpen, fuse, doorOpen, horn, trunkOpen, pickles, film, sulking, theEnd, blank: new Canvas(80, 72, WHITE) })
  .map(([k, c]) => [k, c.toImage()]));
