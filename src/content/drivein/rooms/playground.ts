/** The playground under the screen: 480 by 136, outdoors, floodlit until somebody finds the breaker. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, MIDNIGHT, MOSS, BLUE, NAVY, PALE, PINE, PINK, RED, SILVER, TEAL, WHITE,
  YELLOW, fence, shadow, signpost, sky,
} from '../../palette.ts';

const park = sky(new Canvas(240, 136, BLACK), 92);
fence(park, 0, 240, 92);
park.ramp(0, 92, 240, 44, [BLACK, PINE, PINE, MOSS, PINE]).grain(0, 94, 240, 42, 5, 1);
for (let i = 0; i < 260; i++) {
  const [x, y] = [((i * 53) % 479) / 2, 95 + ((i * 31) % 38)];
  park.speck(x, y, i % 4 ? MOSS : GREEN).speck(x, y + 1, i % 4 ? MOSS : GREEN).speck(x + 0.5, y + 2, PINE);
}
signpost(park, 0, 58, '<LOT', 98);

// Swings.
park.line(28, 100, 34, 36, RED, 2).line(42, 100, 36, 36, RED, 2).line(76, 100, 82, 36, RED, 2).line(90, 100, 84, 36, RED, 2);
for (const [x1, x2] of [[28, 34], [42, 36], [76, 82], [90, 84]]) park.line(x1, 100, x2, 36, PINK, 0.5);
park.rect(34, 34, 51, 3, RED).rect(34, 34, 51, 1, PINK).rect(34, 36, 51, 1, MAROON);
shadow(park, 59, 103, 30, 4);
for (const [x, y] of [[46, 82], [66, 78]]) park.rect(x, 37, 0.5, y - 37, LIGHT).rect(x + 7, 37, 0.5, y - 37, LIGHT).rect(x - 1, y, 10, 3, AMBER).rect(x - 1, y, 10, 1, CREAM);

// The floodlight's pole. Its light is painted straight onto the night.
const dark = park.cut(100, 0, 64, 104);
const light = (c: Canvas, x0: number) => {
  for (let y = 22; y < 104; y++) {
    const half = 3 + (y - 22) / 4;
    if (y < 96) c.mesh(x0 + 32.5 - half, y, half * 2, 1, y < 45 ? CREAM : y < 75 ? YELLOW : AMBER);
  }
  c.pool(x0 + 32, 98, 24, 10, 1).pool(x0 + 32, 98, 16, 7, 1);
};
light(park, 100);
const pole = (c: Canvas, x0: number, on: boolean) =>
  c.rect(x0 + 10, 14, 2, 86, BLACK).rect(x0 + 10, 16, 0.5, 84, DARK).rect(x0 + 10, 12, 20, 3, BLACK).rect(x0 + 26, 10, 12, 10, BLACK).rect(x0 + 28, 18, 8, 4, on ? WHITE : DARK);
pole(park, 100, true);
pole(dark, 0, false);
/** The light is off, and look who comes out. */
const fireflies = dark.cut(20, 40, 28, 40);
for (let i = 0; i < 17; i++) {
  const [x, y] = [1 + ((i * 7) % 25), 2 + ((i * i * 5 + i * 3) % 35)];
  fireflies.speck(x - 0.5, y, MOSS).speck(x + 1, y + 1, MOSS).rect(x, y, 1, 2, YELLOW).speck(x, y, WHITE);
}

// Slide, shaped like something that once had a license.
shadow(park, 202, 102, 26, 5);
for (let y = 46; y < 100; y += 7) park.rect(182, y, 9, 1, CYAN).rect(182, y + 1, 9, 1, TEAL);
for (const x of [182, 190]) park.rect(x, 40, 2, 62, CYAN).rect(x, 40, 0.5, 62, PALE).rect(x + 1.5, 40, 0.5, 62, TEAL);
park.line(191, 42, 218, 96, MAROON, 5).line(191, 42, 218, 96, RED, 4).line(191, 42, 218, 96, PINK, 1).rect(216, 96, 10, 3, RED).rect(216, 96, 10, 1, PINK);
park.rect(180, 28, 13, 14, BLACK).rect(181, 29, 11, 12, WHITE).rect(181, 39, 11, 2, SILVER).rect(191, 29, 1, 12, SILVER).rect(183, 32, 2, 3, BLACK).speck(183, 32, PALE).rect(188, 32, 2, 3, BLACK).speck(188, 32, PALE).rect(186, 35, 1, 2, RED).rect(184, 38, 5, 1, RED).speck(183.5, 37, RED).speck(189, 37, RED);
// Under the slide, the way round the back of the screen.
park.rect(226, 20, 14, 80, BLACK).rect(228, 22, 12, 78, DARK);
for (let y = 26; y < 100; y += 10) park.rect(228, y, 12, 1, INK).rect(228, y + 1, 12, 1, MID);
park.rect(230, 50, 10, 50, BLACK).ramp(232, 52, 8, 48, [NAVY, MIDNIGHT, BLUE]);
park.rect(222, 34, 18, 10, BLACK).rect(223, 35, 17, 8, WHITE).text(224, 36, 'BACK', BLACK);

export const image = park.toImage();
export const parts = { dark: dark.toImage(), fireflies: fireflies.toImage() };
