/** The front hall: 480 by 136, and more doors than it needs. */
import { AMBER, BLACK, BRICK, BROWN, CREAM, DARK, DUSK, INK, LIGHT, MAROON, MID, MOSS, PINE, RED, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { door, glow, paper, room, rug } from './house.ts';

const c = room(240, [MAROON, BRICK, MAROON], DUSK);
rug(c, 26, 108, 196, 20, PINE, AMBER);
door(c, 4, 104, [MAROON, WOOD], 'OUT');
// Guest book on its stand.
c.rect(37, 74, 2, 30, BLACK).rect(33, 102, 10, 3, BLACK).rect(32, 66, 13, 10, BLACK).rect(33, 67, 5, 7, CREAM).rect(39, 67, 5, 7, CREAM).rect(38, 67, 0.5, 8, MID);
for (let y = 68; y < 74; y += 2) c.rect(34, y, 3, 1, MID).rect(40, y, 3, 1, MID);
c.line(44, 66, 47, 58, WHITE).line(44, 67, 47, 59, SILVER);
// House rules.
paper(c, 53, 14, 19, 34).text(57, 17, 'THE', BLACK).text(55, 25, 'RULE', RED);
for (let y = 34; y < 45; y += 3) c.rect(55, y, y % 2 ? 14 : 11, 1, MID);
// The phone, on a small table. Its cord goes nowhere.
c.rect(52, 76, 18, 4, BLACK).rect(53, 77, 16, 2, WOOD).rect(54, 80, 2, 25, BLACK).rect(66, 80, 2, 25, BLACK).rect(54.5, 80, 0.5, 24, WOOD).rect(66.5, 80, 0.5, 24, WOOD);
c.rect(55, 67, 12, 9, BLACK).rect(56, 68, 10, 7, DARK).oval(61, 71, 2, 3, CREAM).oval(61, 71, 0, 1, BLACK).rect(53, 63, 16, 4, BLACK).rect(54, 63, 14, 2, DARK).rect(53, 63, 3, 6, BLACK).rect(66, 63, 3, 6, BLACK).rect(54, 63, 12, 1, MID);
c.line(68, 74, 71, 86, BLACK).line(71, 86, 69, 95, BLACK).speck(69.5, 96, AMBER).speck(68.5, 96, BRICK);
// Grandfather clock.
c.rect(76, 14, 16, 90, BLACK).rect(77, 18, 14, 85, UMBER).bevel(77, 18, 14, 85).rect(78, 12, 12, 4, BLACK).rect(79, 13, 10, 3, WOOD);
c.oval(83.5, 30, 5, 10, BLACK).oval(83.5, 30, 4, 9, CREAM).rect(83.5, 22, 0.5, 2, BLACK).rect(83.5, 37, 0.5, 2, BLACK).rect(80, 30, 1, 1, BLACK).rect(87, 30, 1, 1, BLACK);
c.rect(79, 46, 10, 40, BLACK).ramp(80, 47, 8, 38, [INK, DARK]).rect(83.5, 47, 0.5, 26, AMBER).oval(83.5, 75, 2, 4, AMBER).speck(83, 73, CREAM);
// Stairs up, with a cupboard under them.
for (let k = 0; k < 13; k++) {
  const [x, y] = [98 + k * 4, 98 - k * 7];
  c.rect(x, y, 52 - k * 4, 104 - y, k % 2 ? BROWN : UMBER).rect(x, y, 5, 1, WOOD).rect(x, y + 1, 5, 1, BLACK).rect(x, y, 0.5, 7, BLACK);
}
for (let k = 0; k < 13; k++) c.rect(99 + k * 4, 70 - k * 7, 1, 28, BLACK).rect(99.5 + k * 4, 70 - k * 7, 0.5, 28, WOOD);
c.line(97, 72, 148, -17, BLACK, 2).line(97, 71, 148, -18, WOOD, 2).rect(96, 62, 4, 42, BLACK).rect(97, 63, 2, 40, WOOD).oval(97.5, 60, 2, 4, AMBER);
c.rect(108, 76, 16, 28, BLACK).rect(109, 77, 14, 27, WOOD).bevel(109, 77, 14, 27).rect(111, 83, 10, 8, BLACK).rect(121, 90, 1, 3, AMBER);
// Three doors in a row: down, dinner, kitchen.
door(c, 156, 104, [INK, DARK], 'DOWN');
c.rect(159, 60, 14, 3, BLACK).rect(159, 61, 14, 1, MID).oval(173, 68, 1, 3, AMBER);
door(c, 184, 104, [UMBER, WOOD], 'DINE');
door(c, 212, 104, [MOSS, PINE], 'COOK');
c.rect(180, 40, 2, 8, BLACK).oval(180.5, 36, 2, 5, YELLOW).oval(180.5, 36, 1, 3, WHITE);
glow(c, 180, 38, 16, 34);
glow(c, 60, 40, 24, 44);
c.rect(72, 52, 2, 3, TAN).grain(0, 100, 240, 36, 29).rect(204, 20, 1, 1, LIGHT);

// The clock at seven, and the phone with something for a cord.
const seven = c.cut(76, 16, 16, 88);
const fixed = c.cut(52, 56, 20, 48);
fixed.line(16, 18, 19, 30, WHITE).line(19, 30, 17, 40, WHITE).rect(16, 39, 3, 3, BLACK).speck(17, 40, AMBER);
seven.line(7.5, 14, 7.5, 7, BLACK).line(7.5, 14, 6, 19, BLACK, 1);
c.line(83.5, 30, 86, 26, BLACK).line(83.5, 30, 83.5, 24, BLACK, 0.5);
export const image = c.toImage();
export const canvas = c;
export const parts = { seven: seven.toImage(), fixed: fixed.toImage() };
