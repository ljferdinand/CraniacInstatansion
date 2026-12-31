/** The bottom of the harbor, past the mud: 320 by 136. There is a plug. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, INK, LIGHT, MID, MIDNIGHT, NAVY, PALE, PINE, SILVER, TEAL, WHITE, WOOD } from '../../palette.ts';
import { mud, weed } from './floor.ts';
import { haze } from './town.ts';

const c = haze(new Canvas(160, 136, BLACK), 60);
// The rest of the sea, a long way off, standing there like a wall.
c.ramp(0, 40, 160, 34, [TEAL, BLUE, NAVY, MIDNIGHT]);
for (let i = 0; i < 40; i++) c.rect((i * 43) % 160, 42 + ((i * 7) % 28), 2 + (i % 4), 1, i % 3 ? TEAL : BLUE);
c.rect(0, 39, 160, 1, WHITE).rect(0, 40, 160, 1, PALE);
for (let x = 0; x < 160; x += 3) c.speck(x + (x % 2), 38 + (x % 4 ? 0 : 1), CYAN);
mud(c, 74).rect(0, 73, 160, 1, BLACK);
// Ribs of something that was only passing through.
for (let i = 0; i < 5; i++) {
  const [x, h] = [22 + i * 9, [26, 34, 38, 34, 24][i]];
  for (let k = 0; k < h; k++) c.rect(x + 5 * Math.sin((k / h) * 2.4), 96 - k, 2.5, 1, BLACK).rect(x + 0.5 + 5 * Math.sin((k / h) * 2.4), 96 - k, 1.5, 1, k > h * 0.7 ? WHITE : CREAM).speck(x + 2 + 5 * Math.sin((k / h) * 2.4), 96 - k, LIGHT);
}
c.rect(18, 94, 48, 6, BLACK);
for (let x = 19; x < 65; x += 5) c.rect(x, 95, 4, 4, CREAM).shade(x, 98, 4, 1, -1);
// The plug, and its chain, which goes up to nothing.
const plug = (d: Canvas, y: number) => {
  d.oval(89, y + 4, 20, 9, BLACK).oval(89, y + 3, 19, 8, DARK).oval(89, y + 2, 17, 6, MID).oval(89, y + 2, 14, 4, DARK).oval(89, y, 5, 3, BLACK).oval(89, y - 1, 4, 2, SILVER);
  for (let k = 0; k < 9; k++) d.oval(89 + 12 * Math.cos(k * 0.7), y + 2 + 4 * Math.sin(k * 0.7), 0.5, 1, LIGHT);
};
const chain = (d: Canvas, to: number) => { for (let y = 0; y < to; y += 6) d.oval(89, y + 2, y % 12 ? 0.5 : 1.5, 3, BLACK).oval(89, y + 2, y % 12 ? 0 : 1, 2, SILVER).speck(89, y + 2, y % 12 ? LIGHT : INK); };
plug(c, 100);
chain(c, 98);
c.rect(93, 58, 13, 18, BLACK).rect(93.5, 59, 12, 16, AMBER).bevel(93.5, 59, 12, 16).text(95, 62, 'NO', BLACK).rect(95, 70, 9, 1, WOOD).line(90, 56, 94, 59, BLACK);
weed(weed(weed(c, 12, 104, 18), 68, 103, 12), 150, 105, 20, PINE);
for (let i = 0; i < 6; i++) c.rect(2 + i * 2.5, 132 - i * 5, 8 - i, 3, BLACK).rect(2.5 + i * 2.5, 132 - i * 5, 7 - i, 2, i % 2 ? SILVER : WHITE);
export const image = c.toImage();

/** Pulled: lifted, then tilted with the water going round, then a hole. */
export const pulled = [1, 2, 3].map((n) => {
  const d = c.cut(64, 0, 48, 128);
  const at = (f: (e: Canvas) => void) => { const e = c.cut(0, 0, 160, 136); f(e); return e.cut(64, 0, 48, 128); };
  if (n === 1) return at((e) => { e.oval(89, 105, 21, 10, BLACK); for (let r = 0; r < 4; r++) e.oval(89, 105, 19 - r * 4, 9 - r * 2, r % 2 ? NAVY : BLUE); plug(e, 95); chain(e, 93); });
  if (n === 2) return at((e) => { e.oval(89, 106, 23, 13, BLACK); for (let r = 0; r < 7; r++) e.oval(89 + (r % 2), 106, 21.5 - r * 3, 12 - r * 1.6 | 0, [CYAN, TEAL, BLUE, NAVY, MIDNIGHT, BLACK, BLACK][r]); chain(e, 66); });
  if (n === 3) return at((e) => { e.oval(89, 106, 23, 16, BLACK).oval(89, 106, 23, 16, PALE).oval(89, 106, 22, 15, TEAL).oval(89, 107, 21, 13, NAVY).oval(89, 108, 19, 11, BLACK); for (let r = 0; r < 5; r++) e.line(70 + r * 9, 95 + (r % 2) * 3, 78 + r * 5, 110, r % 2 ? CYAN : WHITE); });
  return d;
}).map((d) => d.toImage());
