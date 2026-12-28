/** Behind the house: 320 by 136, with a well and a sandbox. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, CREAM, CYAN, DARK, DUSK, INK, LIGHT, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, sky } from '../../palette.ts';
import { door } from './house.ts';

/** The hills are only missing on one kind of night. */
const draw = (hills: boolean): Canvas => {
  const c = sky(new Canvas(160, 136, BLACK), 100);
  if (hills) for (let x = 0; x < 160; x += 0.5) c.rect(x, 80 - Math.round(5 * Math.sin(x / 11) + 3 * Math.sin(x / 3)), 0.5, 26, BLACK);
  c.ramp(0, 98, 160, 38, [BLACK, PINE, MOSS, PINE]).grain(0, 98, 160, 38, 5).grain(0, 100, 160, 36, 9, 1);
  c.rect(0, 0, 40, 102, BLACK).ramp(0, 0, 39, 101, [DUSK, PURPLE, DUSK, MIDNIGHT]);
  for (let y = 5; y < 100; y += 6) c.rect(0, y, 39, 1, NAVY).shade(0, y + 1, 39, 1, 1);
  door(c, 8, 104, [TEAL, CYAN]);
  c.rect(12, 40, 12, 18, BLACK).ramp(13, 41, 10, 16, [AMBER, CREAM]).pool(18, 108, 18, 10, 1);
  // The well: a roof, a crank, a bucket rope that goes down a long way.
  c.rect(66, 84, 32, 24, BLACK).ramp(67, 85, 30, 22, [LIGHT, MID, DARK]);
  for (let y = 85, r = 0; y < 107; y += 6, r++) { c.rect(67, y, 30, 1, BLACK); for (let x = 67 + (r % 2) * 4; x < 97; x += 8) c.rect(x, y, 0.5, 6, BLACK); }
  c.oval(81.5, 84, 15, 4, BLACK).oval(81.5, 84, 13, 2, INK).rect(68, 52, 2, 32, BLACK).rect(94, 52, 2, 32, BLACK).rect(68.5, 52, 0.5, 32, WOOD).rect(94.5, 52, 0.5, 32, WOOD);
  for (let k = 0; k < 14; k++) c.rect(82 - k * 1.5, 38 + k, k * 3, 1, k % 4 === 3 ? BLACK : UMBER);
  c.rect(68, 60, 28, 3, BLACK).rect(69, 61, 26, 1, WOOD).rect(81.5, 62, 0.5, 22, AMBER).rect(97, 58, 4, 1, BLACK).rect(100, 58, 1, 7, BLACK);
  c.rect(74, 90, 16, 9, BLACK).rect(75, 91, 14, 7, CREAM).text(77, 92, 'ASK', BLACK);
  // A sandbox. It is very well raked, except in the middle.
  c.rect(31, 90, 27, 15, BLACK).ramp(32, 91, 25, 9, [TAN, CREAM, TAN]).grain(32, 91, 25, 9, 6).oval(44, 95, 9, 3, AMBER).oval(44, 95, 7, 2, WOOD);
  c.rect(31, 97, 27, 11, BLACK).rect(31.5, 98, 26, 9, WOOD).rect(31.5, 98, 26, 1, AMBER).shade(31.5, 105, 26, 2, -1).rect(35, 99, 19, 8, CREAM).text(37, 100, 'SAND', BLACK);
  // The washing. It has been waving for a while.
  c.rect(108, 40, 2, 66, BLACK).rect(108.5, 40, 0.5, 66, WOOD).rect(156, 40, 2, 66, BLACK).line(108, 42, 156, 42, SILVER);
  for (const [x, w, h, col] of [[112, 10, 30, WHITE], [125, 8, 18, RED], [136, 6, 24, PALE], [145, 8, 32, WHITE]]) c.rect(x, 43, w, h, BLACK).rect(x + 0.5, 43, w - 1, h - 1, col).bevel(x + 0.5, 43, w - 1, h - 1).shade(x + w * 0.6, 44, 1, h - 3, -1).rect(x + 1, 41, 0.5, 3, WOOD).rect(x + w - 1.5, 41, 0.5, 3, WOOD);
  for (let j = 0; j < 30; j++) c.rect(138 - j * 1.5, 104 + j, 22, 1, j % 6 === 5 ? MOSS : UMBER);
  c.rect(144, 78, 14, 9, BLACK).rect(145, 79, 12, 7, CREAM).text(146, 80, '<->', BLACK).rect(150, 87, 2, 18, WOOD);
  return c;
};
export const canvas = draw(true);
export const image = canvas.toImage();
export const noHills = draw(false);
