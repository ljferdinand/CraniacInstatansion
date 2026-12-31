/** The harbor floor: 640 by 136. A week ago it was forty feet down. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, MOSS, NAVY, PALE, PINE, PINK, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, shadow,
} from '../../palette.ts';
import { board, haze } from './town.ts';

/** Mud close by, with ripples in it that the water left. */
export function mud(c: Canvas, y: number): Canvas {
  c.ramp(0, y, c.w, 136 - y, [PINE, INK, DARK, UMBER, INK]).grain(0, y, c.w, 136 - y, 5).grain(0, y, c.w, 136 - y, 11, 1);
  for (let r = 0, at = y + 3; at < 136; at += 3 + r, r++) for (let x = (r * 17) % 11; x < c.w; x += 11 + (r % 3) * 5) c.rect(x, at, 5 + r, 1, r % 2 ? MID : TEAL).rect(x + 1, at + 1, 4 + r, 1, BLACK);
  return c;
}
export const weed = (c: Canvas, x: number, base: number, h: number, color = MOSS): Canvas => {
  for (let k = 0; k < h; k++) c.rect(x + Math.round(3 * Math.sin(k / 5 + x)) / 2, base - k, k > h - 4 ? 0.5 : 1.5, 1, k % 5 === 4 ? BLACK : color);
  return c;
};

