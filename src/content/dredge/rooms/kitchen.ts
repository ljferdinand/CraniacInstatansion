/** The kitchen: 320 by 136. Everything in it is labeled. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BRICK, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MID, MIDNIGHT, MOSS, NAVY, PALE, RED, SILVER, TEAL, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { door, glow, paper } from './house.ts';

const c = new Canvas(160, 136, PALE);
c.ramp(0, 0, 160, 100, [MOSS, GREEN, GREEN, MOSS]);
for (let y = 52; y < 100; y += 8) for (let x = 0; x < 160; x += 6) c.rect(x, y, 6, 8, (x / 6 + y / 8) % 2 ? CREAM : PALE).bevel(x, y, 6, 8);
c.rect(0, 50, 160, 2, BLACK).rect(0, 51, 160, 1, AMBER).rect(0, 0, 160, 5, BLACK).rect(0, 1, 160, 3, WOOD);
for (let y = 100; y < 136; y += 9) for (let x = 0; x < 160; x += 9) c.rect(x, y, 9, 9, ((x + y - 100) / 9) % 2 ? TEAL : CREAM).bevel(x, y, 9, 9);
c.rect(0, 99, 160, 1, BLACK).shade(0, 100, 160, 4, -1).grain(0, 50, 160, 86, 27);
door(c, 4, 104, undefined, 'HALL');
// Fridge, round-shouldered.
c.rect(28, 34, 20, 70, BLACK).ramp(29, 35, 18, 67, [WHITE, SILVER, SILVER, LIGHT]).bevel(29, 35, 18, 67).rect(29, 54, 18, 1, BLACK).rect(31, 42, 1, 8, MID).rect(31, 58, 1, 14, MID).rect(28, 34, 1, 2, GREEN).rect(47, 34, 1, 2, GREEN);
paper(c, 36, 58, 9, 10);
c.rect(38, 60, 5, 1, RED).rect(38, 63, 5, 1, MID).rect(38, 65, 3, 1, MID);
// Stove, always on.
c.rect(52, 66, 20, 38, BLACK).ramp(53, 67, 18, 36, [SILVER, LIGHT, MID]).bevel(53, 67, 18, 36).rect(55, 80, 14, 16, BLACK).ramp(56, 81, 12, 14, [BRICK, AMBER, YELLOW]).rect(56, 85, 12, 1, BLACK).rect(56, 90, 12, 1, BLACK);
for (const x of [55, 59, 63, 67]) c.oval(x, 73, 1, 2, BLACK).speck(x, 72, WHITE);
c.rect(56, 55, 12, 11, BLACK).rect(57, 56, 10, 9, RED).bevel(57, 56, 10, 9).rect(55, 53, 14, 3, BLACK).rect(61, 50, 2, 3, BLACK);
for (let i = 0; i < 5; i++) c.speck(60 + (i % 3), 46 - i * 4, WHITE).speck(63 - (i % 2), 44 - i * 4, SILVER);
// Hook board.
c.rect(75, 30, 22, 36, BLACK).rect(76, 31, 20, 34, WOOD).bevel(76, 31, 20, 34).text(77, 33, 'HANDS', BLACK).text(81, 40, 'OFF', RED);
// Dumbwaiter, with a rope.
c.rect(112, 38, 16, 42, BLACK).rect(113, 39, 14, 40, WOOD).bevel(113, 39, 14, 40).rect(114, 46, 12, 24, BLACK).ramp(115, 47, 10, 22, [INK, DARK]).rect(120, 47, 0.5, 22, AMBER).rect(129, 34, 1, 44, AMBER).rect(129, 78, 2, 5, BLACK).rect(129, 79, 1.5, 3, RED).text(113, 40, 'UP', CREAM);
door(c, 136, 104, [TEAL, CYAN], 'YARD');
c.rect(140, 40, 12, 18, BLACK).ramp(141, 41, 10, 16, [NAVY, MIDNIGHT]);
c.rect(90, 6, 1, 12, BLACK).oval(90, 20, 7, 5, BLACK).oval(90, 20, 6, 4, AMBER).rect(86, 24, 9, 1, WHITE);
glow(c, 90, 34, 34, 34);

const fridgeOpen = c.cut(28, 32, 20, 72);
fridgeOpen.rect(0, 2, 20, 70, BLACK).ramp(1, 22, 14, 48, [WHITE, PALE, CYAN]).rect(1, 3, 14, 18, SILVER).rect(1, 45, 14, 1, MID).rect(1, 58, 14, 1, MID).rect(16, 4, 3, 66, SILVER).rect(18, 4, 0.5, 66, MID);
for (const [x, y, w, h, col] of [[2, 49, 4, 9, GREEN], [8, 52, 5, 6, RED], [2, 62, 11, 8, MOSS]]) fridgeOpen.rect(x, y, w, h, BLACK).rect(x + 0.5, y + 1, w - 1, h - 1, col).bevel(x + 0.5, y + 1, w - 1, h - 1);
/** Hooks along the bottom. */
export const hooks = c.cut(76, 32, 20, 32);
hooks.rect(9, 15, 2, 1, BLACK).rect(10, 15, 0.5, 3, SILVER);
export const image = c.toImage();
export const canvases = { fridgeOpen, hooks };
export const parts = { fridgeOpen: fridgeOpen.toImage(), hooks: hooks.toImage() };
