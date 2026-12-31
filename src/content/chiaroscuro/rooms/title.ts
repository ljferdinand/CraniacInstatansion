/** Title card: Chiaroscuro — The Living Light. An eclipsed prism over abbey spires. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, CREAM, CYAN, DUSK, MIDNIGHT, NAVY, PALE, PURPLE, SILVER, WHITE, YELLOW, sky } from '../../palette.ts';

const c = sky(new Canvas(160, 136, BLACK), 122);
// Radiating rays of the fractured living light
c.blend([null, MIDNIGHT, PURPLE, AMBER, CREAM], (x, y) => {
  const dx = x - 118;
  const dy = (y - 54) * 1.4;
  const d = Math.hypot(dx, dy);
  if (d > 56) return null;
  return Math.max(0, 1 - d / 56) * (0.55 + 0.25 * Math.sin(Math.atan2(dy, dx) * 7));
});
// Prism diamond floating above the spires
for (let k = 0; k < 20; k++) {
  const w = k < 10 ? k * 1.2 + 1 : (19 - k) * 1.2 + 1;
  c.rect(118 - w, 34 + k * 2, w * 2, 2, k < 10 ? PALE : CYAN);
}
c.oval(118, 54, 4, 8, WHITE).pool(118, 54, 16, 28, 1);
// Thread lines drifting downward
for (const [tx, col] of [[108, AMBER], [118, WHITE], [128, CYAN]] as const) {
  c.line(118, 58, tx, 108, col);
}
// Abbey spire silhouette
c.ramp(0, 114, 160, 22, [BLACK, NAVY, BLACK]);
c.rect(100, 92, 36, 30, BLACK).rect(114, 72, 8, 50, BLACK).rect(86, 102, 14, 20, BLACK).rect(136, 100, 14, 22, BLACK);
for (let k = 0; k < 12; k++) c.rect(118 - k * 0.4, 58 + Math.round(k * 1.2), k * 0.8 + 0.5, 2, BLACK);
// Lit lancet windows
for (const [wx, wy] of [[107, 100], [126, 100], [117, 84], [91, 108], [141, 108]]) c.rect(wx, wy, 2, 6, YELLOW);
c.pool(118, 102, 20, 10, 1);

const shine = (y: number, h: number, from: number, colors: number[]) => c.recolor(from, new Canvas(160, h).ramp(0, 0, 160, h, colors), y);
c.text(5, 16, 'CHIAROSCURO', BLACK, 3, 5).text(4, 14, 'CHIAROSCURO', CREAM, 3, 5);
shine(13, 30, CREAM, [WHITE, CREAM, AMBER, SILVER]);
c.text(10, 52, 'THE LIVING', DUSK, 2, 3).text(9, 50, 'THE LIVING', PALE, 2, 3);
c.text(10, 74, 'LIGHT', BLACK, 3, 5).text(9, 72, 'LIGHT', YELLOW, 3, 5);
shine(71, 28, YELLOW, [WHITE, YELLOW, AMBER]);
export const image = c.toImage();
