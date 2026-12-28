/** Outside: 480 by 136. The house, and a last chance to go home. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, CREAM, DARK, DUSK, INK, LIGHT, MAROON, MID, MIDNIGHT, MOSS, NAVY, PINE, PURPLE, RED, SILVER, UMBER, WHITE, WOOD, sky } from '../../palette.ts';
import { door, paper } from './house.ts';

const c = sky(new Canvas(240, 136, BLACK), 100);
// A moon, and a hill with one tree that gave up.
c.oval(24, 22, 6, 12, CREAM).pool(24, 22, 14, 26, 1).oval(22, 19, 1, 2, SILVER).oval(26, 27, 1, 2, SILVER);
for (let x = 0; x < 240; x += 0.5) c.rect(x, 84 - Math.round(7 * Math.sin(x / 38 + 1) + 2 * Math.sin(x / 5)), 0.5, 26, BLACK);
c.line(50, 98, 48, 46, BLACK, 2).line(49, 66, 38, 50, BLACK).line(38, 50, 35, 40, BLACK).line(49, 60, 59, 44, BLACK).line(59, 44, 58, 35, BLACK).line(48, 48, 45, 36, BLACK).line(43, 57, 34, 56, BLACK);
// Grass and a path that has seen people arrive.
c.ramp(0, 98, 240, 38, [BLACK, PINE, MOSS, PINE]).grain(0, 98, 240, 38, 5).grain(0, 100, 240, 36, 11, 1);
for (let j = 0; j < 30; j++) c.rect(100 - j * 1.6, 106 + j, 28 + j * 1.4, 1, j % 7 === 6 ? DARK : MID);
c.grain(50, 106, 90, 30, 7);

// The house front.
c.rect(62, 0, 150, 100, BLACK).ramp(63, 0, 148, 99, [DUSK, PURPLE, DUSK, DUSK, MIDNIGHT]);
for (let y = 5; y < 99; y += 6) c.rect(63, y, 148, 1, NAVY).shade(63, y + 1, 148, 1, 1);
c.grain(63, 0, 148, 99, 23);
// Porch roof on two posts.
c.rect(74, 14, 82, 12, BLACK).ramp(75, 15, 80, 9, [MAROON, BRICK, MAROON]).shade(76, 26, 78, 5, -1);
for (let x = 76; x < 154; x += 4) c.rect(x, 15, 0.5, 9, BLACK);
for (const x of [76, 149]) c.rect(x, 26, 5, 76, BLACK).rect(x + 1, 26, 3, 75, SILVER).rect(x + 3, 26, 1, 75, MID).rect(x - 1, 26, 7, 4, BLACK).rect(x, 27, 5, 2, LIGHT);
c.rect(72, 100, 86, 6, BLACK).ramp(73, 101, 84, 4, [LIGHT, MID]);
door(c, 101, 102, [MAROON, WOOD]);
c.oval(111, 54, 2, 4, BLACK).oval(111, 54, 1, 2, AMBER).rect(97, 103, 28, 4, BLACK).rect(98, 104, 26, 2, UMBER);
// Doorbell, alarm.
c.rect(129, 56, 6, 14, BLACK).rect(130, 57, 4, 12, AMBER).bevel(130, 57, 4, 12).oval(131.5, 62, 1, 2, WHITE);
c.rect(68, 40, 7, 22, BLACK).rect(68.5, 41, 6, 20, RED).bevel(68.5, 41, 6, 20).oval(71, 49, 1, 3, CREAM).rect(69, 55, 5, 4, CREAM);
// Windows. In one, a lamp and somebody setting a table.
const lit = (x: number, y: number, w: number, h: number, on: boolean) => {
  c.rect(x, y, w, h, BLACK).ramp(x + 1, y + 2, w - 2, h - 4, on ? [AMBER, CREAM, AMBER] : [NAVY, BLACK]).rect(x + w / 2 - 0.5, y, 1, h, BLACK).rect(x, y + (h >> 1), w, 1, BLACK).rect(x - 1, y + h, w + 2, 3, WOOD).rect(x - 1, y + h + 2, w + 2, 1, BLACK);
};
lit(164, 36, 32, 40, true);
c.oval(185, 53, 2, 5, UMBER).rect(182, 58, 7, 17, UMBER).rect(181, 62, 3, 2, UMBER).rect(180, 34, 0.5, 5, BLACK);
lit(200, 36, 8, 34, false);
c.pool(180, 104, 26, 10, 1).pool(111, 104, 20, 8, 1);
// Mailbox.
c.rect(24, 76, 3, 30, BLACK).rect(25, 76, 1, 30, WOOD).rect(19, 62, 14, 15, BLACK).ramp(20, 63, 12, 13, [LIGHT, MID, DARK]).oval(31, 70, 1, 5, BLACK).rect(20, 60, 1.5, 6, RED).text(20, 68, 'DR', CREAM);
// The way round to the yard, and a hedge nobody trims.
for (let x = 210; x < 240; x += 0.5) c.rect(x, 74 + Math.round(3 * Math.sin(x / 2) + 2 * Math.sin(x * 1.7)), 0.5, 26, BLACK).rect(x, 76 + Math.round(3 * Math.sin(x / 2) + 2 * Math.sin(x * 1.7)), 0.5, 4, PINE);
c.rect(221, 72, 12, 32, BLACK).ramp(222, 73, 10, 31, [MIDNIGHT, INK]).rect(222, 88, 10, 1, WOOD).rect(222, 98, 10, 1, WOOD).rect(226, 74, 1, 30, WOOD);
for (let j = 0; j < 26; j++) c.rect(222 - j, 104 + j, 12, 1, j % 6 === 5 ? MOSS : UMBER);
// Way home.
paper(c, 2, 78, 11, 10).text(4, 80, 'HO', BLACK).rect(6, 88, 2, 16, WOOD);

const open = c.cut(16, 56, 20, 24);
open.rect(3, 7, 14, 13, BLACK).rect(4, 8, 12, 11, INK).rect(4, 19, 13, 3, LIGHT).rect(4, 21, 13, 1, BLACK);
export const image = c.toImage();
export const canvas = c;
export const parts = { mailOpen: open.toImage() };
