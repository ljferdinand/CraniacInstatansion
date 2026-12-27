/** The projection booth: 320 by 136, up on the roof. */
import { Canvas } from '../../canvas.ts';
import {
  BLACK, BLUE, BROWN, CREAM, CYAN, DARK, GREEN, LIGHT, MID, MIDNIGHT, NAVY, ORANGE, PALE, PINK, RED, SILVER, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';

const room = new Canvas(160, 136, BLACK);
room.ramp(0, 6, 160, 84, [UMBER, BROWN, WOOD, BROWN]).grain(0, 6, 160, 84, 7).grain(0, 6, 160, 84, 13, 1);
for (let y = 6; y < 90; y += 12) room.rect(0, y, 160, 1, BLACK).shade(0, y + 1, 160, 1, 1);
for (let y = 6, r = 0; y < 90; y += 12, r++) for (let x = r % 2 ? 0 : 12; x < 160; x += 24) room.rect(x, y, 1, 12, BLACK).shade(x + 1, y + 1, 0.5, 11, 1);
room.ramp(0, 90, 160, 46, [BROWN, ORANGE, WOOD]).grain(0, 90, 160, 46, 8);
for (let y = 90; y < 136; y += 9) room.rect(0, y, 160, 1, UMBER).shade(0, y + 1, 160, 1, 1);
room.rect(0, 88, 160, 3, BLACK);
// Hatch with the top of the ladder.
room.rect(4, 86, 24, 18, BLACK).rect(8, 74, 1, 26, SILVER).rect(20, 74, 1, 26, SILVER);
for (let y = 78; y < 100; y += 6) room.rect(8, y, 13, 1, WHITE).rect(8, y + 1, 13, 1, MID);
// Shelf of reels, one gap.
room.rect(34, 20, 44, 34, BLACK).ramp(35, 21, 42, 32, [MID, LIGHT, LIGHT]).rect(35, 49, 42, 2, SILVER).rect(35, 51, 42, 2, BLACK);
room.shade(34, 54, 44, 3, -1);
for (const [x, c, n] of [[40, RED, '1'], [50, CYAN, '2'], [70, GREEN, '4']] as const) {
  room.oval(x, 40, 4, 9, BLACK).oval(x, 40, 3, 7, c).shade(x - 2, 35, 2, 5, 1).shade(x + 1, 41, 2, 5, -1).oval(x, 40, 1, 2, BLACK).text(x - 1, 23, n, BLACK);
}
room.text(59, 23, '3', RED).rect(56, 48, 8, 1, BLACK);
// A note on the wall.
room.rect(36, 62, 14, 18, BLACK).rect(37, 63, 12, 16, CREAM).rect(42, 62, 1, 2, RED);
for (let y = 66; y < 77; y += 3) room.rect(39, y, 8 - (y % 2) * 2, 1, DARK);
// The window onto the lot.
room.rect(132, 28, 24, 30, BLACK).ramp(134, 30, 20, 26, [NAVY, MIDNIGHT, BLUE]).rect(139, 34, 12, 11, BLACK).rect(140, 35, 10, 9, LIGHT).dot(136, 33, WHITE).dot(152, 48, WHITE);
// The projector.
room.pool(105, 104, 24, 7, -1).rect(94, 72, 3, 32, BLACK).rect(112, 72, 3, 32, BLACK).rect(92, 102, 26, 2, BLACK);
room.rect(86, 44, 34, 30, BLACK).ramp(87, 46, 32, 26, [SILVER, LIGHT, LIGHT, MID]).rect(87, 46, 32, 1, WHITE).rect(88, 48, 14, 12, BLACK).ramp(89, 49, 12, 10, [BLACK, UMBER]);
room.rect(120, 50, 8, 12, BLACK).ramp(121, 52, 6, 8, [SILVER, LIGHT, MID]).rect(127, 50, 2, 12, BLACK);
room.rect(105, 50, 2, 4, RED).speck(105, 50, PINK).rect(110, 50, 2, 4, GREEN).speck(110, 50, YELLOW).rect(105, 60, 10, 6, BLACK).rect(89, 64, 12, 5, BLACK).rect(90, 65, 10, 3, CREAM);
room.rect(92, 34, 2, 10, BLACK).rect(112, 34, 2, 10, BLACK);
room.oval(113, 27, 6, 13, BLACK).oval(113, 27, 5, 11, LIGHT).oval(112.5, 26, 4, 9, SILVER).oval(113, 27, 3, 7, LIGHT).oval(113, 27, 2, 5, BLACK);

/** Fireflies where the bulb goes. */
const lamp = room.cut(88, 48, 16, 16);
lamp.ramp(1, 1, 12, 10, [YELLOW, CREAM, YELLOW]).rect(4, 2, 5, 9, WHITE).rect(5, 3, 1, 2, YELLOW).rect(7, 6, 1, 2, YELLOW).rect(5, 8, 1, 1, YELLOW);
const reelOn = room.cut(84, 8, 16, 40);
reelOn.oval(9, 19, 6, 13, BLACK).oval(9, 19, 5, 11, CYAN).oval(8.5, 18, 4, 9, PALE).oval(9, 19, 3, 7, CYAN).oval(9, 19, 2, 4, BLACK).rect(8, 10, 2, 5, BLACK).rect(8, 24, 2, 5, BLACK).rect(5, 18, 2, 3, BLACK).rect(12, 18, 2, 3, BLACK);
const beam = room.cut(128, 48, 8, 16);
for (let x = 1; x < 8; x++) beam.rect(x, 7 - (x >> 1), 1, 3 + x, YELLOW).rect(x, 8, 1, 2, WHITE);

export const image = room.toImage();
/** For drawing something else on it. */
export const canvases = { room };
export const parts = { lamp: lamp.toImage(), reelOn: reelOn.toImage(), beam: beam.toImage() };
