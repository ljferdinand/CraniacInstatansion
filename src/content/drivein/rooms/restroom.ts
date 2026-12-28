/** The restroom: 320 by 136, regrettably lit. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, CYAN, DUSK, GREEN, LIGHT, MID, MIDNIGHT, MOSS, PALE, RED, SILVER, TEAL, WHITE, YELLOW,
} from '../../palette.ts';

const wc = new Canvas(160, 136, LIGHT);
wc.ramp(0, 0, 160, 92, [MID, LIGHT, SILVER, LIGHT, MID]);
for (let x = 0; x < 160; x += 4) wc.rect(x, 0, 0.5, 92, MID).shade(x + 0.5, 0, 0.5, 92, 1);
for (let y = 0; y < 92; y += 8) wc.rect(0, y, 160, 1, MID);
wc.grain(0, 60, 160, 32, 17);
wc.rect(0, 40, 160, 4, GREEN).rect(0, 40, 160, 1, MOSS).rect(0, 88, 160, 4, GREEN).rect(0, 88, 160, 1, MOSS);
for (let y = 92; y < 136; y += 8) for (let x = 0; x < 160; x += 8) wc.rect(x, y, 8, 8, ((x + y) >> 3) % 2 ? MID : LIGHT).bevel(x, y, 8, 8);
wc.grain(0, 92, 160, 44, 23).shade(0, 92, 160, 4, -1).rect(0, 92, 160, 1, BLACK).rect(50, 116, 14, 6, CYAN).rect(53, 115, 8, 8, CYAN).rect(51, 117, 8, 1, PALE).rect(56, 119, 6, 1, PALE);
// Door out.
wc.rect(4, 32, 20, 72, BLACK).rect(6, 36, 16, 66, CYAN).bevel(6, 36, 16, 66).rect(8, 40, 12, 22, TEAL).rect(8.5, 41, 11.5, 21, CYAN).rect(8, 74, 12, 22, TEAL).rect(8.5, 75, 11.5, 21, CYAN).rect(18, 66, 2, 4, AMBER).text(8, 24, 'OUT', RED);
// Sink and mirror.
wc.rect(32, 22, 20, 34, BLACK).ramp(33, 24, 18, 30, [TEAL, CYAN, PALE]).line(36, 48, 46, 28, WHITE).line(40, 50, 49, 32, WHITE);
wc.rect(30, 68, 24, 8, BLACK).ramp(31, 69, 22, 6, [WHITE, SILVER, LIGHT]).rect(39, 62, 6, 2, BLACK).rect(41, 62, 2, 7, BLACK).rect(40, 76, 4, 22, BLACK).rect(41, 76, 1, 21, LIGHT).pool(42, 98, 14, 5, -1);
// Hand dryer.
wc.rect(62, 46, 14, 18, BLACK).rect(63, 47, 12, 14, WHITE).shade(63, 59, 12, 2, -1).shade(74, 47, 1, 14, -1).oval(69, 53, 2, 4, RED).rect(66, 62, 6, 4, BLACK);
// Two stalls. One is taken, going by the shoes.
wc.rect(84, 18, 72, 8, BLACK).rect(85, 20, 70, 4, MID).rect(85, 20, 70, 1, LIGHT);
wc.rect(84, 26, 3, 74, BLACK).rect(118, 26, 4, 74, BLACK).rect(153, 26, 3, 74, BLACK);
wc.rect(87, 26, 31, 62, BLACK).ramp(89, 28, 27, 58, [DUSK, BLUE, BLUE, MIDNIGHT]).bevel(89, 28, 27, 58).rect(112, 54, 2, 5, WHITE);
wc.rect(87, 88, 31, 14, BLACK);
wc.rect(122, 26, 31, 62, BLACK).ramp(124, 28, 27, 58, [DUSK, BLUE, BLUE, MIDNIGHT]).bevel(124, 28, 27, 58).rect(127, 44, 21, 16, BLACK).rect(128, 45, 19, 14, YELLOW).bevel(128, 45, 19, 14).text(130, 49, 'NOPE', BLACK);
wc.rect(122, 88, 31, 14, BLACK);
// Graffiti, scratched on the taken stall.
wc.text(92, 32, 'WRAP', WHITE).text(92, 40, 'UR', WHITE).text(92, 48, 'MUMMY', WHITE);

export const image = wc.toImage();
