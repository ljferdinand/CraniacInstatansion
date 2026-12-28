/** The snack bar: 320 by 136, indoors. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, CYAN, DUSK, INK, LIGHT, MAROON, MID, MIDNIGHT, NAVY, ORANGE, PALE, PINK, RED, SILVER, TEAL,
  UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';

const snack = new Canvas(160, 136, BROWN);
snack.ramp(0, 0, 160, 88, [WOOD, WOOD, BROWN, BROWN]).grain(0, 0, 160, 88, 9);
for (let x = 0; x < 160; x += 8) snack.rect(x, 0, 1, 88, UMBER).shade(x + 1, 0, 0.5, 88, 1);
snack.rect(0, 0, 160, 8, BLACK).rect(0, 8, 160, 2, LIGHT).shade(0, 10, 160, 4, -1);
snack.rect(0, 84, 160, 4, LIGHT).rect(0, 84, 160, 1, SILVER).rect(0, 87, 160, 1, MID);
// Checkered floor.
for (let y = 88; y < 136; y += 8) for (let x = 0; x < 160; x += 8) snack.rect(x, y, 8, 8, ((x + y) >> 3) % 2 ? LIGHT : RED).bevel(x, y, 8, 8);
snack.grain(0, 88, 160, 48, 21).shade(0, 88, 160, 4, -1).rect(0, 88, 160, 1, BLACK).pool(90, 116, 44, 16, 1);
// Door back outside.
snack.rect(4, 32, 20, 72, BLACK).ramp(6, 36, 16, 42, [NAVY, MIDNIGHT, BLUE, DUSK]).rect(12, 42, 1, 1, WHITE).rect(18, 50, 1, 1, WHITE).rect(8, 56, 1, 1, WHITE);
snack.rect(6, 78, 16, 26, INK).grain(6, 82, 16, 22, 5, 1).text(8, 24, 'OUT', YELLOW);
// Poster.
snack.rect(28, 24, 28, 40, BLACK).rect(29, 25, 26, 38, WHITE).ramp(29, 45, 26, 18, [WHITE, CREAM]).ramp(29, 25, 26, 8, [PALE, CYAN]);
snack.text(37, 26, 'NEW', BLACK).text(33, 36, '2-PLY', RED);
snack.rect(35, 47, 12, 12, BLACK).ramp(36, 48, 10, 10, [SILVER, LIGHT, MID]).rect(36, 48, 4, 10, WHITE).rect(37, 51, 2, 4, BLACK).rect(46, 56, 5, 2, BLACK);
// Menu board.
snack.rect(68, 14, 44, 20, BLACK).frame(68, 14, 44, 20, ORANGE).text(72, 16, 'HOT DOGS', YELLOW).text(72, 25, 'WARM ICE', WHITE);
// Counter, with the clerk's spot in the middle.
snack.rect(60, 72, 56, 32, BLACK).ramp(61, 74, 54, 4, [WHITE, SILVER, LIGHT]).ramp(61, 80, 54, 22, [MAROON, RED, RED, MAROON]);
for (let x = 64; x < 114; x += 8) snack.rect(x, 82, 1, 18, MAROON).rect(x + 1, 82, 0.5, 18, BRICK);
// Popcorn machine on the counter.
snack.rect(100, 36, 14, 36, BLACK).rect(101, 38, 12, 5, RED).rect(101, 38, 12, 1, PINK).ramp(101, 45, 12, 18, [CREAM, PALE, PALE]).ramp(102, 54, 10, 9, [CREAM, YELLOW, AMBER]);
for (let i = 0; i < 20; i++) snack.dot(102 + ((i * 7) % 20) / 2, 49 + ((i * i * 3) % 9), i % 3 ? WHITE : YELLOW);
snack.rect(101, 65, 12, 6, RED).rect(101, 65, 12, 1, PINK).rect(102, 46, 0.5, 16, WHITE);
// Supply cabinet.
snack.rect(128, 40, 24, 64, BLACK).ramp(129, 42, 22, 60, [SILVER, LIGHT, LIGHT, MID]).bevel(129, 42, 10, 60).bevel(140, 42, 11, 60).rect(139, 42, 1, 60, BLACK).rect(137, 68, 1, 6, BLACK).rect(141, 68, 1, 6, BLACK);
snack.text(130, 48, 'SU', BLACK).text(141, 48, 'PP', BLACK);
// Snow cones: the machine is dead, but the cups are free.
snack.rect(61, 44, 12, 28, BLACK).ramp(62, 45, 10, 9, [PALE, CYAN, TEAL]).rect(63, 47, 8, 2, WHITE).rect(62, 56, 10, 16, WHITE).rect(70, 56, 2, 16, SILVER);
for (let y = 58; y < 72; y += 4) snack.rect(63 + ((y >> 1) % 2), y, 8 - ((y >> 1) % 2) * 2, 1, RED);

/** Bare shelves. Last night was hard on the napkins. */
const cabinetOpen = snack.cut(124, 40, 32, 64);
cabinetOpen.rect(4, 0, 24, 64, BLACK).ramp(5, 2, 22, 60, [BLACK, INK]).rect(0, 4, 4, 60, LIGHT).bevel(0, 4, 4, 60).rect(28, 4, 4, 60, LIGHT).bevel(28, 4, 4, 60);
cabinetOpen.rect(5, 22, 22, 2, LIGHT).rect(5, 44, 22, 2, LIGHT).rect(12, 36, 7, 8, BROWN).rect(14, 38, 3, 4, BLACK);

export const image = snack.toImage();
/** For drawing something else on it. */
export const canvases = { cabinetOpen };
export const parts = { cabinetOpen: cabinetOpen.toImage() };
