/** The Nave: 480 by 136. Ribbed vaults, rose window, lectern, brazier, and sealed Sanctum grate. */
import { AMBER, BLACK, CREAM, CYAN, DUSK, INK, MAROON, MIDNIGHT, NAVY, PALE, PURPLE, SILVER, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { abbey, arch, candle, parchment, pillar, stainedRose } from './stone.ts';

const c = abbey(240, [BLACK, NAVY, MIDNIGHT, DUSK], 100);
// Pillars lining the soaring nave
for (const x of [36, 91, 148, 190]) pillar(c, x, 0, 100);
// Door back to Cloister (left)
arch(c, 6, 32, 22, 68, [NAVY, BLACK]);
// Huge stained-glass rose window (center)
stainedRose(c, 120, 34, 22, 34);
// Glass door beneath the rose window (loss hazard)
arch(c, 110, 62, 20, 38, [PURPLE, NAVY]);
c.oval(120, 74, 4, 7, CYAN);
// Brass brazier (left-center — ruin target)
c.rect(58, 76, 12, 24, BLACK).oval(64, 76, 8, 4, AMBER).oval(64, 75, 5, 3, YELLOW).oval(64, 72, 2.5, 4, WHITE).pool(64, 72, 18, 24, 1);
// Scriptorium door (mid-right)
arch(c, 162, 32, 22, 68, [UMBER, BLACK]);
candle(c, 158, 60, 10);
// Keeper's Lectern (holds a dealt item visibly!)
c.rect(74, 68, 12, 32, BLACK).ramp(75, 69, 10, 30, [WOOD, UMBER]).rect(72, 66, 16, 4, AMBER).bevel(72, 66, 16, 4);
const lecternClear = c.cut(72, 48, 16, 56);
parchment(c, 74, 60, 12, 6);
// Floor grate leading down to the Sanctum (right-center)
arch(c, 198, 40, 26, 60, [BLACK, NAVY]);
for (let x = 202; x < 222; x += 4) c.rect(x, 46, 1, 54, SILVER);
c.oval(211, 70, 3, 5, AMBER);
c.text(200, 30, 'SEAL', CREAM);
// Archivist's alcove niche (far right)
arch(c, 226, 44, 12, 56, [INK, BLACK]);
c.rect(228, 60, 8, 2, WOOD).rect(228, 72, 8, 2, WOOD).rect(229, 54, 2, 6, MAROON).rect(232, 55, 2, 5, PALE);

const gateOpen = c.cut(196, 40, 28, 64);
arch(gateOpen, 2, 0, 26, 60, [BLACK, NAVY, CYAN]);
export const canvases = { room: c, lecternClear };
export const image = c.toImage();
export const parts = { lecternClear: lecternClear.toImage(), gateOpen: gateOpen.toImage() };
