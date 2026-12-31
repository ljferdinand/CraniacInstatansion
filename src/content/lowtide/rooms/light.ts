/** The top of the lighthouse: 320 by 136, with windows all the way around. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, CREAM, CYAN, DARK, INK, LIGHT, MAROON, MID, PALE, RED, SILVER, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { board, flats, haze } from './town.ts';

const scene = (lit: boolean): Canvas => {
  const c = haze(new Canvas(160, 136, BLACK), 58);
  flats(c, 58, 42);
  // The town, from up here: small, and with all its lamps on.
  for (let i = 0; i < 14; i++) c.rect(4 + i * 4, 60 - ((i * 7) % 5), 4, 8, BLACK).speck(5 + i * 4, 62 - ((i * 7) % 5), YELLOW).speck(6.5 + i * 4, 63 - ((i * 7) % 5), AMBER);
  if (lit) c.blend([null, CREAM, WHITE], (x, y) => (Math.abs(y - 42) < 6 + Math.abs(x - 80) * 0.32 && y < 98 ? 0.75 - Math.abs(x - 80) / 150 : null));
  // Ribs and rails.
  c.rect(0, 0, 160, 6, BLACK).rect(0, 1, 160, 3, MAROON);
  for (let x = 0; x < 160; x += 31) c.rect(x, 0, 3, 100, BLACK).rect(x + 0.5, 0, 1.5, 100, RED).rect(x + 0.5, 0, 0.5, 100, BRICK);
  c.rect(0, 78, 160, 24, BLACK).ramp(0, 79, 160, 20, [WHITE, SILVER, LIGHT]);
  for (let x = 5; x < 160; x += 12) c.rect(x, 82, 9, 14, SILVER).bevel(x, 82, 9, 14).speck(x + 1, 84, MID).speck(x + 7.5, 84, MID);
  c.ramp(0, 102, 160, 34, [DARK, MID, DARK]);
  for (let y = 102; y < 136; y += 6) for (let x = ((y / 6) % 2) * 4; x < 160; x += 8) c.rect(x, y, 5, 1, INK).rect(x + 1, y + 1, 3, 1, LIGHT);
  // The lamp: a big glass beehive with room for something bright in the middle.
  c.rect(66, 86, 30, 22, BLACK).ramp(67, 87, 28, 20, [AMBER, WOOD, UMBER]).rect(64, 82, 34, 6, BLACK).rect(65, 83, 32, 3, AMBER);
  for (let r = 0; r < 9; r++) {
    const w = [9, 12, 14, 15, 15, 15, 14, 12, 9][r];
    c.rect(80.5 - w, 12 + r * 8, w * 2, 8, BLACK).ramp(81 - w, 13 + r * 8, w * 2 - 1, 7, lit ? [WHITE, CREAM, YELLOW] : [CYAN, TEAL, PALE]).rect(81 - w, 13 + r * 8, w, 1, WHITE).shade(80.5 + w * 0.6, 13 + r * 8, w * 0.35, 6, -1);
  }
  c.oval(80, 46, 6, 13, BLACK).oval(80, 46, 5.5, 12, lit ? WHITE : INK);
  if (!lit) c.rect(79.5, 52, 2, 7, BLACK).rect(78, 50, 5, 2, MID);
  else c.pool(80, 46, 40, 60, 1);
  c.rect(70, 6, 21, 7, BLACK).rect(71, 7, 19, 4, MAROON);
  // The way down.
  c.rect(4, 90, 28, 16, BLACK).ramp(5, 91, 26, 14, [INK, BLACK]).rect(9, 78, 2, 27, BLACK).rect(9.5, 78, 0.5, 27, SILVER).rect(24, 78, 2, 27, BLACK).rect(24.5, 78, 0.5, 27, SILVER);
  for (const y of [82, 89, 96]) c.rect(10, y, 15, 2, BLACK).rect(10.5, y, 14, 1, LIGHT);
  // A telescope, a coat on a peg, and the log.
  c.line(136, 104, 142, 74, BLACK, 2).line(150, 104, 143, 74, BLACK, 2);
  for (let k = 0; k < 5; k++) c.line(132, 76 + k, 152, 60 + k, k === 0 || k === 4 ? BLACK : k === 1 ? YELLOW : AMBER, 1);
  c.rect(37, 42, 0.5, 3, BLACK).rect(33, 45, 11, 34, BLACK).rect(34, 46, 9, 32, YELLOW).shade(40, 46, 3, 32, -1).rect(38, 48, 0.5, 30, WOOD).rect(35, 62, 3, 5, AMBER).rect(36, 40, 5, 6, BLACK).rect(36.5, 41, 4, 5, AMBER);
  board(c, 114, 66, 14, 13).rect(121, 66, 0.5, 13, MAROON);
  for (let y = 69; y < 77; y += 2) c.rect(115.5, y, 5, 1, MID).rect(122, y, 4, 1, MID);
  return c.grain(0, 78, 160, 58, 23);
};
export const canvas = scene(false);
export const image = canvas.toImage();
const on = scene(true);
/** What changes once it's lit: everything above the floor. */
export const parts = { lit: on.cut(0, 0, 160, 104).toImage() };
