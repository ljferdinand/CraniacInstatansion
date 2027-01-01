/** The Computer Barn, December 31, 1987: 320 by 136. Everything in it is brown, and the most exciting thing in the world. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, CYAN, DARK, GREEN, INK, MAROON, MID, NAVY, ORANGE, PALE, RED, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';

const c = new Canvas(160, 136, BLACK);
c.ramp(0, 0, 160, 104, [WOOD, BROWN, WOOD]);
for (let x = 0; x < 160; x += 10) c.rect(x, 0, 0.5, 104, BLACK).shade(x + 0.5, 0, 0.5, 104, 1);
c.grain(0, 0, 160, 104, 9).rect(0, 0, 160, 5, BLACK).rect(0, 1, 160, 3, UMBER);
for (const x of [30, 80, 130]) c.rect(x - 9, 5, 18, 3, BLACK).rect(x - 8.5, 5, 17, 2, WHITE).pool(x, 14, 24, 30, 1);
c.ramp(0, 104, 160, 32, [ORANGE, BRICK, MAROON]);
for (let y = 104; y < 136; y += 4) for (let x = (y % 8) / 2; x < 160; x += 4) c.speck(x, y, BROWN).speck(x + 1, y + 1, BLACK);
c.rect(0, 103, 160, 1, BLACK);
// Shelves: thirty-eight thousand bytes at a time.
c.rect(4, 24, 56, 80, BLACK).rect(5, 25, 54, 79, UMBER);
for (const y of [48, 74, 100]) c.rect(4, y, 56, 4, BLACK).rect(4.5, y + 1, 55, 2, WOOD);
for (let i = 0; i < 13; i++) {
  const [col, h] = [[RED, BLUE, GREEN, YELLOW, PALE, ORANGE, CYAN][i % 7], 13 + ((i * 5) % 7)];
  c.rect(6 + i * 4, 48 - h, 3.5, h, BLACK).rect(6.5 + i * 4, 49 - h, 2.5, h - 1, col).rect(6.5 + i * 4, 52 - h, 2.5, 3, i % 2 ? WHITE : BLACK);
}
for (const x of [7, 25, 43]) c.rect(x, 56, 14, 18, BLACK).rect(x + 0.5, 57, 13, 12, TAN).bevel(x + 0.5, 57, 13, 12).rect(x + 2, 59, 8, 8, BLACK).rect(x + 2.5, 60, 7, 6, x === 25 ? GREEN : NAVY).rect(x + 0.5, 70, 13, 4, CREAM).rect(x + 1.5, 71, 11, 1, DARK);
for (let i = 0; i < 9; i++) c.rect(7 + i * 5.5, 84, 4.5, 16, BLACK).rect(7.5 + i * 5.5, 85, 3.5, 14, i % 3 ? INK : BRICK).rect(8 + i * 5.5, 88, 2.5, 5, WHITE);
// The one. It's on its own table, with a card.
c.rect(68, 80, 28, 24, BLACK).ramp(68.5, 81, 27, 23, [TAN, WOOD]).rect(66, 78, 32, 4, BLACK).rect(66.5, 79, 31, 2, CREAM);
c.rect(71, 46, 20, 24, BLACK).rect(71.5, 47, 19, 22, TAN).bevel(71.5, 47, 19, 22).rect(73, 50, 14, 15, BLACK).ramp(73.5, 51, 13, 13, [BLUE, NAVY]).rect(75, 54, 9, 1, CYAN).rect(75, 57, 6, 1, CYAN).rect(75, 60, 1.5, 2, WHITE).rect(88, 52, 1.5, 3, BLACK).rect(88, 58, 1.5, 3, RED);
c.rect(69, 70, 25, 9, BLACK).ramp(69.5, 71, 24, 7, [CREAM, TAN]);
for (let y = 72; y < 77; y += 2) for (let x = 71; x < 92; x += 1.5) c.rect(x, y, 1, 1, BROWN);
c.text(74, 89, '299', BLACK);
// A sign, in letters off a computer printout.
c.rect(68, 9, 48, 22, BLACK).rect(68.5, 10, 47, 20, CREAM);
for (let y = 11; y < 30; y += 3) c.speck(69, y, MID).speck(114.5, y, MID);
c.text(74, 13, 'COMPUTER', NAVY, 1, 1).text(82, 21, 'BARN', RED, 1.5, 1);
// The door, with the parking lot in it, and somebody's mother's headlights.
c.rect(122, 24, 32, 80, BLACK).rect(122.5, 25, 31, 79, SILVER).rect(125, 28, 26, 76, BLACK).ramp(125.5, 29, 25, 50, [NAVY, NAVY, BLUE]).ramp(125.5, 79, 25, 24, [DARK, INK]);
for (let i = 0; i < 14; i++) c.speck(126 + ((i * 17) % 24), 31 + ((i * 7) % 30), i % 3 ? MID : WHITE);
c.rect(128, 78, 19, 11, BLACK).rect(131, 71, 13, 8, BLACK).rect(128.5, 79, 18, 8, MAROON).rect(132, 72, 11, 6, PALE).oval(130.5, 83, 1.5, 3, WHITE).oval(144, 83, 1.5, 3, WHITE).pool(130, 84, 8, 12, 1).pool(145, 84, 8, 12, 1).rect(130, 88, 3, 4, BLACK).rect(142, 88, 3, 4, BLACK);
c.rect(137.5, 28, 1, 76, BLACK).rect(134, 60, 2, 12, BLACK).rect(134.5, 61, 1, 10, AMBER).rect(127, 34, 9, 7, BLACK).rect(127.5, 35, 8, 5, RED);
c.text(126, 14, 'EXIT', RED).pool(138, 110, 16, 6, 1);
export const image = c.toImage();
