/** Gifts of the Sea: 320 by 136. Everything in it used to be out there. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DUSK, GREEN, INK, MOSS, NAVY, ORANGE, PALE, PINE, PINK, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { board, door, lampAt, room } from './town.ts';

const c = room(160, [MOSS, GREEN, MOSS], [WOOD, UMBER], [UMBER, WOOD, UMBER]);
door(c, 4, 104, [PINE, GREEN], 'OUT');
// Shelves of the sea, by the jar.
for (const y of [26, 50]) {
  for (let i = 0; i < 6; i++) {
    const x = 33 + i * 6;
    c.rect(x, y - 14, 5, 14, BLACK).ramp(x + 0.5, y - 12, 4, 11, [CYAN, i % 2 ? BLUE : TEAL]).rect(x + 0.5, y - 13, 4, 2, WOOD).rect(x + 1, y - 6, 3, 3, CREAM).speck(x + 1, y - 10, WHITE);
  }
  c.rect(31, y, 39, 3, BLACK).rect(31, y + 1, 39, 1, WOOD);
}
c.text(34, 57, 'THE SEA', CREAM);
// The rack of cards.
c.rect(146, 44, 1, 62, BLACK).rect(139, 104, 15, 3, BLACK);
for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) c.rect(139 + i * 8, 42 + r * 13, 7, 11, BLACK).ramp(139.5 + i * 8, 43 + r * 13, 6, 9, [[CYAN, BLUE], [ORANGE, PURPLE], [PALE, TEAL], [YELLOW, GREEN]][(r + i) % 4]).rect(141 + i * 8, 49 + r * 13, 3, 1, WHITE);
// The sign.
board(c, 78, 8, 40, 26).text(80, 11, 'ALL SALES', RED).text(88, 18, 'FINAL', RED).rect(82, 26, 32, 1, INK).rect(82, 28, 24, 1, INK);
// The counter, and what's on it.
c.rect(70, 68, 62, 36, BLACK).ramp(71, 74, 60, 29, [WOOD, UMBER]).rect(69, 67, 64, 6, BLACK).rect(69.5, 68, 63, 4, TAN).rect(69.5, 68, 63, 1, CREAM);
c.rect(76, 78, 50, 22, BLACK).ramp(77, 79, 48, 20, [NAVY, DUSK]);
for (let i = 0; i < 8; i++) c.oval(80 + i * 6, 91 + (i % 2) * 2, 1.5, 3, [PINK, CREAM, ORANGE, WHITE][i % 4]).speck(80 + i * 6, 89 + (i % 2) * 2, BRICK);
c.rect(116, 54, 14, 14, BLACK).rect(116.5, 55, 13, 12, AMBER).bevel(116.5, 55, 13, 12).rect(118, 50, 10, 6, BLACK).rect(119, 51, 8, 4, PALE).text(120, 60, '0', BLACK);
// A snow globe.
c.oval(77.5, 56, 4.5, 9, BLACK).oval(77.5, 56, 4, 8, CYAN).oval(77.5, 60, 3, 3, WHITE).rect(76, 54, 3, 5, BLACK).rect(76.5, 55, 2, 3, RED).speck(75, 51, WHITE).speck(79.5, 53, WHITE).speck(77, 50, WHITE).rect(74, 64, 8, 4, BLACK).rect(74.5, 65, 7, 2, WOOD);
c.rect(64, 100, 0.5, 1, SILVER);
lampAt(c, 72, 8);
export const image = c.toImage();
