/** The projection booth: 320 by 136, up on the roof. */
import { Canvas } from '../../canvas.ts';
import { BLACK, BLUE, BROWN, CYAN, GREEN, LIGHT, RED, type Shared, WHITE, YELLOW } from './palette.ts';

const SHARED: Shared = [BLACK, BROWN, LIGHT];
const room = new Canvas(160, 136, BLACK);
room.rect(0, 6, 160, 84, BROWN);
for (let y = 6; y < 90; y += 12) room.rect(0, y, 160, 1, BLACK);
for (let y = 6, r = 0; y < 90; y += 12, r++) for (let x = r % 2 ? 0 : 12; x < 160; x += 24) room.rect(x, y, 1, 12, BLACK);
room.rect(0, 90, 160, 46, BROWN);
for (let y = 90; y < 136; y += 9) room.rect(0, y, 160, 1, BLACK);
room.rect(0, 88, 160, 3, BLACK);
// Hatch with the top of the ladder.
room.rect(4, 86, 24, 18, BLACK).rect(8, 74, 1, 26, WHITE).rect(20, 74, 1, 26, WHITE);
for (let y = 78; y < 100; y += 6) room.rect(8, y, 13, 2, WHITE);
// Shelf of reels, one gap.
room.rect(34, 20, 44, 34, BLACK).rect(35, 21, 42, 32, LIGHT).rect(35, 51, 42, 2, BLACK);
for (const [x, c, n] of [[40, RED, '1'], [50, CYAN, '2'], [70, GREEN, '4']] as const) {
  room.oval(x, 40, 4, 9, BLACK).oval(x, 40, 3, 7, c).oval(x, 40, 1, 2, BLACK).text(x - 1, 23, n, BLACK);
}
room.text(59, 23, '3', RED).rect(56, 48, 8, 1, BLACK);
// A note on the wall.
room.rect(36, 62, 14, 18, BLACK).rect(37, 63, 12, 16, WHITE);
for (let y = 66; y < 77; y += 3) room.rect(39, y, 8 - (y % 2) * 2, 1, BLACK);
// The window onto the lot.
room.rect(132, 28, 24, 30, BLACK).rect(134, 30, 20, 26, BLUE).rect(139, 34, 12, 11, BLACK).rect(140, 35, 10, 9, LIGHT).dot(136, 33, WHITE).dot(152, 48, WHITE);
// The projector.
room.rect(94, 72, 3, 32, BLACK).rect(112, 72, 3, 32, BLACK).rect(92, 102, 26, 2, BLACK);
room.rect(86, 44, 34, 30, BLACK).rect(87, 46, 32, 26, LIGHT).rect(88, 48, 14, 12, BLACK).rect(89, 49, 12, 10, BROWN);
room.rect(120, 50, 8, 12, BLACK).rect(121, 52, 7, 8, LIGHT).rect(127, 50, 2, 12, BLACK);
room.rect(105, 50, 2, 4, RED).rect(110, 50, 2, 4, GREEN).rect(105, 60, 10, 6, BLACK).rect(89, 64, 12, 5, BLACK).rect(90, 65, 10, 3, WHITE);
room.rect(92, 34, 2, 10, BLACK).rect(112, 34, 2, 10, BLACK);
room.oval(113, 27, 6, 13, BLACK).oval(113, 27, 5, 11, LIGHT).oval(113, 27, 2, 5, BLACK);

/** Fireflies where the bulb goes. */
const lamp = room.cut(88, 48, 16, 16);
lamp.rect(1, 1, 12, 10, YELLOW).rect(4, 2, 5, 9, WHITE).rect(5, 3, 1, 2, YELLOW).rect(7, 6, 1, 2, YELLOW).rect(5, 8, 1, 1, YELLOW);
const reelOn = room.cut(84, 8, 16, 40);
reelOn.oval(9, 19, 6, 13, BLACK).oval(9, 19, 5, 11, CYAN).oval(9, 19, 2, 4, BLACK).rect(8, 10, 2, 5, BLACK).rect(8, 24, 2, 5, BLACK).rect(5, 18, 2, 3, BLACK).rect(12, 18, 2, 3, BLACK);
const beam = room.cut(128, 48, 8, 16);
for (let x = 1; x < 8; x++) beam.rect(x, 7 - (x >> 1), 1, 3 + x, YELLOW);

export const shared = SHARED;
export const image = room.toImage(SHARED);
export const parts = { lamp: lamp.toImage(SHARED), reelOn: reelOn.toImage(SHARED), beam: beam.toImage(SHARED) };
