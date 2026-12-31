/** The Belfry: 320 by 136. Bronze chimes, wind-harp, silver sea, and reliquary chest. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, CYAN, INK, LIGHT, MID, MIDNIGHT, NAVY, PALE, SILVER, UMBER, WOOD, YELLOW, sky } from '../../palette.ts';
import { arch, chime, pillar } from './stone.ts';

const c = sky(new Canvas(160, 136, BLACK), 92);
// Silver sea horizon
c.ramp(0, 74, 160, 26, [NAVY, MIDNIGHT, 25, CYAN, PALE]);
for (let x = 0; x < 160; x += 9) c.rect(x, 82 + (x % 5), 6, 1, SILVER);
// Open gothic stone parapet
c.rect(0, 96, 160, 40, INK).ramp(0, 98, 160, 38, [MID, INK, NAVY, BLACK]);
for (let x = 18; x < 150; x += 12) c.rect(x, 82, 4, 16, MID).rect(x + 1, 82, 1, 16, LIGHT);
c.rect(14, 79, 136, 4, SILVER).rect(14, 82, 136, 1, BLACK);
pillar(c, 12, 0, 100); pillar(c, 144, 0, 100);
// Wooden belfry beams & great bell (bad ending hazard)
c.rect(12, 12, 138, 6, BLACK).rect(12, 13, 138, 4, WOOD);
c.oval(80, 34, 13, 18, BLACK).oval(80, 34, 12, 16, AMBER).oval(78, 30, 6, 10, YELLOW).rect(67, 46, 26, 4, WOOD).oval(80, 50, 3, 4, SILVER);
c.line(82, 18, 78, 40, BLACK); // crack!
// Bronze chimes
chime(c, 42, 18, 22); chime(c, 46, 18, 28); chime(c, 50, 18, 34);
// Wind-harp (Chord's giver!)
c.rect(108, 38, 14, 58, BLACK).rect(109, 40, 2, 54, WOOD).rect(119, 40, 2, 54, WOOD).rect(109, 38, 12, 3, AMBER);
for (let x = 112; x < 119; x += 2) c.rect(x, 41, 0.5, 50, PALE);
// Way down (left arch)
arch(c, 2, 40, 16, 58, [NAVY, BLACK]);
// Cracked slate bench (ruin target)
c.rect(28, 86, 28, 10, BLACK).rect(29, 87, 26, 6, LIGHT).line(40, 87, 44, 93, BLACK);
// Reliquary chest (holds a dealt item visibly!)
c.rect(60, 76, 20, 20, BLACK).ramp(61, 77, 18, 18, [WOOD, UMBER]).bevel(61, 77, 18, 18).rect(61, 83, 18, 2, AMBER).oval(70, 85, 1.5, 2, YELLOW);

const chestOpen = c.cut(60, 64, 20, 32);
chestOpen.rect(0, 2, 20, 10, BLACK).ramp(1, 3, 18, 8, [WOOD, UMBER]).rect(1, 9, 18, 1, AMBER).rect(0, 12, 20, 20, BLACK).ramp(1, 13, 18, 18, [WOOD, UMBER]).rect(2, 14, 16, 17, BLACK).rect(3, 15, 14, 15, NAVY);
export const canvases = { room: c, chestOpen };
export const image = c.toImage();
export const parts = { chestOpen: chestOpen.toImage() };
