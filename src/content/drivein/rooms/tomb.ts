/** Inside the film: 320 by 136, and in black and white. */
import { Canvas } from '../../canvas.ts';
import { BLACK, DARK, LIGHT, MID, SILVER, WHITE } from '../../palette.ts';

const tomb = new Canvas(160, 136, MID);
tomb.ramp(0, 0, 160, 90, [DARK, MID, MID, MID]).grain(0, 0, 160, 90, 9);
for (let y = 0; y < 90; y += 14) tomb.rect(0, y, 160, 1, BLACK).shade(0, y + 1, 160, 1, 1);
for (let y = 0, r = 0; y < 90; y += 14, r++) for (let x = r % 2 ? 6 : 18; x < 160; x += 24) tomb.rect(x, y, 1, 14, BLACK).shade(x + 1, y + 1, 0.5, 13, 1);
tomb.ramp(0, 90, 160, 46, [MID, LIGHT, LIGHT, MID]).rect(0, 89, 160, 2, BLACK);
for (let i = 0; i < 90; i++) tomb.speck((i * 73) % 160, 94 + ((i * 29) % 42), i % 2 ? MID : SILVER);
// Two columns.
for (const x of [28, 122]) {
  tomb.rect(x, 0, 14, 100, BLACK).rect(x + 1, 0, 12, 98, LIGHT).rect(x + 1, 0, 2, 98, SILVER).rect(x + 10, 0, 3, 98, MID);
  for (let k = 3; k < 12; k += 3) tomb.rect(x + k, 10, 1, 80, MID);
  tomb.rect(x - 2, 4, 18, 8, BLACK).rect(x - 1, 5, 16, 6, WHITE).rect(x - 1, 9, 16, 2, LIGHT).rect(x - 2, 92, 18, 9, BLACK).rect(x - 1, 93, 16, 7, WHITE).rect(x - 1, 97, 16, 3, LIGHT);
}
// Hieroglyphs: eye, bird, coin, reel, water.
tomb.rect(46, 14, 72, 32, BLACK).ramp(47, 15, 70, 30, [SILVER, LIGHT, LIGHT]).bevel(47, 15, 70, 30).grain(47, 15, 70, 30, 19);
tomb.oval(54, 24, 4, 4, BLACK).oval(54, 24, 2, 2, WHITE).dot(54, 24, BLACK).line(54, 28, 57, 33, BLACK);
tomb.oval(68, 26, 3, 5, BLACK).rect(69, 18, 3, 5, BLACK).rect(72, 20, 2, 1, BLACK).rect(66, 31, 1, 5, BLACK).rect(69, 31, 1, 5, BLACK);
tomb.oval(82, 26, 4, 8, BLACK).oval(82, 26, 3, 6, WHITE).rect(82, 22, 1, 9, BLACK).rect(81, 23, 1, 1, BLACK).rect(81, 30, 3, 1, BLACK);
tomb.oval(98, 26, 4, 8, BLACK).oval(98, 26, 1, 2, WHITE).dot(96, 22, WHITE).dot(100, 30, WHITE).dot(96, 30, WHITE).dot(100, 22, WHITE);
for (let x = 106; x < 115; x++) tomb.dot(x, 22 + (x % 3), BLACK).dot(x, 28 + (x % 3), BLACK);
tomb.rect(50, 39, 64, 1, MID).rect(50, 42, 58, 1, MID);
// Torch.
tomb.pool(19, 38, 16, 30, 1).rect(18, 46, 3, 18, BLACK).oval(19, 38, 3, 9, WHITE).oval(19, 41, 1, 4, LIGHT);
// Sarcophagus, open and waiting.
tomb.rect(54, 72, 54, 32, BLACK).ramp(55, 74, 52, 28, [SILVER, LIGHT, MID]).rect(57, 76, 48, 7, BLACK).rect(55, 86, 52, 1, BLACK);
for (let x = 58; x < 104; x += 7) tomb.rect(x, 90, 4, 8, BLACK).rect(x + 1, 91, 2, 6, WHITE);
// Where the camera is: a bright gap, and the audience beyond it.
tomb.rect(142, 24, 18, 76, BLACK).rect(144, 26, 16, 72, WHITE).ramp(144, 80, 16, 18, [WHITE, SILVER]).pool(148, 106, 20, 12, 1);
tomb.shade(54, 104, 54, 3, -1);
for (const [x, y] of [[146, 74], [152, 78], [157, 72]]) tomb.oval(x, y, 1, 4, BLACK).rect(x - 2, y + 4, 5, 20, BLACK);

const closed = tomb.cut(52, 56, 60, 48);
closed.rect(2, 8, 54, 14, BLACK).ramp(3, 10, 52, 10, [WHITE, WHITE, SILVER]).rect(8, 12, 9, 6, LIGHT).oval(12, 15, 3, 3, BLACK).oval(12, 15, 2, 2, LIGHT);
for (let x = 20; x < 52; x += 4) closed.rect(x, 11, 1, 8, BLACK);
closed.rect(3, 20, 52, 8, LIGHT).rect(2, 21, 54, 2, BLACK);

export const image = tomb.toImage();
export const parts = { closed: closed.toImage() };
