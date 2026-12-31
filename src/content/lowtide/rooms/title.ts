/** The title card: a harbor, and nothing in it. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, MAROON, NAVY, PALE, RED, SILVER, TEAL, WHITE, YELLOW } from '../../palette.ts';
import { flats, haze, moon, stranded } from './town.ts';

const c = haze(new Canvas(160, 136, BLACK), 84);
moon(c, 132, 30, 17);
flats(c, 84, 52);
for (let i = 0; i < 7; i++) c.rect(98 + i * 6, 80 - ((i * 7) % 9), 6, 14, BLACK).speck(100 + i * 6, 83 - ((i * 7) % 9), YELLOW).speck(102 + i * 6, 84 - ((i * 7) % 9), AMBER);
for (let k = 0; k < 34; k++) c.rect(146 - k * 0.06, 54 + k, 5 + k * 0.12, 1, (k >> 3) % 2 ? RED : SILVER);
c.rect(145, 50, 7, 4, BLACK).rect(145, 48, 7, 2, MAROON);
stranded(c, 60, 104, 2.2, BLUE);
stranded(c, 116, 96, 1, MAROON);
stranded(c, 12, 116, 1.3, TEAL);
const shine = (y: number, h: number, from: number, colors: number[]) => c.recolor(from, new Canvas(160, h).ramp(0, 0, 160, h, colors), y);
c.text(9, 11, 'LO', BLACK, 5, 6).text(8, 8, 'LO', CYAN, 5, 6);
// The small alphabet's W is only legible when it's small.
for (const [dx, dy, col] of [[1, 3, BLACK], [0, 0, CYAN]]) {
  for (const [x, top] of [[48, 0], [57, 12], [66, 0]]) c.rect(x + dx, 8 + top + dy, 5, 36 - top, col);
  c.rect(48 + dx, 38 + dy, 23, 6, col);
}
shine(7, 38, CYAN, [WHITE, CYAN, TEAL]);
c.text(9, 53, 'TIDE', BLACK, 5, 6).text(8, 50, 'TIDE', AMBER, 5, 6);
shine(49, 38, AMBER, [CREAM, PALE, TEAL, NAVY]);
export const image = c.toImage();
