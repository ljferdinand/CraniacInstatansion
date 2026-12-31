/** The Scriptorium: 320 by 136. Tall indigo shelves, loom, prism cabinet, and forbidden brazier. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, CREAM, CYAN, DUSK, INK, MAROON, MIDNIGHT, NAVY, PALE, PURPLE, SILVER, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { abbey, arch, candle, parchment } from './stone.ts';

const c = abbey(160, [BLACK, NAVY, MIDNIGHT, DUSK], 100);
// Door back to Nave (left)
arch(c, 4, 34, 20, 66, [NAVY, BLACK]);
// Tall drafty lancet window (snuff ruin target)
arch(c, 34, 10, 16, 54, [PALE, CYAN]);
c.pool(42, 42, 22, 34, 1);
// Star-chart bookshelf
c.rect(58, 16, 36, 82, BLACK).ramp(59, 17, 34, 80, [UMBER, WOOD]);
for (let y = 30; y < 90; y += 16) {
  c.rect(59, y, 34, 2, BLACK);
  for (let x = 62; x < 90; x += 4) c.rect(x, y - 10, 3, 10, [MAROON, NAVY, AMBER, PURPLE, BRICK][(x + y) % 5]);
}
// Standing Loom (Weaver's post)
c.rect(100, 26, 20, 72, BLACK).rect(101, 28, 2, 68, WOOD).rect(117, 28, 2, 68, WOOD).rect(101, 28, 18, 3, AMBER);
for (let x = 104; x < 116; x += 2) c.rect(x, 31, 0.5, 58, (x / 2) % 2 ? CREAM : CYAN);
candle(c, 98, 62, 14);
// Prism Cabinet (holds dealt item visibly!)
c.rect(128, 48, 24, 50, BLACK).ramp(129, 49, 22, 48, [WOOD, UMBER]).bevel(129, 49, 22, 48).ramp(131, 53, 7, 38, [PALE, CYAN, TEAL]).ramp(142, 53, 7, 38, [PALE, CYAN, TEAL]).rect(139.5, 50, 1, 46, BLACK).oval(138, 72, 0.5, 2, AMBER).oval(141, 72, 0.5, 2, AMBER);
// Forbidden Cinder Bowl (always bad ending!)
c.rect(28, 76, 14, 22, BLACK).oval(35, 76, 9, 4, SILVER).oval(35, 75, 6, 3, INK);
parchment(c, 28, 84, 14, 10).text(31, 86, 'NO', BRICK);

const cabinetOpen = c.cut(128, 48, 24, 56);
cabinetOpen.rect(1, 2, 22, 46, BLACK).rect(2, 4, 20, 42, NAVY).rect(2, 24, 20, 2, WOOD);
const bowlFire = c.cut(24, 64, 20, 24);
bowlFire.oval(11, 12, 6, 3, AMBER).oval(11, 10, 4, 4, YELLOW).oval(11, 8, 2, 3, WHITE).pool(11, 8, 8, 8, 1);

const gauge = (base: Canvas, level: number): Canvas => {
  const g = base.cut(44, 72, 12, 16);
  g.rect(1, 0, 10, 16, BLACK).rect(2, 1, 8, 14, WOOD).bevel(2, 1, 8, 14).rect(4.5, 2, 3, 12, BLACK).rect(5, 3, 2, 10, INK);
  const cols = [CYAN, YELLOW, AMBER, BRICK, SILVER];
  g.rect(5, 11 - level * 2, 2, level * 2 + 2, cols[level]);
  return g;
};

export const canvases = { room: c, cabinetOpen };
export const image = c.toImage();
export const parts = {
  cabinetOpen: cabinetOpen.toImage(),
  bowlFire: bowlFire.toImage(),
  gauges: [0, 1, 2, 3, 4].map((n) => gauge(c, n).toImage()),
};
