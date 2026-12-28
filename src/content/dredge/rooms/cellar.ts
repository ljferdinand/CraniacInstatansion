/** The cellar: 320 by 136. Something down here is in charge. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, BROWN, CREAM, DARK, GREEN, INK, LIGHT, MAROON, MID, ORANGE, PALE, PINK, RED, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { glow } from './house.ts';

const c = new Canvas(160, 136, DARK);
c.ramp(0, 0, 160, 98, [INK, DARK, MID, DARK]).grain(0, 0, 160, 98, 7);
for (let y = 8, r = 0; y < 98; y += 9, r++) { c.rect(0, y, 160, 1, BLACK).shade(0, y + 1, 160, 1, 1); for (let x = r % 2 ? 4 : 11; x < 160; x += 14) c.rect(x, y, 0.5, 9, BLACK); }
c.rect(0, 0, 160, 8, BLACK);
for (let x = 6; x < 160; x += 22) c.rect(x, 0, 5, 9, UMBER).bevel(x, 0, 5, 9);
c.ramp(0, 98, 160, 38, [INK, DARK, MID, DARK]).grain(0, 98, 160, 38, 6).grain(0, 100, 160, 36, 13, 1).rect(0, 97, 160, 1, BLACK);
for (const [x, y] of [[60, 118], [122, 126], [30, 128]]) c.pool(x, y, 16, 6, -1);
// Stairs back up.
for (let k = 0; k < 8; k++) c.rect(3, 96 - k * 11, 24 - k * 2, 8, BLACK).rect(3, 96 - k * 11, 24 - k * 2, 3, WOOD).rect(3, 98 - k * 11, 24 - k * 2, 1, BROWN);
c.line(28, 104, 13, 6, BLACK, 2).line(28, 103, 13, 5, WOOD, 1);
// The furnace. Cold since 1957, and proud of it.
c.rect(38, 30, 28, 74, BLACK).ramp(39, 32, 26, 70, [LIGHT, MID, DARK, INK]).bevel(39, 32, 26, 70);
c.rect(42, 0, 7, 30, BLACK).ramp(43, 0, 5, 30, [MID, DARK]).rect(56, 8, 6, 22, BLACK).ramp(57, 9, 4, 21, [MID, DARK]).rect(56, 8, 60, 6, BLACK).rect(57, 9, 60, 3, MID).rect(57, 9, 60, 1, LIGHT);
c.rect(43, 66, 18, 24, BLACK).rect(44, 67, 16, 22, INK);
for (let x = 45; x < 60; x += 3) c.rect(x, 69, 1, 18, BLACK).rect(x + 1, 69, 0.5, 18, MID);
for (const [x, y] of [[41, 35], [62, 35], [41, 97], [62, 97]]) c.rect(x, y, 1.5, 3, SILVER);
c.oval(57, 58, 2, 4, BLACK).oval(57, 58, 1, 3, RED);
c.rect(51, 93, 12, 9, BLACK).rect(51.5, 94, 11, 7, CREAM).text(53, 95, 'NO', RED);
/** The needle goes from COLD all the way round. */
export function gauge(level: number): Canvas {
  const g = c.cut(40, 40, 12, 24);
  g.oval(5, 11, 4, 9, BLACK).oval(5, 11, 3.5, 7, level > 2 ? CREAM : WHITE).rect(7, 7, 1, 4, RED);
  const [dx, dy] = [[-2, 3], [-2, -2], [0, -5], [2, -2], [2, 3]][level];
  return g.line(5, 12, 5 + dx, 12 + dy, BLACK, 0.5);
}
// Hook for a light.
c.rect(74, 14, 1, 8, BLACK).rect(74, 22, 4, 1, SILVER).rect(77, 19, 1, 4, SILVER);
// A patch of old carpet, where one stands to be told things.
c.oval(94, 114, 18, 7, BLACK).oval(94, 114, 17, 6, MAROON).oval(94, 114, 13, 4, BRICK).oval(94, 114, 12, 3, MAROON);
// The guest room: wallpaper, a nice lamp and a door in two halves. Only the top half opens.
c.rect(118, 28, 38, 76, BLACK).ramp(120, 31, 34, 71, [PINK, TAN, TAN]);
for (let x = 121; x < 154; x += 5) c.shade(x, 31, 2, 45, -1);
c.rect(122, 36, 7, 9, BLACK).rect(122.5, 37, 6, 7, PALE).rect(148, 52, 1, 14, BROWN).oval(148, 48, 4, 5, YELLOW).oval(148, 48, 2, 3, WHITE).rect(145, 66, 8, 2, WOOD);
c.text(124, 20, 'GUESTS', AMBER);
glow(c, 148, 48, 14, 24);
const shut = c.cut(116, 24, 44, 80);
const lower = (at: Canvas) => {
  at.rect(3, 50, 38, 30, BLACK).rect(4, 51, 36, 28, GREEN).bevel(4, 51, 36, 28).rect(7, 56, 13, 18, BLACK).rect(7.5, 57, 12, 16, GREEN).bevel(7.5, 57, 12, 16).rect(24, 56, 13, 18, BLACK).rect(24.5, 57, 12, 16, GREEN).bevel(24.5, 57, 12, 16);
  return at.rect(2, 53, 4, 5, BLACK).rect(2.5, 54, 3, 3, ORANGE).rect(2, 70, 4, 5, BLACK).rect(2.5, 71, 3, 3, ORANGE).grain(2, 52, 5, 24, 3);
};
lower(shut);
const opened = c.cut(116, 24, 44, 80);
opened.rect(0, 46, 5, 34, BLACK).rect(0.5, 47, 4, 33, GREEN).bevel(0.5, 47, 4, 33).rect(6, 78, 33, 2, WOOD);

/** The furnace, awake. */
const fire = c.cut(40, 64, 24, 32);
fire.rect(4, 3, 16, 22, BRICK).ramp(4, 5, 16, 20, [MAROON, RED, ORANGE, AMBER, CREAM]);
for (let x = 5; x < 20; x += 3) fire.rect(x, 5, 1, 18, BLACK);
fire.pool(12, 14, 14, 20, 1);
const hung = c.cut(68, 8, 12, 32);
hung.pool(8, 20, 9, 16, 1).oval(8.5, 21, 2, 5, BLACK).oval(8.5, 21, 1.5, 4, CREAM).rect(8, 14, 1, 2, BLACK);
export const image = c.toImage();

/** Before there's a light: the stairs, and shapes. */
const dark = c.cut(28, 0, 132, 136).vignette(2, 56, 62, 84);
export const parts = {
  shut: shut.toImage(), opened: opened.toImage(), fire: fire.toImage(), hung: hung.toImage(),
  gauges: [0, 1, 2, 3, 4].map((n) => gauge(n).toImage()), dark: dark.toImage(), lit: c.cut(28, 0, 132, 136).toImage(),
};
