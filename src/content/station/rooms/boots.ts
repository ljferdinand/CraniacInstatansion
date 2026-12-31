/** The boot room: 320 by 136. The last warm place, and only just. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, DARK, GREEN, INK, LIGHT, MID, MIDNIGHT, NAVY, ORANGE, PALE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { bulb, card, hatchway, hut } from './base.ts';

const c = hut(160, [TEAL, PALE, TEAL], [DARK, INK], [LIGHT, MID]);
hatchway(c, 4, [BLUE, MID], 'HALL');
/** One locker, half the height of the wall. */
const locker = (x: number, y: number, w: number, h: number, color: number) => {
  c.rect(x, y, w, h, BLACK).rect(x + 0.5, y + 1, w - 0.5, h - 1, color).bevel(x + 0.5, y + 1, w - 0.5, h - 1);
  for (let k = 0; k < 3; k++) c.rect(x + 1.5, y + 4 + k * 2, w - 3, 1, BLACK);
  c.rect(x + w - 2, y + (h >> 1), 1, 4, SILVER);
};
for (let i = 0; i < 11; i++) {
  const [x, y] = [28 + (i % 6) * 6.6, i < 6 ? 16 : 60];
  locker(x, y, 6.6, 44, [BLUE, BLUE, NAVY][i % 3]);
  c.rect(x + 1.5, y + 13, 3.5, 5, CREAM).speck(x + 2, y + 13, BLACK).speck(x + 4, y + 13, BLACK).rect(x + 2, y + 15, 2.5, 2, i % 2 ? ORANGE : MID);
}
c.rect(61, 60, 7, 44, BLACK).rect(61.5, 62, 6, 41, INK);
// Boots, in with them, dripping.
for (const x of [62, 65]) c.rect(x, 90, 2.5, 10, BLACK).rect(x + 0.5, 91, 1.5, 7, BRICK).rect(x, 98, 3, 4, BLACK);
locker(68, 16, 12, 88, MID);
c.text(70.5, 36, '12', BLACK).pool(74, 103, 7, 4, 1).rect(71, 104, 6, 2, PALE).speck(73, 99, PALE);
// Everything in it has been counted twice.
card(c, 84, 8, 28, 16).text(87, 11, 'COUNT', RED);
c.rect(84, 26, 28, 78, BLACK).ramp(84.5, 27, 27, 76, [INK, BLACK]);
for (const y of [44, 64, 84]) c.rect(84.5, y, 27, 2, WOOD);
for (let i = 0; i < 7; i++) c.rect(86 + i * 3.6, 34, 3, 10, BLACK).rect(86.5 + i * 3.6, 35, 2, 9, [RED, GREEN, AMBER][i % 3]).rect(86.5 + i * 3.6, 38, 2, 3, CREAM);
for (let i = 0; i < 5; i++) c.rect(86 + i * 5, 88, 4, 14, BLACK).rect(86.5 + i * 5, 89, 3, 13, i % 2 ? TAN : LIGHT);
for (let i = 0; i < 3; i++) c.rect(101 + i * 3.4, 54, 3, 10, BLACK).rect(101.5 + i * 3.4, 55, 2, 9, SILVER);
const wire = (d: typeof c, x: number, y: number, w: number, h: number) => { for (let j = 0; j < h; j++) for (let i = 0; i < w * 2; i++) if ((i + j) % 8 === 0 || (i - j + 800) % 8 === 0) d.speck(x + i / 2, y + j, LIGHT); return d; };
const cage = c.cut(84, 24, 28, 80);
wire(c, 84.5, 27, 27, 76);
c.frame(84, 26, 28, 78, MID).rect(97.5, 26, 1, 78, MID).rect(100, 60, 3, 7, BLACK).rect(100.5, 61, 2, 5, AMBER);
/** Left unlocked, for once. */
wire(cage, 14, 3, 13, 76).frame(0, 2, 28, 78, MID).rect(13.5, 2, 1, 78, MID).rect(0, 2, 2, 78, SILVER);
// A parka that stands up by itself.
c.rect(121, 20, 6, 3, BLACK).rect(121, 20, 6, 1, SILVER).oval(123.5, 32, 5, 9, BLACK).oval(123.5, 32, 4.5, 8, TAN).oval(123.5, 33, 3, 6, BLACK).rect(116, 40, 16, 50, BLACK).ramp(116.5, 41, 15, 48, [ORANGE, RED]).bevel(116.5, 41, 15, 48).rect(123.5, 41, 0.5, 48, YELLOW).rect(118, 66, 5, 9, BLACK).rect(118.5, 67, 4, 7, RED).rect(125, 66, 5, 9, BLACK).rect(125.5, 67, 4, 7, RED).rect(120, 90, 3, 6, BLACK).rect(125, 90, 3, 6, BLACK);
// The door.
c.rect(136, 16, 24, 88, BLACK).rect(136.5, 17, 23, 86, YELLOW);
for (let y = 17; y < 103; y += 8) c.rect(136.5, y, 23, 4, INK);
c.rect(139, 22, 21, 82, BLACK).ramp(139.5, 23, 20, 80, [SILVER, LIGHT, MID]).bevel(139.5, 23, 20, 80).oval(149.5, 40, 4.5, 9, BLACK).oval(149.5, 40, 3.5, 7, MIDNIGHT).speck(148, 37, WHITE).speck(151, 42, WHITE).oval(149.5, 70, 6, 12, BLACK).oval(149.5, 70, 5.5, 11, RED).oval(149.5, 70, 3.5, 7, LIGHT).rect(149, 58, 1.5, 24, BLACK).rect(144, 69, 12, 3, BLACK).oval(149.5, 70, 1, 2, YELLOW);
for (let x = 139; x < 160; x += 1.5) c.rect(x, 100 - ((x * 7) % 5), 1.5, 4 + ((x * 7) % 5), WHITE);
bulb(c, 82, 8, 24); bulb(c, 132, 8, 14);
const lockerOpen = c.cut(68, 16, 12, 88);
lockerOpen.rect(1, 2, 11, 86, BLACK).ramp(1.5, 3, 10, 84, [INK, BLACK]).rect(0, 0, 2.5, 88, BLACK).rect(0.5, 1, 1.5, 86, LIGHT).rect(6.5, 10, 0.5, 14, CREAM).line(6.5, 24, 4.5, 30, CREAM, 0.5).line(6.5, 24, 9, 30, CREAM, 0.5);
// Gray, from here. Whoever looks says what color they are.
for (const x of [3.5, 8]) lockerOpen.rect(x, 30, 3, 9, BLACK).rect(x + 0.5, 31, 2, 7, LIGHT).rect(x + 0.5, 31, 2, 2, WHITE).speck(x + 1, 43, PALE).speck(x + 1, 52, PALE);
export const image = c.toImage();
export const canvases = { cage };
export const parts = { cage: cage.toImage(), lockerOpen: lockerOpen.toImage() };
