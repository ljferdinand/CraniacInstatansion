/** The study: 320 by 136. Thirty years of dictation. */
import { AMBER, BLACK, BRICK, BROWN, CREAM, DARK, GREEN, INK, LIGHT, MAROON, MID, MIDNIGHT, MOSS, NAVY, PINE, RED, SILVER, TEAL, UMBER, WHITE, WOOD } from '../../palette.ts';
import { door, glow, room, rug } from './house.ts';

const c = room(160, [UMBER, BROWN, UMBER], MOSS);
rug(c, 62, 110, 84, 18, MOSS, AMBER);
door(c, 4, 104, undefined, 'OUT');
// Blackboard, every inch of it orders.
c.rect(30, 14, 40, 46, BLACK).rect(31, 15, 38, 44, WOOD).rect(33, 18, 34, 37, PINE).grain(33, 18, 34, 37, 9, 1).text(35, 20, 'ORDERS', WHITE);
for (let y = 29; y < 53; y += 4) c.rect(35, y, 12 + ((y * 7) % 17), 1, y % 3 ? LIGHT : SILVER);
c.rect(33, 57, 20, 1, WHITE).rect(40, 60, 1, 40, BLACK).rect(60, 60, 1, 40, BLACK);
// Shelves of the minutes.
c.rect(34, 68, 32, 34, BLACK);
for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) c.rect(35.5 + i * 3.3, 71 + r * 16, 3, 12, [MAROON, TEAL, BRICK, MOSS, DARK][(i * 3 + r) % 5]).shade(35.5 + i * 3.3, 71 + r * 16, 0.5, 12, 1).rect(36 + i * 3.3, 74 + r * 16, 1.5, 2, AMBER);
c.rect(34, 84, 32, 2, WOOD).rect(34, 100, 32, 2, WOOD);
// The speaking tube.
c.rect(86, 0, 3, 40, BLACK).ramp(86.5, 0, 2, 40, [AMBER, BRICK]).oval(87, 44, 6, 9, BLACK).oval(87, 44, 5, 8, AMBER).oval(87, 45, 3, 5, BLACK).speck(84, 38, CREAM);
// Desk, for a man to sit behind.
c.rect(92, 74, 46, 32, BLACK).ramp(93, 75, 44, 4, [WOOD, BROWN]).rect(93, 80, 44, 25, UMBER).bevel(93, 80, 44, 25);
for (const x of [95, 124]) for (const y of [83, 94]) c.rect(x, y, 11, 9, BLACK).rect(x + 0.5, y + 1, 10, 7, BROWN).bevel(x + 0.5, y + 1, 10, 7).rect(x + 4, y + 4, 3, 1, AMBER);
for (let k = 0; k < 6; k++) c.rect(122 + (k % 2), 72 - k * 2, 11, 2, k % 2 ? CREAM : WHITE).rect(122 + (k % 2), 73 - k * 2, 11, 0.5, MID);
c.rect(94, 66, 4, 8, BLACK).rect(94.5, 67, 3, 7, RED).rect(96, 58, 0.5, 9, WHITE).rect(99, 73, 9, 2, CREAM);
// A lamp with a green shade, and a telescope pointed at the floor.
c.rect(134, 66, 1, 8, AMBER).oval(134, 61, 5, 4, BLACK).oval(134, 61, 4, 3, GREEN).rect(130, 64, 9, 1, WHITE);
c.rect(142, 14, 14, 32, BLACK).ramp(143, 16, 12, 28, [NAVY, MIDNIGHT]).rect(148.5, 16, 1, 28, BLACK).speck(145, 22, WHITE).speck(152, 30, WHITE);
c.line(140, 58, 154, 78, BLACK, 5).line(141, 59, 155, 79, SILVER, 3).line(141, 59, 155, 79, WHITE, 0.5).line(148, 72, 143, 104, BLACK).line(148, 72, 148, 105, BLACK).line(148, 72, 155, 104, BLACK).rect(153, 78, 6, 6, INK);
glow(c, 132, 66, 28, 30);
c.shade(92, 106, 46, 3, -1);
export const image = c.toImage();
