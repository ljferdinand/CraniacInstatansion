/** Upstairs: 480 by 136. One of the doors wasn't there this morning. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, DARK, DUSK, INK, LIGHT, MAROON, MID, MIDNIGHT, NAVY, SILVER, TEAL, UMBER, WHITE, WOOD } from '../../palette.ts';
import { door, glow, room, rug } from './house.ts';

const c = room(240, [MIDNIGHT, DUSK, MIDNIGHT], BLUE);
rug(c, 34, 108, 196, 18, MAROON, TEAL);
// The top of the stairs.
c.rect(2, 60, 30, 46, BLACK);
for (let k = 0; k < 7; k++) c.rect(3 + k * 4, 76 + k * 4, 4, 30 - k * 4, k % 2 ? WOOD : UMBER).rect(3 + k * 4, 76 + k * 4, 4, 1, AMBER);
c.rect(1, 48, 32, 3, BLACK).rect(1, 49, 32, 1, WOOD);
for (let x = 3; x < 32; x += 5) c.rect(x, 51, 1, 24, BLACK).rect(x + 0.5, 51, 0.5, 24, WOOD);
// The frame she lives in, hung by somebody in a hurry.
for (let j = 0; j < 46; j++) c.rect(41 + (j - 23) * 0.07, 15 + j, 22, 1, j < 1 || j > 44 ? BLACK : AMBER).rect(44 + (j - 23) * 0.07, 15 + j, 16, 1, j > 4 && j < 41 ? NAVY : AMBER);
c.rect(52, 6, 0.5, 9, BLACK).grain(41, 15, 22, 46, 13);
const straight = c.cut(40, 8, 24, 56);
straight.rect(0, 5, 24, 51, DUSK).rect(1, 7, 22, 47, BLACK).rect(1.5, 8, 21, 45, AMBER).bevel(1.5, 8, 21, 45).rect(4, 12, 16, 37, BLACK).rect(4.5, 13, 15, 35, NAVY);
// Laundry chute.
c.rect(72, 54, 16, 26, BLACK).ramp(73, 55, 14, 24, [SILVER, LIGHT, MID]).bevel(73, 55, 14, 24).rect(74, 62, 12, 15, BLACK).ramp(74.5, 63, 11, 13, [INK, BLACK]).rect(77, 59, 6, 2, BLACK).text(74, 47, 'DIRT', LIGHT);
// Linen closet, then two bedrooms' worth of doors.
door(c, 96, 104, [CREAM, WHITE]);
c.text(98, 24, 'LINEN', LIGHT);
door(c, 124, 104, [TEAL, WOOD]);
for (const [x, y] of [[128, 50], [133, 54], [130, 58], [137, 49]]) c.oval(x, y, 1, 2, AMBER).rect(x, y + 2, 0.5, 1, BLACK);
door(c, 152, 104, [UMBER, WOOD]);
c.rect(157, 46, 11, 9, BLACK).rect(158, 47, 9, 7, CREAM).text(159, 48, 'SH', BLACK);
// The other door. Narrower than a door, and the light under it is moving.
c.rect(181, 42, 11, 62, BLACK).ramp(182, 44, 9, 58, [INK, DARK, INK]).rect(188, 72, 1, 3, SILVER).rect(182, 101, 9, 2, BRICK).pool(186, 106, 8, 5, 1);
// Attic ladder.
c.rect(205, 0, 24, 6, BLACK).rect(209, 0, 2, 104, BLACK).rect(221, 0, 2, 104, BLACK).rect(209.5, 0, 0.5, 104, WOOD).rect(221.5, 0, 0.5, 104, WOOD);
for (let y = 8; y < 104; y += 11) c.rect(210, y, 12, 3, BLACK).rect(210, y, 12, 1, WOOD);
c.rect(118, 36, 3, 6, BLACK).oval(119, 33, 2, 5, AMBER).oval(119, 33, 1, 3, WHITE);
glow(c, 119, 36, 20, 34);
export const image = c.toImage();
export const canvas = c;
export const parts = { straight: straight.toImage() };