const c = haze(new Canvas(320, 136, BLACK), 74);
for (let x = 0; x < 320; x += 0.5) c.rect(x, 70 - Math.round(4 * Math.sin(x / 13) + 2 * Math.sin(x / 4)), 0.5, 30, PINE);
mud(c, 74);
// The pier, from below, and the ladder down.
for (const x of [0, 22]) c.rect(x, 0, 5, 106, BLACK).ramp(x + 0.5, 0, 4, 105, [UMBER, WOOD, PINE]).grain(x, 40, 5, 64, 3, 1);
c.rect(0, 0, 30, 8, BLACK).rect(0, 1, 30, 5, WOOD).rect(8, 6, 1.5, 98, BLACK).rect(8.5, 6, 0.5, 98, SILVER).rect(18, 6, 1.5, 98, BLACK).rect(18.5, 6, 0.5, 98, SILVER);
for (let y = 12; y < 104; y += 8) c.rect(8, y, 11, 2, BLACK).rect(8.5, y, 10, 1, LIGHT);
// The ferry, sitting down.
for (let y = 0; y < 104; y++) {
  const [l, r] = [30 + Math.round((y / 104) ** 2 * 14), 114 - Math.round((y / 104) ** 3 * 18)];
  c.rect(l, y, r - l, 1, y % 13 === 12 ? BLACK : y < 22 ? WHITE : y < 27 ? RED : y < 66 ? NAVY : MAROON).rect(l, y, 0.5, 1, BLACK).rect(r, y, 0.5, 1, BLACK).shade(r - 14, y, 14, 1, -1).shade(l + 1, y, 3, 1, 1);
}
c.text(48, 15, 'PERSEVERANCE', NAVY).grain(30, 60, 86, 44, 5).pool(72, 104, 50, 8, -1);
for (let i = 0; i < 26; i++) c.oval(46 + ((i * 17) % 60), 78 + ((i * 11) % 24), 1, 2, i % 3 ? SILVER : TAN).speck(46 + ((i * 17) % 60), 78 + ((i * 11) % 24), BLACK);
const whole = c.cut(68, 48, 20, 40);
c.oval(76, 68, 6, 12, BLACK).oval(76, 68, 5.5, 10, INK).line(70, 58, 68, 52, BLACK).line(82, 78, 86, 84, BLACK).line(81, 58, 85, 53, BLACK);
// A sandwich. It is on a string, and the string goes up.
c.rect(126, 0, 0.5, 48, SILVER).rect(122, 48, 9, 9, BLACK).rect(122.5, 49, 8, 2, TAN).rect(122.5, 51, 8, 1, GREEN).rect(122.5, 52, 8, 1, PINK).rect(122.5, 53, 8, 3, TAN).rect(126, 46, 1, 3, AMBER);
// A pool the sea forgot. It is very still.
c.oval(138, 113, 14, 6, BLACK).oval(138, 113, 13, 5, NAVY).oval(138, 112, 11, 3, BLUE).rect(130, 111, 5, 1, PALE).rect(138, 113, 7, 1, CYAN);
// A sea chest.
const chest = (d: Canvas, x: number, y: number) => d.rect(x, y, 24, 24, BLACK).ramp(x + 0.5, y + 1, 23, 22, [WOOD, UMBER]).rect(x, y + 9, 24, 2, BLACK).rect(x + 3, y, 2, 24, MID).rect(x + 19, y, 2, 24, MID).rect(x + 10, y + 7, 4, 7, BLACK).rect(x + 10.5, y + 8, 3, 5, AMBER);
chest(c, 156, 80).shade(156, 104, 24, 3, -1);
weed(weed(weed(c, 150, 106, 16), 118, 104, 22), 184, 104, 12);
// A rowboat, tied to nothing much.
for (let j = 0; j < 22; j++) c.rect(236 + j * 0.35, 82 + j, 34 - j * 0.7, 1, j < 1 || j === 21 ? BLACK : j < 4 ? CREAM : j % 7 === 6 ? BLACK : TEAL).speck(236 + j * 0.35, 82 + j, BLACK).speck(269.5 - j * 0.35, 82 + j, BLACK);
c.rect(243, 80, 20, 3, BLACK).rect(243.5, 81, 19, 1, WOOD).line(270, 84, 282, 100, TAN).rect(281, 98, 3, 9, BLACK).pool(253, 105, 20, 4, -1);
// Where the mud turns serious.
c.rect(289, 84, 2, 24, BLACK).rect(289.5, 84, 0.5, 24, WOOD);
board(c, 279, 60, 22, 25).text(281, 63, 'DEEP', RED).text(283, 71, 'MUD', RED).rect(281, 79, 18, 1, BLACK);
for (let y = 104; y < 136; y++) for (let x = 296 - (y - 104) * 0.5; x < 320; x += 0.5) if (Math.sin(x / 2.5 + y) + Math.sin(y / 1.7 + x / 5) > 0.2) c.speck(x, y, (x * 2 + y) % 5 ? UMBER : BLACK);
c.rect(300, 78, 20, 26, BLACK).ramp(300, 79, 20, 25, [INK, UMBER, BLACK]).oval(308, 90, 3, 2, TEAL).oval(314, 98, 4, 2, TEAL);
weed(weed(c, 232, 105, 20, GREEN), 274, 106, 14);
for (const [x, y] of [[190, 118], [92, 124], [228, 124]]) c.rect(x, y, 3, 2, BRICK).speck(x, y - 1, BRICK).speck(x + 2.5, y - 1, BRICK).speck(x + 1, y, WHITE);
shadow(c, 14, 106, 14);
export const image = c.toImage();
const chestOpen = c.cut(152, 56, 32, 48);
chestOpen.rect(4, 4, 24, 20, BLACK).rect(4.5, 5, 23, 18, WOOD).bevel(4.5, 5, 23, 18).rect(7, 4, 2, 20, MID).rect(23, 4, 2, 20, MID).rect(4, 24, 24, 11, BLACK).ramp(5, 25, 22, 9, [INK, NAVY]);
const mended = whole;
mended.rect(1, 8, 15, 26, BLACK).rect(1.5, 9, 14, 24, TAN).bevel(1.5, 9, 14, 24).line(2, 10, 14, 31, WOOD, 2).line(14, 10, 2, 31, WOOD, 2);
/** Something to walk on, all the way out. */
const path = c.cut(296, 72, 24, 64);
for (let i = 0; i < 6; i++) path.rect(1 + i * 2.6, 56 - i * 9, 9 - i, 5, BLACK).rect(1.5 + i * 2.6, 57 - i * 9, 8 - i, 3, i % 2 ? SILVER : WHITE);
export const canvases = { chestOpen };
export const parts = { chestOpen: chestOpen.toImage(), mended: mended.toImage(), path: path.toImage() };
