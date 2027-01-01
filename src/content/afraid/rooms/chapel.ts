/** The Quiet Room. They bought a real church, and kept the best bits: 320 by 136. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DUSK, GREEN, INK, MAROON, MIDNIGHT, NAVY, ORANGE, PINK, PURPLE, RED, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { inside, wayOut } from './place.ts';

const c = inside(160, [DUSK, PURPLE, DUSK], [UMBER, MAROON], [MAROON, INK]);
for (let x = 0; x < 160; x += 40) c.rect(x, 4, 3, 100, BLACK).rect(x + 0.5, 4, 2, 99, SILVER).rect(x + 0.5, 4, 0.5, 99, WHITE).rect(x - 1, 92, 5, 12, BLACK).rect(x - 0.5, 93, 4, 11, SILVER);
wayOut(c);
// The window. It has about forty hands, and it's holding everything there is.
const glass = [NAVY, BLUE, PURPLE, CYAN, MIDNIGHT];
for (let y = 0; y < 72; y++) for (let x = 0; x < 36; x += 0.5) {
  const [u, v] = [x - 17.75, y - 34];
  const inShape = y > 26 ? y < 70 : Math.hypot(u / 17, (y - 26) / 25) < 1;
  if (!inShape) { if (y > 26 ? y < 72 : Math.hypot(u / 18, (y - 26) / 26) < 1.02) c.speck(68 + x, y, BLACK); continue; }
  if (Math.abs(u) > 17) { c.speck(68 + x, y, BLACK); continue; }
  const [r, a] = [Math.hypot(u * 2, v), Math.atan2(v, u * 2)];
  const [ring, wedge] = [Math.floor(r / 9), Math.floor(((a + Math.PI) / Math.PI) * 6)];
  const lead = r % 9 < 1 || Math.abs((((a + Math.PI) / Math.PI) * 6) % 1) < 0.5 / (r / 9 + 0.6);
  c.speck(68 + x, y, lead ? BLACK : r < 9 ? WHITE : r < 18 ? YELLOW : glass[(ring * 2 + wedge) % 5]);
}
// Its face, its wings, and as many of the hands as would fit.
c.oval(85.5, 20, 4, 8, BLACK).oval(85.5, 20, 3.5, 7, SILVER).rect(83.5, 18, 1, 2, CYAN).rect(87, 18, 1, 2, CYAN).rect(84.5, 23, 3, 1, BLACK).rect(85.5, 9, 0.5, 4, YELLOW).oval(85.5, 9, 1, 1, RED);
for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26; const [x, y] = [85.5 + Math.cos(a) * 13, Math.round(38 + Math.sin(a) * 25)]; c.line(85.5 + Math.cos(a) * 5, Math.round(38 + Math.sin(a) * 10), x, y, SILVER, 1).rect(x - 0.5, y - 1, 2, 3, WHITE); }
c.oval(85.5, 40, 4.5, 9, BLACK).oval(85.5, 40, 4, 8, BLUE).oval(84.5, 37, 1.5, 3, GREEN).oval(87, 43, 1, 2, GREEN);
c.pool(86, 116, 30, 16, 1);
for (const [x, y, col] of [[72, 112, PINK], [82, 116, YELLOW], [92, 112, CYAN], [100, 118, PINK], [66, 120, CYAN]]) c.pool(x, y, 5, 4, 1).speck(x, y, col).speck(x + 1.5, y + 1, col);
// Pews.
for (const [x, y] of [[32, 72], [28, 82]]) c.rect(x, y, 38, 22, BLACK).ramp(x + 0.5, y + 1, 37, 20, [TAN, WOOD, UMBER]).bevel(x + 0.5, y + 1, 37, 20).rect(x + 0.5, y + 8, 37, 1, BLACK).rect(x + 3, y + 4, 4, 5, WHITE).rect(x + 14, y + 4, 4, 5, CREAM).rect(x + 26, y + 4, 4, 5, WHITE);
// One candle, on something much too grand for it.
c.pool(114, 48, 18, 34, 1);
c.rect(113, 66, 2, 34, BLACK).rect(113.5, 66, 1, 34, AMBER).rect(110, 100, 8, 4, BLACK).rect(110.5, 101, 7, 2, AMBER).rect(110, 64, 8, 3, BLACK).rect(110.5, 65, 7, 1, YELLOW).rect(112, 52, 4, 12, BLACK).ramp(112.5, 53, 3, 11, [WHITE, CREAM]).rect(114, 50, 0.5, 3, BLACK).oval(113.5, 46, 1, 4, ORANGE).oval(113.5, 47, 0.5, 2, YELLOW);
// Suggestions, how but not whether.
c.rect(130, 82, 16, 22, BLACK).ramp(130.5, 83, 15, 20, [WOOD, UMBER]).rect(128, 64, 20, 19, BLACK).ramp(128.5, 65, 19, 17, [TAN, WOOD]).bevel(128.5, 65, 19, 17).rect(133, 68, 10, 2, BLACK).oval(137.5, 70, 2, 4, RED).oval(137.5, 70, 1, 2, BRICK).rect(131, 75, 14, 5, WHITE).rect(132, 77, 11, 1, INK);
export const image = c.toImage();
