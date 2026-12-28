/** The dining room: 480 by 136. The table is always set. */
import { AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, CYAN, DARK, DUSK, GREEN, INK, LIGHT, MAROON, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, PURPLE, RED, SILVER, TEAL, UMBER, WHITE, WOOD } from '../../palette.ts';
import { door, glow, room, rug } from './house.ts';

const c = room(240, [PINE, MOSS, PINE], TEAL);
rug(c, 50, 106, 126, 24, MAROON, AMBER);
door(c, 4, 104, undefined, 'HALL');
// An armchair with a good, firm grip.
c.rect(28, 58, 28, 46, BLACK).ramp(30, 60, 24, 40, [PURPLE, DUSK]).bevel(30, 60, 24, 40).rect(27, 74, 7, 28, BLACK).rect(28, 75, 5, 26, PURPLE).bevel(28, 75, 5, 26).rect(50, 74, 7, 28, BLACK).rect(51, 75, 5, 26, PURPLE).bevel(51, 75, 5, 26).rect(34, 82, 16, 8, BLACK).rect(34, 83, 16, 6, PURPLE).shade(34, 83, 16, 1, 1).rect(29, 102, 3, 4, BLACK).rect(52, 102, 3, 4, BLACK);
for (const [x, y] of [[37, 66], [42, 66], [47, 66], [39, 73], [45, 73]]) c.speck(x, y, BLACK).speck(x + 0.5, y, SILVER);
// Paintings of dinners.
for (const [x, w] of [[74, 26], [112, 34]]) {
  c.rect(x, 14, w, 34, BLACK).rect(x + 1, 15, w - 2, 32, AMBER).bevel(x + 1, 15, w - 2, 32).rect(x + 3, 19, w - 6, 24, BLACK).ramp(x + 3.5, 20, w - 7, 22, [UMBER, BROWN, UMBER]).oval(x + w / 2, 35, w / 5, 4, SILVER).oval(x + w / 2, 33, w / 8, 3, BRICK);
}
// Candles, then the long table and its places.
c.rect(66, 76, 92, 6, BLACK).rect(67, 76, 90, 4, WHITE).rect(67, 80, 90, 8, SILVER).shade(67, 86, 90, 2, -1);
for (let x = 67; x < 157; x += 6) c.rect(x, 80, 1, 8, LIGHT);
c.rect(70, 88, 3, 18, BLACK).rect(151, 88, 3, 18, BLACK).rect(71, 88, 1, 17, WOOD).rect(152, 88, 1, 17, WOOD);
for (const x of [76, 90, 104, 118, 132, 146]) c.oval(x, 77, 4, 1, BLACK).oval(x, 76, 3, 1, PALE).rect(x - 1, 70, 3, 5, BLACK).rect(x - 0.5, 71, 2, 3, CREAM);
for (const x of [97, 125]) c.rect(x, 58, 1, 18, SILVER).rect(x - 3, 62, 7, 1, SILVER).rect(x - 3, 55, 1, 7, CREAM).rect(x + 3, 55, 1, 7, CREAM).rect(x, 51, 1, 7, CREAM).rect(x - 3, 52, 1, 3, AMBER).rect(x + 3, 52, 1, 3, AMBER).rect(x, 48, 1, 3, AMBER);
glow(c, 111, 60, 44, 34);
// One chair pulled out.
c.rect(160, 58, 2, 48, BLACK).rect(161, 60, 9, 26, BLACK).rect(162, 62, 7, 22, WOOD).bevel(162, 62, 7, 22).rect(158, 86, 14, 5, BLACK).rect(159, 87, 12, 3, BRICK).rect(158, 91, 2, 16, BLACK).rect(170, 91, 2, 16, BLACK);
// The tank. Something in it has the good end.
c.rect(174, 80, 28, 24, BLACK).rect(175, 81, 26, 22, UMBER).bevel(175, 81, 26, 22).rect(173, 36, 30, 45, BLACK).ramp(174, 40, 28, 38, [CYAN, TEAL, BLUE, MIDNIGHT]).rect(174, 38, 28, 2, PALE).rect(174, 75, 28, 4, AMBER);
for (let k = 0; k < 6; k++) c.line(177 + k * 1.5, 75, 176 + k * 1.5 + (k % 2) * 2, 58 + k * 2, GREEN).speck(195 - (k % 3), 70 - k * 5, WHITE);
c.oval(191, 64, 6, 7, NAVY).oval(188, 62, 1, 2, CREAM).speck(188, 62, BLACK).oval(194, 62, 1, 2, CREAM).speck(194, 62, BLACK).rect(188, 68, 7, 1, BLACK);
// An upright piano.
c.rect(205, 48, 31, 56, BLACK).ramp(206, 50, 29, 52, [DARK, INK, INK]).bevel(206, 50, 29, 52).rect(204, 74, 33, 8, BLACK).rect(205, 75, 31, 4, WHITE);
for (let x = 206; x < 235; x += 2) c.rect(x, 75, 0.5, 4, LIGHT).rect(x + 0.5, 75, 1, 2, BLACK);
c.rect(212, 54, 17, 14, BLACK).rect(212.5, 55, 16, 12, CREAM).rect(220, 55, 0.5, 12, MID).rect(208, 82, 2, 22, WOOD).rect(231, 82, 2, 22, WOOD).rect(206, 44, 4, 4, RED).rect(207, 40, 2, 4, MID);
for (let y = 57; y < 66; y += 3) c.rect(214, y, 5, 1, BLACK).rect(222, y, 5, 1, BLACK);
export const image = c.toImage();
export const canvas = c;
