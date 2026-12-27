import { Canvas } from '../canvas.ts';

const [BLACK, WHITE, RED, CYAN, , GREEN, BLUE, YELLOW, ORANGE, BROWN, , DARK, , , , LIGHT] = Array.from({ length: 16 }, (_, i) => i);

// ---- The lot: 640 by 136, outdoors at night ----

export const LOT_SHARED: [number, number, number] = [BLACK, BLUE, DARK];

const lot = new Canvas(320, 136, BLACK);
// Sky, fading to blue at the treeline.
lot.mesh(0, 40, 320, 16, BLUE).rect(0, 56, 320, 36, BLUE);
for (let i = 0; i < 70; i++) lot.dot((i * 97) % 320, (i * 37) % 44, i % 5 ? WHITE : CYAN);
lot.oval(128, 18, 6, 12, YELLOW).oval(131, 15, 5, 10, BLACK);
// Trees behind the fence.
for (let x = 96; x < 320; x++) {
  const h = 8 + Math.round(4 * Math.sin(x / 5) + 3 * Math.sin(x / 2.3));
  lot.rect(x, 84 - h, 1, h + 8, BLACK);
}
for (let x = 100; x < 320; x += 4) lot.rect(x, 80, 1, 12, GREEN);
lot.rect(100, 83, 220, 1, GREEN);
// Gravel.
lot.rect(0, 92, 320, 44, DARK);
for (let i = 0; i < 260; i++) lot.dot((i * 73) % 320, 96 + ((i * 29) % 40), i % 3 ? BLACK : BLUE);
for (let x = 110; x < 310; x += 36) for (let k = 0; k < 24; k++) lot.rect(x + 12 - (k >> 1), 108 + k, 2, 1, WHITE);

// Snack bar building.
lot.rect(0, 32, 96, 64, BLACK).rect(0, 34, 94, 60, RED);
for (let y = 38; y < 94; y += 4) lot.rect(0, y, 94, 1, BLACK);
lot.rect(0, 24, 98, 10, BLACK).rect(0, 26, 97, 5, YELLOW);
lot.rect(6, 6, 52, 18, BLACK).frame(7, 7, 50, 16, YELLOW).text(12, 12, 'SNACK BAR', WHITE);
lot.rect(12, 23, 2, 3, DARK).rect(50, 23, 2, 3, DARK);
// Windows, somebody home.
for (const x of [8, 76]) {
  lot.rect(x, 48, 16, 24, BLACK).rect(x + 1, 50, 14, 20, YELLOW).rect(x + 7, 50, 1, 20, BLACK).rect(x + 1, 59, 14, 1, BLACK);
}
// Door, open and glowing.
lot.rect(48, 40, 16, 56, BLACK).rect(50, 44, 12, 52, YELLOW).rect(50, 44, 4, 52, BLACK);
lot.rect(48, 96, 16, 2, BLACK);

// Speaker on a pole.
lot.rect(139, 64, 2, 42, BLACK).rect(136, 56, 8, 16, BLACK).rect(137, 58, 6, 12, CYAN);
for (let y = 60; y < 68; y += 2) lot.rect(138, y, 4, 1, BLACK);
lot.rect(137, 104, 6, 2, BLACK);

// A station wagon, facing left. Its trunk is the box at the right end.
lot.rect(156, 74, 40, 14, BLACK).rect(158, 76, 10, 10, CYAN).rect(170, 76, 10, 10, CYAN).rect(182, 76, 10, 10, CYAN);
lot.rect(148, 86, 56, 14, RED).rect(148, 92, 56, 3, ORANGE).rect(146, 96, 60, 4, BLACK);
lot.rect(148, 87, 2, 4, YELLOW).rect(180, 88, 1, 9, BLACK).rect(168, 88, 1, 9, BLACK).rect(176, 89, 2, 1, WHITE);
for (const x of [158, 194]) lot.oval(x, 100, 4, 8, BLACK).oval(x, 100, 2, 4, LIGHT);

export const trunkOpen = lot.cut(196, 64, 16, 40);
trunkOpen.rect(0, 0, 14, 22, BLACK).rect(1, 2, 11, 6, RED).rect(1, 10, 11, 8, DARK);
trunkOpen.rect(0, 22, 8, 10, DARK).frame(0, 22, 8, 10, BLACK);

export const pickles = trunkOpen.cut(0, 16, 8, 16);
pickles.rect(2, 3, 4, 2, WHITE).rect(1, 5, 6, 10, GREEN).rect(3, 7, 1, 5, BLACK).rect(5, 8, 1, 5, BLACK);

// The movie screen, with a hole where the star used to be.
lot.rect(240, 80, 3, 14, BLACK).rect(300, 80, 3, 14, BLACK);
lot.rect(230, 6, 84, 76, BLACK).rect(232, 8, 80, 72, CYAN);
lot.rect(232, 60, 80, 20, YELLOW);
for (const [x, w] of [[238, 12], [292, 14]]) for (let k = 0; k < w; k++) lot.rect(x + k, 60 - Math.min(k, w - k) * 3, 1, Math.min(k, w - k) * 3, DARK);
lot.oval(268, 28, 5, 9, BLACK).rect(262, 36, 13, 24, BLACK).rect(258, 36, 20, 6, BLACK).rect(263, 60, 4, 20, BLACK).rect(270, 60, 4, 20, BLACK);

// ---- The snack bar: 320 by 136, indoors ----

export const SNACK_SHARED: [number, number, number] = [BLACK, BROWN, LIGHT];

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

export const cabinetOpen = snack.cut(124, 40, 32, 64);
cabinetOpen.rect(4, 0, 24, 64, BLACK).rect(0, 4, 4, 60, LIGHT).rect(28, 4, 4, 60, LIGHT);
cabinetOpen.rect(5, 22, 22, 2, LIGHT).rect(5, 44, 22, 2, LIGHT);
for (const [x, c] of [[6, RED], [11, YELLOW], [16, RED], [21, CYAN]]) cabinetOpen.rect(x, 12, 4, 10, c);
cabinetOpen.rect(7, 52, 8, 10, YELLOW).rect(18, 50, 6, 12, GREEN);

export const napkins = cabinetOpen.cut(12, 24, 8, 24);
napkins.rect(0, 4, 8, 16, WHITE).rect(0, 4, 8, 1, LIGHT).rect(3, 7, 2, 4, BLACK).rect(0, 16, 8, 1, LIGHT);

export const lotImage = lot.toImage(LOT_SHARED);
export const snackImage = snack.toImage(SNACK_SHARED);
export const images = {
  trunkOpen: trunkOpen.toImage(LOT_SHARED),
  pickles: pickles.toImage(LOT_SHARED),
  cabinetOpen: cabinetOpen.toImage(SNACK_SHARED),
  napkins: napkins.toImage(SNACK_SHARED),
};
