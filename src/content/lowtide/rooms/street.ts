/** Main Street, which is all of them: 480 by 136. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, DUSK, GREEN, INK, LIGHT, MAROON, MID, MOSS, NAVY, ORANGE, PALE, PINE, PURPLE, RED, SILVER, TEAL, WHITE, WOOD, YELLOW, shadow, signpost,
} from '../../palette.ts';
import { board, door, haze, siding } from './town.ts';

const c = haze(new Canvas(240, 136, BLACK), 100);
/** A shop: a front, a false gable to look taller, an awning, and a door. */
const shop = (x: number, w: number, top: number, wall: number[], roof: number) => {
  siding(c, x, top, w, 104 - top, wall);
  c.rect(x - 1.5, top - 5, w + 3, 6, BLACK).rect(x - 1, top - 4, w + 2, 4, roof).shade(x - 1, top - 1, w + 2, 1, -1);
};
const pane = (x: number, y: number, w: number, h: number) => c.rect(x, y, w, h, BLACK).ramp(x + 1, y + 1, w - 2, h - 2, [AMBER, CREAM, YELLOW]);
const awning = (x: number, y: number, w: number, a: number, b: number) => {
  for (let i = 0; i < w; i += 4) c.rect(x + i, y, 4, 8, BLACK).rect(x + i, y + 1, 4, 6, (i / 4) % 2 ? a : b).oval(x + i + 1.5, y + 8, 1.5, 2, (i / 4) % 2 ? a : b);
};
// Roofs behind, all leaning a little toward where the water was.
for (const [x, w, h] of [[20, 26, 74], [70, 34, 84], [120, 24, 78], [168, 38, 88], [214, 26, 72]]) { c.rect(x, 100 - h, w, h, NAVY); for (let k = 0; k < 12; k++) c.rect(x + w / 2 - k * w / 24, 88 - h + k, k * w / 12, 1, BLACK); c.rect(x + 5, 112 - h, 3, 6, AMBER); }
shop(30, 48, 18, [BRICK, MAROON, BRICK], CREAM);
shop(82, 58, 17, [LIGHT, SILVER, LIGHT], NAVY);
shop(144, 54, 11, [MOSS, GREEN, MOSS], CREAM);
shop(200, 33, 22, [PURPLE, DUSK, PURPLE], AMBER);
// The Chowder House.
door(c, 36, 104, [MAROON, RED]);
c.text(37, 22, 'CHOWDER', CREAM);
pane(58, 44, 17, 34);
c.oval(66, 66, 4, 6, BLACK).rect(61, 60, 11, 2, BLACK).oval(66, 66, 3.5, 5, MID);
for (let i = 0; i < 4; i++) c.speck(64 + (i % 2) * 2, 56 - i * 3, SILVER);
awning(57, 40, 20, RED, WHITE);
// The harbor office.
door(c, 92, 104, [NAVY, BLUE]);
c.text(85, 22, 'HARBOR OFFICE', NAVY);
board(c, 116, 40, 22, 38, WOOD);
for (const [x, y, w, h, col] of [[117.5, 43, 9, 13, CREAM], [128, 44, 8, 10, YELLOW], [119, 59, 7, 15, PALE], [127.5, 57, 9, 17, WHITE]]) { c.rect(x, y, w, h, col).shade(x, y + h - 1, w, 1, -1).speck(x + w / 2, y, RED); for (let k = 3; k < h - 2; k += 3) c.rect(x + 1, y + k, w - 2 - (k % 2), 1, DARK); }
// Gifts.
door(c, 148, 104, [PINE, GREEN]);
c.text(155, 15, 'GIFTS OF', CREAM).text(157, 23, 'THE SEA', CREAM);
pane(172, 46, 23, 32);
awning(171, 42, 25, GREEN, CREAM);
c.oval(177, 68, 2.5, 6, BLACK).oval(177, 68, 2, 5, CYAN).rect(175, 74, 5, 3, WOOD).oval(185, 69, 3, 5, BLACK).oval(185, 69, 2.5, 4, ORANGE).rect(190, 62, 3, 14, TEAL).rect(190.5, 60, 2, 2, BLACK);
// The arcade.
door(c, 204, 104, [DUSK, PURPLE]);
c.rect(201, 24, 31, 9, BLACK).text(205, 26, 'ARCADE', YELLOW);
for (let x = 202; x < 232; x += 3) c.speck(x, 24, x % 2 ? RED : YELLOW).speck(x, 32, x % 2 ? YELLOW : RED);
// The road, and what's on it.
c.ramp(0, 104, 240, 32, [MID, DARK, DARK, INK]).rect(0, 103, 240, 1, BLACK).grain(0, 104, 240, 32, 5).grain(0, 104, 240, 32, 13, 1);
for (let y = 108, r = 0; y < 136; y += 6 + r, r++) for (let x = (r % 2) * 6; x < 240; x += 12) c.rect(x, y, 12, 1, INK).rect(x, y, 0.5, 6 + r, INK);
c.pool(46, 108, 18, 8, 1).pool(102, 108, 18, 8, 1).pool(158, 108, 18, 8, 1).pool(214, 108, 18, 8, 1);
signpost(c, 1, 74, 'PIER', 108);
// A mailbox.
c.rect(20, 72, 9, 32, BLACK).oval(24, 73, 4, 6, BLACK).oval(24, 73, 3.5, 5, CYAN).ramp(20.5, 73, 8, 30, [CYAN, TEAL, BLUE]).rect(21.5, 79, 6, 2, BLACK).text(21, 86, '-', WHITE).rect(21, 90, 7, 1, WHITE).rect(20, 102, 2, 4, BLACK).rect(27, 102, 2, 4, BLACK);
// A newspaper box.
c.rect(78, 74, 12, 30, BLACK).rect(78.5, 75, 11, 28, RED).bevel(78.5, 75, 11, 28).rect(80, 78, 8, 11, BLACK).rect(80.5, 79, 7, 9, PALE).rect(81, 80, 6, 1, BLACK).rect(81, 82, 6, 1, MID).rect(81, 84, 4, 1, MID).rect(80, 93, 8, 1, WHITE);
// A street lamp.
c.rect(236, 30, 1.5, 78, BLACK).rect(236.5, 32, 0.5, 74, MID).rect(233, 26, 6, 10, BLACK).rect(234, 27, 4, 7, CREAM).pool(236, 34, 12, 26, 1);
shadow(c, 24, 106, 7).shade(78, 104, 13, 3, -1);
// Wet footprints. They come from the pier, and they go up the street.
for (let i = 0; i < 8; i++) c.rect(120 + i * 5, 111 + (i % 2) * 4, 2.5, 2, NAVY).rect(122.5 + i * 5, 111 + (i % 2) * 4, 1, 1, NAVY).speck(121 + i * 5, 111 + (i % 2) * 4, CYAN);
export const canvas = c;
export const image = c.toImage();
