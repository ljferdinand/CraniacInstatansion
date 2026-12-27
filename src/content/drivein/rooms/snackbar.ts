/** The snack bar: 320 by 136, indoors. */
import { Canvas } from '../../canvas.ts';
import { BLACK, BLUE, BROWN, CYAN, LIGHT, RED, type Shared, WHITE, YELLOW } from './palette.ts';

const SHARED: Shared = [BLACK, BROWN, LIGHT];
const snack = new Canvas(160, 136, BROWN);
for (let x = 0; x < 160; x += 8) snack.rect(x, 0, 1, 88, BLACK);
snack.rect(0, 0, 160, 8, BLACK).rect(0, 8, 160, 2, LIGHT);
snack.rect(0, 84, 160, 4, LIGHT);
// Checkered floor.
for (let y = 88; y < 136; y += 8) for (let x = 0; x < 160; x += 8) snack.rect(x, y, 8, 8, ((x + y) >> 3) % 2 ? LIGHT : RED);
snack.rect(0, 88, 160, 1, BLACK);
// Door back outside.
snack.rect(4, 32, 20, 72, BLACK).rect(6, 36, 16, 68, BLUE).rect(12, 42, 1, 1, WHITE).rect(18, 50, 1, 1, WHITE).rect(8, 56, 1, 1, WHITE);
snack.rect(6, 78, 16, 26, BLACK).text(8, 24, 'OUT', YELLOW);
// Poster.
snack.rect(28, 24, 28, 40, BLACK).rect(29, 25, 26, 38, WHITE).rect(29, 25, 26, 8, CYAN);
snack.text(37, 26, 'NEW', BLACK).text(33, 36, '2-PLY', RED);
snack.rect(35, 47, 12, 12, BLACK).rect(36, 48, 10, 10, LIGHT).rect(36, 48, 4, 10, WHITE).rect(37, 51, 2, 4, BLACK).rect(46, 56, 5, 2, BLACK);
// Menu board.
snack.rect(68, 14, 44, 20, BLACK).text(72, 16, 'HOT DOGS', YELLOW).text(72, 25, 'WARM ICE', WHITE);
// Counter, with the clerk's spot in the middle.
snack.rect(60, 72, 56, 32, BLACK).rect(61, 74, 54, 4, LIGHT).rect(61, 80, 54, 22, RED);
for (let x = 64; x < 114; x += 8) snack.rect(x, 82, 1, 18, BLACK);
// Popcorn machine on the counter.
snack.rect(100, 36, 14, 36, BLACK).rect(101, 38, 12, 5, RED).rect(101, 45, 12, 18, LIGHT).rect(102, 56, 10, 7, YELLOW);
for (let i = 0; i < 20; i++) snack.dot(102 + ((i * 7) % 10), 50 + ((i * 5) % 7), YELLOW);
snack.rect(101, 65, 12, 6, RED);
// Supply cabinet.
snack.rect(128, 40, 24, 64, BLACK).rect(129, 42, 22, 60, LIGHT).rect(139, 42, 1, 60, BLACK).rect(137, 68, 1, 6, BLACK).rect(141, 68, 1, 6, BLACK);
snack.text(130, 48, 'SU', BLACK).text(141, 48, 'PP', BLACK);
// Snow cones: the machine is dead, but the cups are free.
snack.rect(61, 44, 12, 28, BLACK).rect(62, 45, 10, 9, CYAN).rect(63, 47, 8, 2, WHITE).rect(62, 56, 10, 16, WHITE);
for (let y = 58; y < 72; y += 4) snack.rect(63 + ((y >> 1) % 2), y, 8 - ((y >> 1) % 2) * 2, 1, RED);

/** Bare shelves. Last night was hard on the napkins. */
const cabinetOpen = snack.cut(124, 40, 32, 64);
cabinetOpen.rect(4, 0, 24, 64, BLACK).rect(0, 4, 4, 60, LIGHT).rect(28, 4, 4, 60, LIGHT);
cabinetOpen.rect(5, 22, 22, 2, LIGHT).rect(5, 44, 22, 2, LIGHT).rect(12, 36, 7, 8, BROWN).rect(14, 38, 3, 4, BLACK);


export const shared = SHARED;
export const image = snack.toImage(SHARED);
export const parts = { cabinetOpen: cabinetOpen.toImage(SHARED) };
