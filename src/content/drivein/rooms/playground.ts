/** The playground under the screen: 480 by 136, outdoors, floodlit until somebody finds the breaker. */
import { Canvas } from '../../canvas.ts';
import { BLACK, BLUE, CYAN, DARK, GREEN, NIGHT, RED, WHITE, YELLOW, fence, signpost, sky } from './palette.ts';

const park = sky(new Canvas(240, 136, BLACK), 92);
fence(park, 0, 240, 92);
park.rect(0, 92, 240, 44, BLACK).mesh(0, 94, 240, 42, GREEN);
for (let i = 0; i < 90; i++) park.rect((i * 53) % 240, 96 + ((i * 31) % 38), 1, 2, GREEN);
signpost(park, 0, 58, '<LOT', 98);

// Swings.
park.line(28, 100, 34, 36, RED, 2).line(42, 100, 36, 36, RED, 2).line(76, 100, 82, 36, RED, 2).line(90, 100, 84, 36, RED, 2);
park.rect(34, 34, 51, 3, RED);
for (const [x, y] of [[46, 82], [66, 78]]) park.rect(x, 37, 1, y - 37, WHITE).rect(x + 7, 37, 1, y - 37, WHITE).rect(x - 1, y, 10, 3, YELLOW);

// The floodlight's pole. Its light is painted straight onto the night.
const dark = park.cut(100, 0, 64, 104);
const light = (c: Canvas, x0: number) => {
  for (let y = 22; y < 104; y++) {
    const half = 3 + ((y - 22) >> 2);
    for (let x = 32 - half; x <= 32 + half; x++) if ((x + y) % 2 === 0) c.dot(x0 + x, y, YELLOW);
  }
  c.rect(x0 + 24, 95, 16, 7, YELLOW);
};
light(park, 100);
const pole = (c: Canvas, x0: number, on: boolean) =>
  c.rect(x0 + 10, 14, 2, 86, BLACK).rect(x0 + 10, 12, 20, 3, BLACK).rect(x0 + 26, 10, 12, 10, BLACK).rect(x0 + 28, 18, 8, 4, on ? WHITE : DARK);
pole(park, 100, true);
pole(dark, 0, false);
/** The light is off, and look who comes out. */
const fireflies = dark.cut(20, 40, 28, 40);
for (let i = 0; i < 17; i++) {
  const [x, y] = [1 + ((i * 7) % 25), 2 + ((i * i * 5 + i * 3) % 35)];
  fireflies.rect(x, y, 1, 2, YELLOW).dot(x + 1, y, WHITE);
}

// Slide, shaped like something that once had a license.
park.rect(182, 40, 2, 62, CYAN).rect(190, 40, 2, 62, CYAN);
for (let y = 46; y < 100; y += 7) park.rect(182, y, 9, 2, CYAN);
park.line(191, 42, 218, 96, RED, 5).line(191, 42, 218, 96, WHITE, 1).rect(216, 96, 10, 3, RED);
park.rect(180, 28, 13, 14, BLACK).rect(181, 29, 11, 12, WHITE).rect(183, 32, 2, 3, BLACK).rect(188, 32, 2, 3, BLACK).rect(184, 38, 5, 1, RED);
// Under the slide, the way round the back of the screen.
park.rect(226, 20, 14, 80, BLACK).rect(228, 22, 12, 78, DARK);
for (let y = 26; y < 100; y += 10) park.rect(228, y, 12, 1, BLACK);
park.rect(230, 50, 10, 50, BLACK).rect(232, 52, 8, 48, BLUE);
park.rect(222, 34, 18, 10, BLACK).rect(223, 35, 17, 8, WHITE).text(224, 36, 'BACK', BLACK);

export const image = park.toImage(NIGHT);
export const parts = { dark: dark.toImage(NIGHT), fireflies: fireflies.toImage(NIGHT) };
