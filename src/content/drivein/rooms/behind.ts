/** Behind the screen: 320 by 136, timber and wiring. */
import { Canvas } from '../../canvas.ts';
import { BLACK, BLUE, BROWN, CYAN, DARK, GREEN, RED, type Shared, WHITE, YELLOW } from './palette.ts';

const SHARED: Shared = [BLACK, BROWN, DARK];
const back = new Canvas(160, 136, BLACK);
// The back of the screen, held up by hope.
back.rect(0, 0, 160, 92, BROWN);
for (let x = 0; x < 160; x += 10) back.rect(x, 0, 1, 92, BLACK);
for (let y = 0; y < 92; y += 23) back.rect(0, y, 160, 1, BLACK);
for (const x of [24, 74, 124]) back.rect(x, 0, 5, 98, BLACK).rect(x + 1, 0, 3, 96, DARK);
back.line(28, 0, 76, 88, BLACK, 4).line(29, 0, 77, 88, DARK, 2).line(124, 0, 78, 88, BLACK, 4).line(125, 0, 79, 88, DARK, 2);
back.rect(0, 92, 160, 44, DARK);
for (let i = 0; i < 130; i++) back.dot((i * 73) % 160, 95 + ((i * 29) % 40), BLACK);
back.rect(0, 92, 160, 1, BLACK);
// The way out, and the hole seen from the wrong side.
back.rect(0, 40, 16, 62, BLACK).rect(0, 42, 14, 60, BLUE).rect(4, 48, 1, 1, WHITE).rect(9, 58, 1, 1, WHITE).rect(0, 88, 14, 14, GREEN);
back.oval(100, 26, 5, 9, BLACK).rect(94, 34, 13, 24, BLACK).rect(90, 34, 20, 6, BLACK).rect(95, 58, 4, 18, BLACK).rect(102, 58, 4, 18, BLACK);
back.rect(97, 38, 7, 14, BLUE).dot(99, 42, WHITE).dot(102, 47, WHITE);
// Breaker box, with a tangle of wire.
back.line(42, 0, 42, 36, BLACK, 2).line(56, 0, 52, 36, RED).line(48, 70, 46, 96, BLACK, 2);
back.rect(36, 32, 24, 40, BLACK).rect(37, 34, 22, 36, CYAN).rect(56, 50, 2, 6, BLACK).rect(40, 38, 13, 11, YELLOW).text(44, 40, '!', BLACK).text(40, 60, 'ZAP', RED);
// Crate, and something living in it.
back.rect(128, 76, 28, 26, BLACK).rect(129, 77, 26, 24, BROWN);
for (let y = 82; y < 100; y += 6) back.rect(129, y, 26, 1, BLACK);
back.rect(135, 84, 14, 9, BLACK).rect(138, 87, 2, 2, YELLOW).rect(144, 87, 2, 2, YELLOW);

const boxOpen = back.cut(36, 32, 28, 40);
boxOpen.rect(1, 2, 22, 36, DARK).frame(0, 0, 24, 40, BLACK).rect(24, 2, 4, 36, CYAN).rect(24, 2, 1, 36, BLACK).rect(12, 2, 1, 36, BLACK);
boxOpen.rect(2, 4, 9, 8, WHITE).text(5, 5, 'P', BLACK).rect(14, 4, 9, 8, WHITE).text(17, 5, 'B', BLACK);
/** Left: the playground's switch, up for on. */
boxOpen.rect(4, 16, 5, 18, BLACK).rect(5, 17, 3, 7, RED);
const switchOff = boxOpen.cut(0, 16, 12, 24);
switchOff.rect(4, 0, 5, 18, BLACK).rect(5, 10, 3, 7, WHITE);
/** Right: the projection booth's fuse, or where one would go. */
boxOpen.rect(15, 16, 7, 18, BLACK).rect(17, 17, 3, 2, WHITE).rect(17, 31, 3, 2, WHITE);
const fuseIn = boxOpen.cut(12, 16, 12, 24);
fuseIn.rect(5, 1, 3, 15, YELLOW).rect(5, 1, 3, 2, WHITE).rect(5, 15, 3, 2, WHITE);

export const shared = SHARED;
export const image = back.toImage(SHARED);
export const parts = { boxOpen: boxOpen.toImage(SHARED), switchOff: switchOff.toImage(SHARED), fuseIn: fuseIn.toImage(SHARED) };
