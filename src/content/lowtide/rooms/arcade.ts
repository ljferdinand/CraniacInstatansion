/** The penny arcade: 320 by 136. All of it is switched on, and none of it is plugged in. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, DUSK, INK, MAROON, MID, MIDNIGHT, NAVY, ORANGE, PALE, PINK, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { board, door, room } from './town.ts';

const c = room(160, [MIDNIGHT, PURPLE, DUSK], [NAVY, MIDNIGHT], [MAROON, BRICK, MAROON]);
door(c, 4, 104, [DUSK, PURPLE], 'OUT');
for (let x = 2; x < 160; x += 5) c.rect(x, 6 + Math.round(3 * Math.abs(Math.sin(x / 10))), 1.5, 3, [RED, YELLOW, CYAN, ORANGE][x % 4]).speck(x, 6 + Math.round(3 * Math.abs(Math.sin(x / 10))), WHITE);
// The fortune teller: a glass case with a painted wooden owl in it, who has seen it all.
c.rect(32, 24, 26, 80, BLACK).ramp(33, 62, 24, 41, [RED, MAROON]).bevel(33, 62, 24, 41).rect(34, 34, 22, 26, BLACK).ramp(35, 35, 20, 24, [NAVY, DUSK]).rect(33, 25, 24, 8, AMBER).bevel(33, 25, 24, 8).text(36, 26, 'KNOWS', BLACK);
c.oval(44.5, 50, 6, 10, BLACK).oval(44.5, 50, 5.5, 9, WOOD).rect(40, 40, 2, 4, WOOD).rect(48, 40, 2, 4, WOOD).oval(42, 47, 2, 4, CREAM).oval(47, 47, 2, 4, CREAM).oval(42, 47, 0.5, 1, BLACK).oval(47, 47, 0.5, 1, BLACK).rect(44.5, 50, 1, 3, AMBER);
for (let y = 53; y < 58; y += 2) c.rect(42 + (y % 4), y, 5, 1, UMBER);
c.rect(40, 70, 10, 4, BLACK).rect(41, 71, 8, 1, SILVER).rect(38, 80, 14, 12, BLACK).rect(38.5, 81, 13, 10, CREAM).rect(40, 83, 10, 1, MID).rect(40, 86, 8, 1, MID);
// The photo booth. The curtain is shut.
c.rect(64, 20, 36, 84, BLACK).ramp(65, 21, 34, 82, [TEAL, BLUE]).bevel(65, 21, 34, 82).rect(66, 23, 32, 10, BLACK).text(70, 25, 'PHOTOS', YELLOW).rect(68, 36, 18, 50, BLACK);
for (let x = 69; x < 85; x += 2.5) c.ramp(x, 37, 2.5, 48, [RED, MAROON]).rect(x, 37, 0.5, 48, BLACK);
c.rect(68, 88, 18, 14, BLACK).ramp(69, 89, 16, 12, [INK, BLACK]).rect(73, 92, 8, 3, WOOD).rect(76, 95, 2, 7, MID);
c.rect(89, 38, 8, 34, BLACK);
for (let k = 0; k < 4; k++) c.rect(90, 40 + k * 8, 6, 7, PALE).oval(92.5, 43 + k * 8, 1, 2, [PINK, TAN, BRICK, INK][k]).rect(91, 45 + k * 8, 4, 2, [RED, BLUE, YELLOW, INK][k]);
c.rect(90, 80, 6, 10, BLACK).rect(91, 81, 4, 8, INK);
// The claw.
c.rect(106, 24, 28, 80, BLACK).ramp(107, 25, 26, 10, [YELLOW, ORANGE]).text(112, 27, 'GRAB', BLACK).rect(108, 38, 24, 34, BLACK).ramp(109, 39, 22, 32, [NAVY, TEAL]).ramp(107, 74, 26, 29, [ORANGE, BRICK]).bevel(107, 74, 26, 29);
c.rect(118, 38, 1, 12, SILVER).rect(115.5, 49, 6, 2, SILVER).line(115.5, 51, 117, 56, SILVER).line(121, 51, 119.5, 56, SILVER);
for (let i = 0; i < 9; i++) c.oval(111 + i * 2.4, 67 - (i % 3) * 2, 1.5, 3, [PINK, YELLOW, CYAN, RED, WHITE][i % 5]);
c.rect(110, 78, 3, 3, RED).rect(111, 75, 1, 4, BLACK).rect(122, 80, 8, 14, BLACK).rect(123, 82, 6, 11, INK);
// The gum machine, and a prize drawer under the counter.
c.oval(146, 44, 7, 13, BLACK).oval(146, 44, 6.5, 12, PALE);
for (let i = 0; i < 22; i++) c.rect(141 + ((i * 3) % 11), 42 + ((i * 5) % 12), 1.5, 3, [RED, YELLOW, CYAN, ORANGE, WHITE, PINK][i % 6]);
c.rect(140, 56, 13, 14, BLACK).rect(140.5, 57, 12, 12, RED).bevel(140.5, 57, 12, 12).rect(145, 61, 3, 5, SILVER).rect(138, 70, 18, 34, BLACK).ramp(138.5, 71, 17, 32, [WOOD, UMBER]).rect(140, 76, 14, 14, BLACK).rect(140.5, 77, 13, 12, TAN).bevel(140.5, 77, 13, 12).rect(145, 82, 4, 2, AMBER);
board(c, 139, 14, 16, 14).text(141, 17, 'WIN', RED);
c.pool(82, 110, 70, 14, 1).rect(0, 100, 0.5, 1, DARK);
export const image = c.toImage();
