/** The radio room: 320 by 136. Eight months of nothing, on tape. */
import { AMBER, BLACK, BLUE, BROWN, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, MOSS, PINE, RED, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { bulb, card, hatchway, hut } from './base.ts';

const c = hut(160, [UMBER, WOOD, UMBER], [INK, DARK], [BROWN, UMBER]);
hatchway(c, 4, [BLUE, MID], 'HALL');
// Six clocks. The last one has given up.
for (let i = 0; i < 6; i++) {
  const x = 32 + i * 14;
  c.oval(x, 17, 4, 7, BLACK).oval(x, 17, 3.5, 6, CREAM).speck(x, 12, BLACK).speck(x, 22, BLACK);
  if (i < 5) c.line(x, 17, x + 2 * Math.sin(i * 1.3), 17 - Math.round(4 * Math.cos(i * 1.3)), BLACK, 0.5).line(x, 17, x + 1.5 * Math.cos(i * 2), 17 + Math.round(3 * Math.sin(i * 2)), RED, 0.5);
}
// We're where the staples go.
card(c, 28, 32, 28, 40, CYAN).ramp(28.5, 33, 27, 38, [BLUE, CYAN, BLUE]);
for (const [x, y, rx, ry] of [[34, 42, 3, 6], [37, 54, 2, 6], [44, 42, 3, 5], [44, 52, 2.5, 7], [50, 41, 3.5, 6], [52, 57, 1.5, 3]]) c.oval(x, y, rx, ry, MOSS).oval(x - 1, y - 1, rx / 2, ry >> 1, GREEN);
c.line(42, 63, 42, 76, RED).line(42, 76, 40, 73, RED).line(42, 76, 44, 73, RED);
// The set, on its desk.
c.rect(58, 78, 54, 26, BLACK).ramp(58.5, 79, 53, 24, [TAN, WOOD, UMBER]).rect(58.5, 79, 53, 1, CREAM).rect(62, 85, 14, 18, BLACK).rect(62.5, 86, 13, 16, WOOD).bevel(62.5, 86, 13, 16);
c.rect(60, 38, 40, 40, BLACK).ramp(60.5, 39, 39, 38, [LIGHT, MID, DARK]).bevel(60.5, 39, 39, 38).rect(63, 43, 20, 12, BLACK).rect(63.5, 44, 19, 10, PINE);
for (let x = 65; x < 82; x += 2) c.rect(x, 51 - (x % 3), 0.5, 2 + (x % 3), MOSS);
c.oval(90, 49, 4, 7, BLACK).oval(90, 49, 3.5, 6, SILVER).line(90, 49, 88, 44, BLACK);
for (let i = 0; i < 5; i++) c.oval(66 + i * 7, 66, 2.5, 5, BLACK).oval(66 + i * 7, 66, 2, 4, i % 2 ? TAN : MAROON).speck(65.5 + i * 7, 64, WHITE);
for (let x = 63; x < 98; x += 3) c.rect(x, 73, 1.5, 2, x % 2 ? AMBER : DARK);
// All that's left of the aerial.
c.rect(78, 34, 4, 4, BLACK).rect(79.5, 31, 1, 4, SILVER);
// The microphone, and the card.
c.oval(105, 54, 2.5, 5, BLACK).oval(105, 54, 2, 4, SILVER).mesh(103.5, 51, 4, 7, MID).line(105, 59, 106, 77, MID).rect(103, 76, 7, 3, BLACK).rect(107, 58, 5, 9, CREAM).rect(108, 60, 3, 1, RED).rect(108, 63, 3, 1, MID);
// Monday, static. Tuesday, static.
c.rect(116, 8, 40, 96, BLACK).rect(116.5, 9, 39, 94, UMBER);
for (let r = 0; r < 5; r++) {
  const y = 10 + r * 19;
  c.rect(117, y, 38, 17, BLACK).rect(116.5, y + 17, 39, 2, WOOD);
  for (let i = 0; i < 9; i++) if (r !== 2 || i !== 4) c.rect(118 + i * 4, y + 3, 3.5, 14, [LIGHT, SILVER, TAN][(i + r) % 3]).rect(118 + i * 4, y + 6, 3.5, 4, CREAM).rect(118.5 + i * 4, y + 7, 2, 1, BLACK);
}
c.rect(134, 51, 3.5, 14, RED).rect(134, 54, 3.5, 4, CREAM);
bulb(c, 56, 8, 26); bulb(c, 110, 8, 22);
const working = c.cut(60, 32, 40, 72);
working.rect(3.5, 12, 19, 10, GREEN).rect(3.5, 12, 19, 2, YELLOW);
for (let x = 4; x < 22; x += 1) working.rect(x, 17 + Math.round(3 * Math.sin(x)), 1, 1, PINE);
for (let x = 3; x < 38; x += 3) working.rect(x, 41, 1.5, 2, x % 2 ? YELLOW : RED);
working.rect(19, 0, 2, 6, WHITE).line(17, 0, 23, 5, SILVER).pool(13, 17, 14, 14, 1);
export const image = c.toImage();
export const parts = { working: working.toImage() };
