/** The title card: a hill, a house, and one window lit. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, CREAM, DARK, DUSK, INK, LIGHT, MOSS, PINE, PURPLE, SILVER, WHITE, YELLOW, sky } from '../../palette.ts';

const c = sky(new Canvas(160, 136, BLACK), 124);
c.oval(124, 62, 13, 25, CREAM).pool(124, 62, 26, 46, 1).oval(119, 56, 2, 4, SILVER).oval(128, 70, 2, 5, SILVER);
for (let x = 0; x < 160; x += 0.5) {
  const y = 116 - Math.round(26 * Math.exp(-(((x - 112) / 34) ** 2)) + 2 * Math.sin(x / 6));
  c.rect(x, y, 0.5, 136 - y, BLACK).rect(x, y, 0.5, 1, PINE);
}
// The house, all angles.
c.rect(104, 62, 24, 32, BLACK).rect(98, 72, 8, 22, BLACK).rect(126, 52, 9, 42, BLACK);
for (let k = 0; k < 14; k++) c.rect(116 - k, 48 + k, k * 2 + 1, 1, BLACK);
for (let k = 0; k < 16; k++) c.rect(130.5 - k * 0.42, 36 + k, k * 0.84 + 0.5, 1, BLACK);
c.rect(130, 30, 0.5, 7, BLACK).rect(108, 46, 3, 10, BLACK);
for (const [x, y] of [[107, 68], [120, 68], [129, 60], [101, 77], [120, 80]]) c.rect(x, y, 3, 6, INK);
c.rect(107, 80, 4, 7, YELLOW).rect(108.5, 80, 0.5, 7, BLACK).rect(107, 83, 4, 1, BLACK).pool(109, 84, 9, 14, 1);
// A path nobody has to take.
for (let k = 0; k < 34; k++) c.rect(112 - k * 1.7 + 6 * Math.sin(k / 6), 96 + k, 2 + k / 5, 1, k % 5 ? DARK : INK);
c.grain(0, 118, 160, 18, 7, 1).line(20, 122, 18, 84, BLACK, 2).line(19, 98, 8, 80, BLACK).line(19, 94, 30, 76, BLACK).line(8, 80, 5, 70, BLACK).line(30, 76, 31, 66, BLACK).line(18, 84, 15, 72, BLACK);
const shine = (y: number, h: number, from: number, colors: number[]) => c.recolor(from, new Canvas(160, h).ramp(0, 0, 160, h, colors), y);
c.text(7, 8, 'THE HOUSE ON', DARK, 2, 3).text(6, 6, 'THE HOUSE ON', CREAM, 2, 3);
shine(5, 20, CREAM, [WHITE, CREAM, AMBER]);
c.text(8, 32, 'DREDGE', BLACK, 4, 6).text(7, 29, 'DREDGE', PURPLE, 4, 6);
shine(28, 38, PURPLE, [LIGHT, PURPLE, PURPLE, DUSK]);
c.text(8, 72, 'HILL', BLACK, 4, 6).text(7, 69, 'HILL', MOSS, 4, 6);
shine(68, 38, MOSS, [YELLOW, MOSS, PINE]);
export const image = c.toImage();
