/** The Chowder House: 320 by 136. */
import { BLACK, BRICK, CREAM, CYAN, DARK, INK, LIGHT, MAROON, MID, PALE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { board, door, lampAt, porthole, room } from './town.ts';

const c = room(160, [TAN, CREAM, TAN], [BRICK, MAROON], [UMBER, WOOD, UMBER]);
door(c, 4, 104, [MAROON, RED], 'OUT', MAROON);
// The menu.
board(c, 32, 8, 34, 42, INK).text(37, 11, 'TODAY', WHITE).rect(35, 18, 28, 1, MID).text(35, 21, 'CHOWDER', YELLOW).text(35, 29, 'CLAM.', PALE).rect(34.5, 31, 19, 1, RED).text(35, 37, 'WAIT', PALE);
for (const x of [38, 58]) c.oval(x, 45, 2, 1, x === 38 ? CYAN : PALE);
porthole(c, 128, 26, 16);
// The counter, with stools nobody has pushed in.
c.rect(54, 68, 66, 36, BLACK).ramp(55, 74, 64, 29, [RED, MAROON]).rect(53, 67, 68, 6, BLACK).ramp(53.5, 68, 67, 4, [WHITE, SILVER]);
for (let x = 58; x < 118; x += 10) c.rect(x, 78, 7, 21, BLACK).rect(x + 0.5, 79, 6, 19, BRICK).bevel(x + 0.5, 79, 6, 19);
// The pot. It is much too big for the stove, and there is no stove.
c.rect(90, 40, 22, 28, BLACK).ramp(91, 42, 20, 25, [SILVER, MID, DARK]).bevel(91, 42, 20, 25).rect(88, 46, 3, 6, BLACK).rect(111, 46, 3, 6, BLACK).oval(100.5, 41, 11, 3, BLACK).oval(100.5, 41, 10, 2, CREAM).rect(104, 24, 1, 17, SILVER);
for (let i = 0; i < 6; i++) c.speck(97 + ((i * 5) % 8), 36 - i * 4, WHITE).speck(101 + ((i * 3) % 6), 34 - i * 4, SILVER);
c.rect(58, 58, 5, 9, BLACK).rect(58.5, 59, 4, 8, YELLOW).rect(59.5, 55, 2, 3, BLACK).rect(66, 62, 8, 5, BLACK).rect(66.5, 63, 7, 3, WHITE);
// The ice chest.
c.rect(130, 66, 26, 38, BLACK).ramp(130.5, 74, 25, 29, [WHITE, PALE, LIGHT]).rect(130, 66, 26, 7, BLACK).rect(130.5, 67, 25, 5, SILVER).bevel(130.5, 67, 25, 5).rect(141, 73, 4, 3, DARK).text(137, 84, 'ICE', TEAL);
lampAt(c, 78, 10);
const iceOpen = c.cut(128, 48, 32, 56);
iceOpen.rect(2, 2, 26, 17, BLACK).rect(2.5, 3, 25, 15, SILVER).bevel(2.5, 3, 25, 15).rect(2, 19, 26, 9, BLACK).ramp(3, 20, 24, 8, [CYAN, WHITE]);
for (let i = 0; i < 9; i++) iceOpen.rect(4 + ((i * 7) % 21), 21 + (i % 3) * 2, 2, 2, i % 2 ? WHITE : PALE);
export const canvases = { iceOpen };
export const image = c.toImage();
export const parts = { iceOpen: iceOpen.toImage() };
