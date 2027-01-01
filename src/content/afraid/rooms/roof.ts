/** The roof, where the night guard goes: 480 by 136. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MID, ORANGE, PALE, PINK, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { city, plant, soft } from './place.ts';

const c = city(new Canvas(240, 136, BLACK), 94, 5);
// The moon, and one of those dots has got people in it.
c.pool(210, 20, 16, 30, 1).oval(210, 20, 6, 12, CREAM).oval(208, 17, 1, 3, SILVER).oval(212, 24, 1.5, 3, SILVER).rect(150, 12, 1.5, 1, WHITE).speck(149.5, 12, CYAN);
c.rect(0, 88, 240, 16, BLACK).ramp(0, 89, 240, 14, [BRICK, UMBER]);
for (let y = 89, r = 0; y < 103; y += 5, r++) { c.rect(0, y, 240, 1, BLACK); for (let x = (r % 2) * 4; x < 240; x += 8) c.rect(x, y, 0.5, 5, BLACK); }
c.rect(0, 86, 240, 3, BLACK).rect(0, 87, 240, 1, LIGHT).rect(0, 103, 240, 1, BLACK).ramp(0, 104, 240, 32, [MID, DARK, INK]).grain(0, 104, 240, 32, 5).grain(0, 104, 240, 32, 11, 1);
// The stairs down.
c.rect(4, 26, 28, 78, BLACK).ramp(4.5, 27, 27, 76, [LIGHT, MID]).rect(3, 24, 30, 5, BLACK).rect(3.5, 25, 29, 3, SILVER).rect(8, 36, 18, 68, BLACK).ramp(8.5, 37, 17, 67, [YELLOW, AMBER, WOOD]).rect(8.5, 37, 6, 67, UMBER).rect(13, 70, 1, 5, AMBER).pool(18, 110, 14, 7, 1);
// Forty thousand bees, asleep. Nobody's in charge.
for (const [x, col] of [[37, WHITE], [48, YELLOW], [59, PALE]] as const) {
  for (const y of [68, 79, 90]) c.rect(x, y, 9, 12, BLACK).rect(x + 0.5, y + 1, 8, 10, col).bevel(x + 0.5, y + 1, 8, 10).rect(x + 3, y + 5, 3, 1, BLACK);
  c.rect(x - 0.5, 65, 10, 4, BLACK).rect(x, 66, 9, 2, SILVER).rect(x, 101, 9, 3, BLACK);
}
for (let i = 0; i < 7; i++) c.speck(40 + ((i * 11) % 28), 56 + ((i * 5) % 9), i % 2 ? AMBER : YELLOW);
// Tomatoes, in the summer. A bath with a tree in it.
soft(c, 74, 90, 14, 14, [CREAM, SILVER]);
plant(c, 80, 92, 0.9, [TEAL, GREEN]);
// The telescope.
c.line(102, 103, 105, 76, BLACK, 1.5).line(110, 103, 105, 76, BLACK, 1.5).line(105, 103, 105, 76, BLACK, 1);
for (let k = 0; k < 5; k++) c.line(99 + k, 84, 108 + k, 52, k === 0 || k === 4 ? BLACK : k === 1 ? WHITE : RED, 1);
c.rect(107, 49, 7, 4, BLACK).rect(107.5, 50, 6, 2, AMBER);
// One chair, and two more, folded up. They've been up here a while.
c.rect(137, 74, 10, 14, BLACK).rect(137.5, 75, 9, 12, TEAL).bevel(137.5, 75, 9, 12).rect(136, 88, 12, 4, BLACK).rect(136.5, 89, 11, 2, TEAL).line(137, 92, 146, 104, BLACK, 1).line(146, 92, 137, 104, BLACK, 1);
for (const x of [151, 155]) c.rect(x, 74, 3.5, 30, BLACK).rect(x + 0.5, 75, 2, 28, ORANGE).rect(x + 0.5, 75, 0.5, 28, AMBER);
// A string of lights, a thermos and a radio.
for (let x = 176; x < 236; x += 0.5) { const y = 58 + Math.round(9 * (1 - ((x - 206) / 30) ** 2)); c.speck(x, y, BLACK); if (x % 6 === 0) c.oval(x, y + 2, 0.5, 1, [YELLOW, PINK, CYAN, GREEN][(x / 6) % 4]).pool(x, y + 2, 3, 6, 1); }
c.rect(175, 54, 1.5, 50, BLACK).rect(236, 54, 1.5, 50, BLACK).rect(190, 92, 18, 12, BLACK).ramp(190.5, 93, 17, 10, [TAN, WOOD]).rect(193, 82, 4, 10, BLACK).rect(193.5, 83, 3, 9, GREEN).rect(199, 85, 7, 7, BLACK).rect(199.5, 86, 6, 5, RED).rect(200, 87, 2, 3, BLACK).rect(205, 78, 0.5, 8, SILVER);
plant(c, 222, 104, 1.2);
/** Midnight. `more` is how many of them have gone up. */
const fireworks = (more: number) => {
  const f = c.cut(0, 0, 240, 72);
  const bursts = [[60, 24, 16, PINK, WHITE], [150, 18, 14, CYAN, WHITE], [104, 34, 12, YELLOW, CREAM], [190, 36, 15, ORANGE, YELLOW], [128, 14, 10, GREEN, WHITE], [172, 12, 12, RED, PINK]].slice(0, more);
  for (const [x, y, r, col, tip] of bursts) {
    f.pool(x, y, r * 1.3, r * 2.2, 1);
    for (let i = 0; i < 18; i++) for (let k = 4; k < r; k += 1.5) { const a = (i / 18) * Math.PI * 2; f.rect(x + Math.cos(a) * k, Math.round(y + Math.sin(a) * k * 1.5 + (k * k) / 40), 0.5, 1, k > r - 3 ? tip : col); }
  }
  return f.toImage();
};
export const image = c.toImage();
export const parts = { some: fireworks(3), all: fireworks(6) };
