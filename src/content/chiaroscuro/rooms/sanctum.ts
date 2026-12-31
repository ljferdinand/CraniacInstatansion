/** The Sanctum: 320 by 136. Mirrored vault holding the fractured Living Light. */
import { AMBER, BLACK, BLUE, CREAM, CYAN, INK, LIGHT, MID, MIDNIGHT, NAVY, PALE, SILVER, WHITE, YELLOW } from '../../palette.ts';
import { abbey, arch, pillar } from './stone.ts';

const lit = abbey(160, [BLACK, NAVY, MIDNIGHT, BLUE], 100);
pillar(lit, 24, 0, 100); pillar(lit, 130, 0, 100);
// Stair back up to Nave (left)
arch(lit, 2, 30, 20, 70, [NAVY, BLACK]);
// Mirror pool wall behind the Living Light
lit.oval(88, 52, 36, 42, BLACK).oval(88, 52, 34, 40, MIDNIGHT).oval(88, 52, 28, 32, 25);
lit.blend([null, MIDNIGHT, 25, CYAN, PALE, WHITE], (x, y) => {
  const d = Math.hypot((x - 88) / 28, (y - 52) / 32);
  return d > 1 ? null : (1 - d) * 0.85;
});
// Unlit Pedestal (left of mirror)
lit.rect(52, 74, 12, 26, BLACK).ramp(53, 75, 10, 24, [SILVER, MID, INK]).oval(58, 74, 8, 3, LIGHT);
// Living Light prism core (center)
for (let k = 0; k < 18; k++) {
  const w = k < 9 ? k + 1 : 18 - k;
  lit.rect(88 - w, 34 + k * 2, w * 2, 2, k < 9 ? WHITE : PALE);
}
lit.pool(88, 52, 32, 40, 1).pool(88, 52, 18, 22, 1);
// Well of echoes (right edge)
lit.oval(142, 92, 12, 6, BLACK).oval(142, 91, 10, 4, NAVY).speck(142, 91, CYAN);

// Before there's a flame, only the light from the stair gets in, and it doesn't get far.
const dark = lit.cut(0, 0, 160, 136);
[24, 28, 32, 37, 43].forEach((x, i) => dark.shade(x, 0, i < 4 ? [4, 4, 5, 6][i] : 117, 136, -1 - i));
dark.rect(48, 0, 112, 136, BLACK).rect(52, 74, 12, 26, INK).oval(58, 74, 8, 3, MID);

const hung = lit.cut(48, 56, 20, 24);
hung.oval(10, 11, 3, 6, AMBER).oval(10, 12, 2, 4, YELLOW).oval(10, 13, 1, 2, WHITE).pool(10, 10, 9, 10, 1);

const mended = lit.cut(68, 24, 40, 56);
mended.blend([null, CYAN, YELLOW, CREAM, WHITE], (x, y) => {
  const d = Math.hypot((x - 20) / 18, (y - 28) / 26);
  return d > 1 ? null : 1 - d;
});

export const image = dark.toImage();
export const parts = {
  dark: dark.cut(24, 0, 136, 136).toImage(),
  lit: lit.cut(24, 0, 136, 136).toImage(),
  hung: hung.toImage(),
  mended: mended.toImage(),
};
export const canvases = { lit };
