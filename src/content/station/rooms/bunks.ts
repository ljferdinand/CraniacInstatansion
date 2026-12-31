/** The bunk room: 320 by 136. Six asleep, five neat, and one still warm. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, DUSK, INK, LIGHT, MID, MIDNIGHT, NAVY, PALE, PURPLE, RED, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { hatchway, hut } from './base.ts';

const c = hut(160, [MIDNIGHT, DUSK, MIDNIGHT], [NAVY, INK], [NAVY, MIDNIGHT]);
hatchway(c, 4, [BLUE, MID], 'HALL');
/** One bunk, with or without anybody. Blankets come in the colors that blankets come in. */
const bunk = (x: number, y: number, blanket: number, hair: number | null) => {
  c.rect(x, y, 23, 26, BLACK).rect(x + 0.5, y + 1, 22, 19, NAVY).rect(x, y + 20, 23, 6, BLACK).rect(x + 0.5, y + 21, 22, 4, WOOD).rect(x + 0.5, y + 21, 22, 1, TAN);
  c.rect(x + 1, y + 12, 7, 8, BLACK).rect(x + 1.5, y + 13, 6, 6, WHITE).rect(x + 1.5, y + 18, 6, 1, LIGHT);
  if (hair !== null) c.oval(x + 5, y + 13, 2.5, 5, BLACK).oval(x + 5, y + 13, 2, 4, hair === PALE ? TAN : BRICK).rect(x + 3, y + 8, 4.5, 4, hair).rect(x + 4, y + 14, 1.5, 1, BLACK).rect(x + 6, y + 14, 1.5, 1, BLACK).oval(x + 14.5, y + 14, 8, 5, BLACK).oval(x + 14.5, y + 14, 7.5, 4, blanket);
  c.rect(x + 7, y + 15, 15.5, 5, BLACK).rect(x + 7.5, y + 16, 15, 4, blanket).shade(x + 7.5, y + 16, 15, 1, 1);
};
for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) bunk(28 + i * 24, 14 + r * 29, [RED, BLUE, PURPLE, AMBER][(r * 2 + i) % 4], r * 3 + i < 6 ? [UMBER, PALE, INK, AMBER, SILVER, BRICK][r * 3 + i] : null);
for (const x of [27, 51, 75, 99]) c.rect(x, 8, 1.5, 96, BLACK).rect(x + 0.5, 8, 0.5, 96, MID);
// The twelfth. The blankets have been thrown back.
bunk(108, 70, BRICK, null);
c.rect(104, 64, 28, 40, BLACK).rect(105, 65, 26, 22, INK).rect(104, 88, 28, 8, BLACK).rect(104.5, 89, 27, 5, WOOD).rect(104.5, 89, 27, 1, TAN).rect(106, 76, 8, 12, BLACK).rect(106.5, 77, 7, 10, WHITE).oval(110, 82, 1.5, 3, SILVER).rect(114, 82, 17, 6, BLACK).rect(114.5, 83, 16, 5, PALE).oval(126, 80, 4, 7, BLACK).oval(126, 80, 3.5, 6, RED).rect(106, 96, 1.5, 8, BLACK).rect(129, 96, 1.5, 8, BLACK).rect(120, 66, 9, 7, CREAM).text(121, 67, '12', BLACK);
// A sun, for anybody who has forgotten.
c.pool(112, 34, 14, 28, 1).oval(111.5, 36, 3, 6, BLACK).oval(111.5, 36, 2.5, 5, YELLOW).speck(110.5, 35, BLACK).speck(113, 35, BLACK).rect(111, 38, 2, 1, BLACK);
for (const [dx, dy] of [[0, -9], [0, 9], [-4.5, 0], [4.5, 0], [-3, -7], [3.5, -7], [-3, 7], [3.5, 7]]) c.speck(111.5 + dx, 36 + dy, AMBER);
// Socks.
c.oval(147.5, 84, 7, 18, BLACK).oval(147.5, 84, 6.5, 17, TAN).oval(145, 80, 3, 9, CREAM).rect(142, 60, 12, 8, BLACK).rect(142.5, 61, 11, 5, WOOD).rect(144, 55, 3, 8, RED).rect(149, 56, 3, 7, WHITE).rect(149, 58, 3, 1, BLUE).text(141.5, 84, 'SOX', UMBER);
export const image = c.toImage();
