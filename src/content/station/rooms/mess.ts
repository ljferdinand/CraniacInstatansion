/** The mess hall: 480 by 136. The warmest room at the bottom of the world, with one place too many laid in it. */
import { AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, DARK, INK, LIGHT, MAROON, MID, MOSS, NAVY, ORANGE, PALE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { bulb, card, hatchway, hut, scribble } from './base.ts';

const c = hut(240, [MOSS, TEAL, MOSS], [BROWN, WOOD, BROWN], [TAN, BRICK]);
hatchway(c, 4, [BLUE, PALE], 'HALL');
// The walk-in freezer. Somebody has put a chair against it, and then thought better of it.
c.rect(28, 16, 24, 88, BLACK).ramp(28.5, 17, 23, 86, [WHITE, SILVER, LIGHT]).bevel(28.5, 17, 23, 86).rect(31, 24, 18, 72, BLACK).ramp(31.5, 25, 17, 70, [SILVER, PALE, LIGHT]).bevel(31.5, 25, 17, 70);
c.rect(45, 54, 4, 14, BLACK).rect(45.5, 55, 3, 12, MID).rect(45.5, 55, 3, 2, WHITE);
card(c, 31.5, 32, 17, 16).text(32.5, 34, 'KEEP', RED).text(32.5, 41, 'SHUT', RED);
for (let x = 31; x < 49; x += 2) c.rect(x, 95, 1, 2 + (x % 3), WHITE);
c.shade(28, 104, 24, 3, -1);
// Beans, over the stove.
c.rect(56, 8, 32, 32, BLACK).ramp(56.5, 9, 31, 30, [WOOD, UMBER]);
for (const x of [57, 72.5]) c.rect(x, 10, 14.5, 28, BLACK).ramp(x + 0.5, 11, 13.5, 26, [TAN, WOOD]).bevel(x + 0.5, 11, 13.5, 26).rect(x === 57 ? 68.5 : 74, 23, 1, 4, SILVER);
// The stove. Everything on it has been going since April.
c.rect(56, 62, 28, 42, BLACK).ramp(56.5, 63, 27, 40, [LIGHT, SILVER, MID]).bevel(56.5, 63, 27, 40).rect(59, 78, 22, 20, BLACK).ramp(59.5, 79, 21, 18, [ORANGE, RED, MAROON]).rect(60, 76, 20, 1, WHITE);
for (const x of [59, 65, 71, 77]) c.oval(x + 1, 69, 1.5, 2, BLACK).speck(x + 1, 68, WHITE);
c.rect(60, 48, 12, 14, BLACK).ramp(60.5, 49, 11, 12, [SILVER, MID]).rect(58, 51, 2, 2, BLACK).rect(72, 51, 2, 2, BLACK).rect(61, 47, 10, 2, UMBER).rect(75, 55, 7, 7, BLACK).rect(75.5, 56, 6, 5, RED);
for (const [x, y] of [[63, 42], [66, 39], [69, 43]]) c.pool(x, y, 3, 6, 1);
// The house rules, on the wall in case there is ever one too many.
card(c, 92, 9, 24, 38).text(94, 11, 'RULES', RED);
scribble(c, 95, 19, 18, 8, NAVY);
c.rect(103.5, 8, 1, 2, RED);
// The window. It's black all the way to the edge of the world.
c.rect(128, 8, 36, 40, BLACK).rect(128.5, 9, 35, 38, WOOD).bevel(128.5, 9, 35, 38).rect(131, 12, 30, 32, BLACK).ramp(131.5, 13, 29, 30, [BLACK, NAVY]).rect(145.5, 12, 1, 32, WOOD).rect(131, 27, 30, 1, WOOD);
for (const [x, y] of [[135, 18], [152, 16], [157, 34], [140, 36]]) c.speck(x, y, WHITE);
for (let x = 132; x < 160; x += 0.5) c.rect(x, 42 - Math.round(2 + 2 * Math.abs(Math.sin(x))), 0.5, 1 + Math.round(2 + 2 * Math.abs(Math.sin(x))), PALE);
c.rect(130, 9, 32, 3, CREAM).rect(130, 11, 32, 1, TAN);
const sunny = c.cut(128, 8, 36, 40);
sunny.ramp(3.5, 5, 29, 30, [CREAM, AMBER, ORANGE]).oval(18, 22, 5, 11, YELLOW).oval(18, 22, 3.5, 8, CREAM).rect(17.5, 4, 1, 32, WOOD).rect(3, 19, 30, 1, WOOD).rect(3, 31, 30, 4, WHITE);
// A sun hat, since it came all this way.
sunny.rect(12, 12, 13, 2, UMBER).rect(15, 8, 7, 4, UMBER).rect(15, 10, 7, 1, RED);
card(c, 176, 26, 8, 20, SILVER).rect(179, 29, 2, 12, BLACK).rect(179.5, 33, 1, 8, RED).oval(179.5, 41, 1, 2, RED).rect(178, 28, 4, 2, CREAM);
// The table. Twelve plates, twelve forks.
c.rect(92, 66, 92, 38, BLACK).ramp(94, 76, 88, 14, [UMBER, BLACK]).rect(92.5, 67, 91, 6, WOOD).rect(92.5, 67, 91, 1, TAN).rect(92.5, 72, 91, 1, UMBER);
for (const x of [98, 136, 174]) c.rect(x, 74, 4, 29, BLACK).rect(x + 0.5, 74, 3, 28, WOOD);
c.rect(94, 86, 88, 5, BLACK).rect(94.5, 87, 87, 3, TAN).rect(94.5, 87, 87, 1, CREAM);
for (let i = 0; i < 12; i++) {
  const x = 101 + i * 5.7;
  c.oval(x, 66, 2, 2, BLACK).oval(x, 66, 1.5, 1, WHITE).rect(x + 1.5, 59 + (i % 3), 2, 5 - (i % 3), BLACK).rect(x + 2, 60 + (i % 3), 1, 3, [RED, CREAM, BLUE][i % 3]);
}
c.rect(169, 64, 11, 6, BLACK).rect(169.5, 65, 10, 4, CREAM).mesh(170, 65, 9, 4, BLACK).line(178, 63, 181, 60, YELLOW);
// The gong.
c.rect(192, 24, 16, 2, BLACK).rect(192.5, 24, 15, 1, TAN).rect(192, 24, 1.5, 80, BLACK).rect(192.5, 25, 0.5, 78, WOOD).rect(206.5, 24, 1.5, 80, BLACK).rect(207, 25, 0.5, 78, WOOD).rect(190, 101, 6, 3, BLACK).rect(204, 101, 6, 3, BLACK);
c.rect(197, 26, 0.5, 14, CREAM).rect(202, 26, 0.5, 14, CREAM).oval(199.5, 54, 6, 14, BLACK).oval(199.5, 54, 5.5, 13, AMBER).oval(199.5, 54, 4, 9, BROWN).oval(199.5, 54, 3.5, 8, AMBER).oval(198, 50, 1.5, 4, YELLOW).rect(204, 72, 1, 14, WOOD).oval(204, 72, 1.5, 3, RED);
// The compactor. It just likes doing that.
c.rect(212, 40, 24, 64, BLACK).ramp(212.5, 41, 23, 62, [LIGHT, MID, DARK]).bevel(212.5, 41, 23, 62).rect(215, 48, 18, 20, BLACK).ramp(215.5, 49, 17, 18, [INK, BLACK]);
for (let x = 216; x < 232; x += 3) c.rect(x, 49, 1.5, 4, SILVER).rect(x + 1.5, 63, 1.5, 4, SILVER);
for (let x = 213; x < 235; x += 4) c.rect(x, 72, 2, 3, YELLOW).rect(x + 2, 72, 2, 3, BLACK);
c.text(215, 79, 'NO', CREAM).rect(225, 78, 7, 7, BLACK).rect(226, 79, 5, 5, TAN).line(225, 84, 231, 78, RED).oval(230, 92, 2, 4, BLACK).oval(230, 92, 1.5, 3, RED).rect(216, 90, 8, 6, BLACK).rect(216.5, 91, 7, 4, MID);
for (const x of [46, 122, 188]) bulb(c, x, 8, 30);
/** With its doors open, and beans to the back. */
const cupboardOpen = c.cut(56, 8, 32, 32);
cupboardOpen.rect(1, 2, 30, 28, BLACK).ramp(1.5, 3, 29, 26, [UMBER, BLACK]).rect(1, 15, 30, 2, WOOD);
for (const [x, y, col] of [[3, 5, RED], [7, 5, MOSS], [24, 5, RED], [28, 5, BLUE], [3, 19, SILVER], [7, 19, AMBER], [24, 19, MOSS], [28, 19, RED]]) cupboardOpen.rect(x, y, 3, 10, BLACK).rect(x + 0.5, y + 1, 2, 9, col).rect(x + 0.5, y + 4, 2, 3, CREAM);
cupboardOpen.rect(11, 2, 13, 28, BLACK).rect(11.5, 3, 12, 24, UMBER).rect(11, 24, 13, 2, WOOD);
export const image = c.toImage();
export const canvases = { cupboardOpen };
export const parts = { cupboardOpen: cupboardOpen.toImage(), sunny: sunny.toImage() };
