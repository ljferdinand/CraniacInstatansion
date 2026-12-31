/** The Glass Garden: 320 by 136. Reflective pool, pale willow, stone lantern, and quiet reeds. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, CYAN, LIGHT, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, SILVER, TEAL, WHITE, WOOD, YELLOW, sky } from '../../palette.ts';
import { arch, candle } from './stone.ts';

const c = sky(new Canvas(160, 136, BLACK), 82);
// Soft moon-glass glow over garden hedge
c.ramp(0, 74, 160, 62, [PINE, MOSS, PINE, BLACK]).grain(0, 74, 160, 62, 6, 1);
for (let x = 0; x < 160; x += 2) {
  const h = 10 + Math.round(4 * Math.sin(x / 6) + 2 * Math.cos(x / 2.4));
  c.rect(x, 78 - h, 2, h, BLACK).rect(x, 79 - h, 2, 2, PINE);
}
// Gate back to Cloister (left)
arch(c, 4, 34, 20, 66, [NAVY, BLACK]);
// Midnight pool reflecting amber stars
c.oval(78, 102, 34, 14, BLACK).oval(78, 102, 32, 12, NAVY).oval(78, 102, 26, 9, BLUE);
c.blend([null, MIDNIGHT, TEAL, CYAN, PALE], (x, y) => {
  const d = Math.hypot((x - 78) / 26, (y - 102) / 9);
  if (d > 1) return null;
  return (1 - d) * 0.65;
});
for (const [rx, ry] of [[68, 98], [86, 104], [76, 100]]) c.speck(rx, ry, WHITE);
// Reeds glowing at the water's edge
for (const x of [48, 52, 106, 110, 114]) {
  c.line(x, 96, x + (x < 80 ? -2 : 2), 78, MOSS).speck(x + (x < 80 ? -2 : 2), 77, YELLOW);
}
// Stone lantern
c.rect(36, 72, 6, 26, MID).rect(34, 62, 10, 10, LIGHT).rect(36, 64, 6, 6, AMBER).rect(32, 58, 14, 4, SILVER);
candle(c, 39, 68, 16);
// Weeping willow (right — Veil's giver!)
c.rect(128, 38, 8, 62, BLACK).rect(129, 39, 6, 60, WOOD);
c.oval(132, 28, 22, 20, BLACK).oval(132, 26, 20, 18, PINE).oval(132, 22, 14, 12, MOSS);
for (let x = 114; x < 152; x += 3) {
  c.line(x, 34, x + (x < 132 ? -2 : 2), 76 + (x % 9), MOSS);
}
c.pool(78, 100, 38, 18, 1);

export const image = c.toImage();
