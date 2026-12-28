/** The attic: 320 by 136, under a roof that leans in to listen. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, BROWN, CREAM, DARK, DUSK, GREEN, INK, LIGHT, MAROON, MID, MIDNIGHT, NAVY, PALE, PINK, PURPLE, SILVER, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { boards } from './house.ts';

const c = new Canvas(160, 136, UMBER);
c.ramp(0, 0, 160, 100, [BLACK, UMBER, BROWN, UMBER]);
for (let x = 0; x < 160; x += 9) c.rect(x, 0, 0.5, 100, BLACK).shade(x + 0.5, 0, 0.5, 100, 1);
for (let k = 0; k < 60; k++) c.rect(0, k, 60 - k, 1, k % 9 === 8 ? BLACK : INK).rect(100 + k, k, 60 - k, 1, k % 9 === 8 ? BLACK : INK);
c.line(60, 0, 0, 60, BLACK, 3).line(61, 0, 1, 60, WOOD, 1.5).line(99, 0, 159, 60, BLACK, 3).line(100, 0, 159, 59, WOOD, 1.5);
c.grain(0, 0, 160, 100, 13);
boards(c, 98, [UMBER, BROWN, BROWN, UMBER]);
// A round window with the moon in it.
c.oval(80, 24, 9, 17, BLACK).oval(80, 24, 8, 15, NAVY).oval(80, 24, 7, 13, MIDNIGHT).oval(83, 21, 3, 6, CREAM).rect(80, 9, 0.5, 31, BLACK).rect(72, 24, 17, 1, BLACK);
for (let j = 0; j < 58; j++) c.shade(62 - j * 0.35 + 8, 42 + j, 20 + j * 0.4, 1, j % 3 ? 1 : 0);
// The hatch down.
c.rect(4, 82, 22, 24, BLACK).ramp(6, 84, 18, 20, [AMBER, BRICK, BLACK]).rect(8, 72, 1.5, 34, WOOD).rect(20, 72, 1.5, 34, WOOD).rect(9, 78, 12, 1, WOOD).rect(9, 88, 12, 1, WOOD).rect(9, 98, 12, 1, WOOD);
// Trunk.
c.rect(36, 74, 28, 30, BLACK).ramp(37, 75, 26, 28, [MAROON, BRICK, MAROON]).bevel(37, 75, 26, 28).rect(36, 84, 28, 1, BLACK).rect(41, 75, 2, 28, WOOD).rect(57, 75, 2, 28, WOOD).rect(48, 82, 5, 6, BLACK).rect(49, 83, 3, 4, AMBER);
// Dollhouse: this house, with the lights on.
c.rect(78, 66, 26, 38, BLACK).rect(79, 67, 24, 36, PURPLE).bevel(79, 67, 24, 36);
for (let k = 0; k < 14; k++) c.rect(91 - k - 0.5, 53 + k, k * 2 + 1, 1, k % 4 === 3 ? BLACK : MAROON);
for (const [x, y, on] of [[82, 71, 1], [89, 71, 0], [96, 71, 1], [82, 84, 0], [96, 84, 1]]) c.rect(x, y, 5, 8, BLACK).rect(x + 0.5, y + 1, 4, 6, on ? YELLOW : NAVY).rect(x + 2, y + 1, 0.5, 6, BLACK);
c.rect(88.5, 86, 5, 17, BLACK).rect(89, 87, 4, 16, MAROON).speck(92, 95, AMBER);
// Wardrobe and a dress form with nobody in it.
c.rect(116, 36, 24, 68, BLACK).rect(117, 38, 22, 64, WOOD).bevel(117, 38, 22, 64).rect(128, 38, 0.5, 64, BLACK).rect(119, 42, 7, 24, BROWN).bevel(119, 42, 7, 24).rect(130, 42, 7, 24, BROWN).bevel(130, 42, 7, 24).rect(119, 72, 7, 26, BROWN).bevel(119, 72, 7, 26).rect(130, 72, 7, 26, BROWN).bevel(130, 72, 7, 26).rect(126, 68, 1, 3, AMBER).rect(129.5, 68, 1, 3, AMBER);
c.rect(149, 86, 1, 18, BLACK).rect(145, 103, 9, 2, BLACK).oval(149, 74, 4, 11, BLACK).oval(149, 74, 3, 10, PINK).rect(148, 60, 3, 4, BLACK).rect(147, 66, 1, 12, DUSK);
c.rect(29, 60, 5, 8, BLACK).rect(29.5, 61, 4, 6, DARK).rect(66, 90, 7, 14, BLACK).rect(66.5, 91, 6, 12, GREEN).rect(67, 95, 5, 3, PALE).speck(3, 5, LIGHT).speck(5, 8, SILVER).line(0, 14, 14, 0, MID, 0.5).line(0, 8, 8, 8, MID, 0.5).line(7, 0, 7, 12, MID, 0.5);
c.speck(40, 77, WHITE);

const trunkOpen = c.cut(36, 56, 28, 48);
trunkOpen.rect(0, 0, 28, 20, BLACK).ramp(1, 1, 26, 17, [BRICK, MAROON]).bevel(1, 1, 26, 17).rect(3, 4, 22, 12, PALE).grain(3, 4, 22, 12, 5).rect(0, 18, 28, 12, BLACK).rect(2, 20, 24, 9, INK);
export const image = c.toImage();
export const canvases = { trunkOpen };
export const parts = { trunkOpen: trunkOpen.toImage() };
