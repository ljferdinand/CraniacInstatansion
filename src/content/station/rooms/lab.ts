/** The laboratory: 320 by 136. All the snow that ever fell, in order. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, LIGHT, MID, MOSS, NAVY, PALE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD } from '../../palette.ts';
import { bulb, card, hatchway, hut } from './base.ts';

const c = hut(160, [PALE, SILVER, PALE], [LIGHT, MID], [SILVER, LIGHT]);
hatchway(c, 4, [BLUE, PALE], 'HALL');
// The older the lower.
c.rect(28, 16, 36, 88, BLACK).rect(28.5, 17, 35, 86, MID).bevel(28.5, 17, 35, 86);
for (let r = 0; r < 6; r++) {
  const y = 20 + r * 14;
  c.rect(30, y, 32, 12, BLACK);
  for (let i = 0; i < 4; i++) c.oval(34 + i * 8, y + 6, 2.5, 5, [WHITE, PALE, CYAN, CYAN, TEAL, BLUE][r]).oval(33 + i * 8, y + 4, 1, 2, WHITE).rect(32.5 + i * 8, y + 9, 3, 2, CREAM);
}
// The oldest. One bubble.
c.rect(68, 70, 12, 3, BLACK).rect(69, 32, 10, 38, BLACK).ramp(69.5, 33, 9, 36, [CYAN, TEAL, NAVY]).rect(70, 34, 0.5, 34, WHITE).oval(74, 51, 2, 5, PALE).oval(74, 51, 1.5, 4, NAVY).speck(73, 48, WHITE).rect(68, 28, 12, 4, BLACK).rect(68.5, 29, 11, 2, SILVER);
// The bench.
c.rect(66, 72, 64, 32, BLACK).ramp(66.5, 78, 63, 25, [LIGHT, MID]).rect(66.5, 73, 63, 4, WHITE).rect(66.5, 76, 63, 1, SILVER);
for (const x of [70, 90, 110]) c.rect(x, 81, 17, 10, BLACK).rect(x + 0.5, 82, 16, 8, SILVER).bevel(x + 0.5, 82, 16, 8).rect(x + 7, 85, 4, 1, BLACK);
c.rect(87, 68, 9, 4, BLACK).rect(90, 48, 3, 20, BLACK).rect(90.5, 49, 1, 18, SILVER).line(86, 44, 91, 56, BLACK, 4).line(87, 45, 91, 55, MID, 2).rect(85, 62, 8, 2, BLACK).rect(86, 61, 3, 1, CYAN);
card(c, 93, 8, 14, 30).rect(93.5, 9, 13, 5, RED).text(94, 16, 'APR', BLACK);
for (let y = 23; y < 35; y += 4) for (let x = 95; x < 105; x += 3) c.rect(x, y, 2, 2, SILVER);
c.line(94, 23, 97, 26, RED);
c.rect(104, 64, 20, 8, BLACK).rect(104.5, 65, 19, 6, CYAN).rect(105, 66, 3, 3, MOSS).oval(112, 67, 1.5, 2, BRICK).rect(116, 66, 5, 4, TAN).rect(116, 67, 5, 1, RED).rect(104.5, 65, 19, 1, WHITE);
// Six letters.
c.rect(136, 24, 20, 80, BLACK).ramp(136.5, 25, 19, 78, [WOOD, UMBER]).bevel(136.5, 25, 19, 78).rect(138, 29, 16, 32, BLACK).ramp(138.5, 30, 15, 30, [TEAL, NAVY]).rect(145.5, 30, 1, 30, UMBER).rect(138, 66, 16, 8, BLACK);
for (let i = 0; i < 6; i++) c.rect(139 + i * 2.4, 67, 2, 6, i % 2 ? CREAM : AMBER).speck(139.5 + i * 2.4, 70, BLACK);
for (const [dx, dy] of [[0, 1], [1, 0], [1, 1], [1, -1]]) c.line(145.5 - dx * 3, 86 - dy * 6, 145.5 + dx * 3, 86 + dy * 6, WHITE, 0.5);
c.rect(110, 20, 20, 24, BLACK).rect(110.5, 21, 19, 22, WHITE);
for (let y = 24; y < 42; y += 4) c.rect(112, y, 14 - ((y * 3) % 7), 1, y % 8 ? BLUE : RED);
c.rect(110, 44, 20, 1, DARK);
bulb(c, 84, 8, 22); bulb(c, 134, 8, 18);
export const image = c.toImage();
