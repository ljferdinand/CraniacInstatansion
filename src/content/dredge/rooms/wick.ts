/** Cousin Wick's room: 320 by 136, and it rings if you stamp. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, GREEN, LIGHT, MID, MIDNIGHT, NAVY, PALE, PURPLE, RED, SILVER, TEAL, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { door, glow, room, rug } from './house.ts';

const c = room(160, [TEAL, CYAN, TEAL], BLUE);
rug(c, 40, 108, 76, 20, BLUE, YELLOW);
door(c, 4, 104, undefined, 'OUT');
// The collection.
c.rect(34, 12, 52, 54, BLACK).rect(35, 13, 50, 52, WOOD).bevel(35, 13, 50, 52);
for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
  const [x, y] = [40 + i * 9.5, 23 + r * 16];
  const col = [AMBER, SILVER, BRICK, CREAM, LIGHT][(i + r * 2) % 5];
  if (r === 1 && i === 3) { c.rect(x - 2, y - 2, 5, 7, BLACK).rect(x - 1.5, y - 1, 4, 5, CREAM); continue; }
  if ((i + r) % 3 === 0) c.rect(x - 2, y - 5, 5, 11, BLACK).rect(x - 1.5, y - 4, 4, 9, col).bevel(x - 1.5, y - 4, 4, 9).oval(x, y, 0.5, 1, WHITE);
  else c.oval(x, y, 3, 5, BLACK).oval(x, y, 2, 4, col).speck(x - 1, y - 2, WHITE).rect(x - 3, y + 4, 7, 2, BLACK).rect(x, y + 6, 1, 1, col);
}
// Window onto the hill.
c.rect(118, 14, 28, 40, BLACK).ramp(120, 16, 24, 36, [NAVY, MIDNIGHT, BLUE]).rect(131, 16, 1, 36, BLACK).rect(120, 33, 24, 1, BLACK).oval(138, 24, 2, 4, CREAM).rect(116, 53, 32, 4, WOOD).rect(116, 56, 32, 1, BLACK);
// Bed, with a blanket of many colors, none of them agreed.
c.rect(104, 62, 3, 44, BLACK).rect(105, 63, 1, 42, WOOD).rect(152, 72, 3, 34, BLACK).rect(106, 78, 47, 22, BLACK).rect(107, 79, 45, 20, PURPLE);
for (let i = 0; i < 45; i += 5) c.rect(107 + i, 79, 5, 20, [RED, GREEN, YELLOW, PURPLE, CYAN][(i / 5) % 5]);
c.shade(107, 94, 45, 5, -1).shade(107, 79, 45, 1, 1).rect(108, 72, 14, 9, BLACK).rect(109, 73, 12, 7, WHITE).bevel(109, 73, 12, 7).rect(107, 100, 45, 4, BLACK);
c.rect(92, 34, 1, 10, BLACK).oval(92, 46, 3, 4, YELLOW).oval(92, 46, 1, 2, WHITE).rect(90, 20, 0.5, 14, MID).rect(98, 30, 9, 13, BLACK).rect(98.5, 31, 8, 11, PALE).text(99, 34, 'DO', RED);
glow(c, 92, 46, 26, 36);
export const image = c.toImage();
