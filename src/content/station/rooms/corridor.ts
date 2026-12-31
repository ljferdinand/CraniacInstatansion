/** The long hall: 480 by 136. Too many doors, one penguin, and something humming in the pipes. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, DARK, DUSK, INK, LIGHT, MAROON, MID, MIDNIGHT, NAVY, PALE, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { bulb, card, hatchway, hut, open } from './base.ts';

const c = hut(240, [NAVY, BLUE, MIDNIGHT], [INK, DARK, INK], [MID, DARK]);
hatchway(c, 8, [MAROON, RED], 'MESS');
// The call box, listening.
c.rect(32, 40, 8, 30, BLACK).ramp(32.5, 41, 7, 28, [SILVER, MID]).bevel(32.5, 41, 7, 28);
for (let y = 45; y < 55; y += 2) c.rect(34, y, 4, 1, BLACK);
c.speck(34, 59, BLACK).speck(37, 59, BLACK).rect(34, 62, 4, 1, BLACK).oval(35.5, 66, 1, 2, RED);
hatchway(c, 44, [UMBER, AMBER], 'RADIO');
// ICE. SNOW. MORE ICE.
c.rect(68, 24, 20, 80, BLACK).ramp(68.5, 25, 19, 78, [RED, MAROON]).bevel(68.5, 25, 19, 78).rect(70, 28, 16, 11, CREAM).text(72, 31, 'ICE', BLUE).rect(70, 42, 11, 40, BLACK).ramp(70.5, 43, 10, 38, [PALE, TEAL]);
for (let y = 46; y < 80; y += 9) { c.rect(70.5, y + 6, 10, 1, MID); for (let x = 71; x < 80; x += 3) c.rect(x, y + 1, 2, 5, WHITE).rect(x + 1.5, y + 1, 0.5, 5, SILVER); }
for (let y = 44; y < 70; y += 6) c.rect(83, y, 3, 4, BLACK).rect(83.5, y + 1, 2, 2, y === 56 ? YELLOW : SILVER);
c.rect(71, 87, 14, 9, BLACK).rect(71.5, 88, 13, 2, DARK);
hatchway(c, 92, [TEAL, PALE], 'LAB', PALE);
// Day one. All eleven of them, and a thumb.
c.rect(116, 24, 20, 32, BLACK).rect(116.5, 25, 19, 30, WOOD).bevel(116.5, 25, 19, 30).rect(118, 28, 16, 23, BLACK).ramp(118.5, 29, 15, 21, [PALE, WHITE]);
for (let i = 0; i < 11; i++) { const [x, y] = [119.5 + (i % 6) * 2.3 + (i > 5 ? 1 : 0), i > 5 ? 34 : 41]; c.rect(x, y, 1.5, 3, i % 3 ? TAN : BRICK).rect(x - 0.5, y + 3, 2.5, i > 5 ? 4 : 8, [RED, NAVY, UMBER, PURPLE][i % 4]); }
c.oval(133, 47, 2, 5, BRICK).rect(121, 53, 10, 1, CREAM);
// The little hatch.
c.rect(118, 76, 16, 28, BLACK).rect(118.5, 77, 15, 27, MID).rect(120, 80, 12, 24, BLACK).ramp(120.5, 81, 11, 23, [LIGHT, MID]).bevel(120.5, 81, 11, 23).text(123, 87, '12', BLACK).rect(129, 97, 2, 2, SILVER);
// The vent. There are scratches next to it, and they go in.
c.rect(144, 16, 20, 23, BLACK).rect(144.5, 17, 19, 21, SILVER).bevel(144.5, 17, 19, 21).rect(146, 20, 16, 15, BLACK);
for (let y = 21; y < 34; y += 3) c.rect(146.5, y, 15, 1, MID).rect(146.5, y + 1, 15, 1, INK);
for (const x of [146, 149, 152]) c.line(x, 42, x + 3, 38, SILVER, 0.5);
// The Admiral's dish, on its own mat.
c.oval(145.5, 107, 6, 3, MAROON).oval(145.5, 105, 4.5, 3, BLACK).oval(145.5, 104, 4, 2, SILVER).oval(145.5, 104, 2.5, 1, WHITE).rect(150, 103, 2.5, 3, WHITE);
hatchway(c, 168, [DUSK, PURPLE], 'BUNKS', INK);
// The alarm.
c.rect(192, 34, 12, 32, BLACK).rect(192.5, 35, 11, 30, RED).bevel(192.5, 35, 11, 30).rect(194, 45, 8, 16, BLACK).ramp(194.5, 46, 7, 14, [PALE, TEAL]).rect(196, 49, 4, 2, WHITE).rect(197.5, 51, 1, 6, WHITE).oval(199.5, 28, 2.5, 5, BLACK).oval(199.5, 28, 2, 4, RED).speck(198.5, 26, WHITE);
hatchway(c, 208, [NAVY, BLUE], 'BOOTS');
for (const x of [36, 112, 160, 206]) bulb(c, x, 8, 18);
const bunksOpen = open(c.cut(168, 0, 20, 104), 0, [MIDNIGHT, DUSK, BLACK]).cut(0, 32, 20, 72);
bunksOpen.rect(5, 44, 10, 4, PURPLE).rect(5, 28, 10, 4, PURPLE).pool(10, 14, 6, 12, 1);
const hatchOpen = c.cut(116, 72, 20, 32);
hatchOpen.rect(4, 8, 12, 24, BLACK).ramp(4.5, 9, 11, 22, [BLACK, UMBER]).rect(0, 7, 4, 25, BLACK).rect(0.5, 8, 3, 23, LIGHT).rect(6, 24, 8, 6, WOOD).rect(7, 21, 2, 4, CREAM).rect(10, 19, 1.5, 6, SILVER).rect(12, 22, 1.5, 3, RED).pool(10, 26, 6, 9, 1);
export const image = c.toImage();
export const parts = { bunksOpen: bunksOpen.toImage(), hatchOpen: hatchOpen.toImage() };
