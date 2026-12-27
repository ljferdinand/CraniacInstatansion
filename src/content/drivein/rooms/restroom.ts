/** The restroom: 320 by 136, regrettably lit. */
import { Canvas } from '../../canvas.ts';
import { BLACK, BLUE, CYAN, GREEN, LIGHT, MID, RED, type Shared, WHITE, YELLOW } from './palette.ts';

const SHARED: Shared = [BLACK, LIGHT, MID];
const wc = new Canvas(160, 136, LIGHT);
for (let x = 0; x < 160; x += 4) wc.rect(x, 0, 1, 92, MID);
for (let y = 0; y < 92; y += 8) wc.rect(0, y, 160, 1, MID);
wc.rect(0, 40, 160, 4, GREEN).rect(0, 88, 160, 4, GREEN);
for (let y = 92; y < 136; y += 8) for (let x = 0; x < 160; x += 8) wc.rect(x, y, 8, 8, ((x + y) >> 3) % 2 ? MID : LIGHT);
wc.rect(0, 92, 160, 1, BLACK).rect(50, 116, 14, 6, CYAN).rect(53, 115, 8, 8, CYAN);
// Door out.
wc.rect(4, 32, 20, 72, BLACK).rect(6, 36, 16, 66, CYAN).rect(18, 66, 2, 4, BLACK).text(8, 24, 'OUT', RED);
// Sink and mirror.
wc.rect(32, 22, 20, 34, BLACK).rect(33, 24, 18, 30, CYAN).line(36, 48, 46, 28, WHITE).line(40, 50, 49, 32, WHITE);
wc.rect(30, 68, 24, 8, BLACK).rect(31, 69, 22, 6, WHITE).rect(39, 62, 6, 2, BLACK).rect(41, 62, 2, 7, BLACK).rect(40, 76, 4, 22, BLACK);
// Hand dryer.
wc.rect(62, 46, 14, 18, BLACK).rect(63, 47, 12, 14, WHITE).oval(69, 53, 2, 4, RED).rect(66, 62, 6, 4, BLACK);
// Two stalls. One is taken, going by the shoes.
wc.rect(84, 18, 72, 8, BLACK).rect(85, 20, 70, 4, MID);
wc.rect(84, 26, 3, 74, BLACK).rect(118, 26, 4, 74, BLACK).rect(153, 26, 3, 74, BLACK);
wc.rect(87, 26, 31, 62, BLACK).rect(89, 28, 27, 58, BLUE).rect(112, 54, 2, 5, WHITE);
wc.rect(87, 88, 31, 14, BLACK);
wc.rect(122, 26, 31, 62, BLACK).rect(124, 28, 27, 58, BLUE).rect(127, 44, 21, 16, BLACK).rect(128, 45, 19, 14, YELLOW).text(130, 49, 'NOPE', BLACK);
wc.rect(122, 88, 31, 14, BLACK);
// Graffiti, scratched on the taken stall.
wc.text(92, 32, 'WRAP', WHITE).text(92, 40, 'UR', WHITE).text(92, 48, 'MUMMY', WHITE);

export const shared = SHARED;
export const image = wc.toImage(SHARED);
