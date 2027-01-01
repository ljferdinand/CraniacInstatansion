/** Outside, in 2026: 480 by 136. It's cold, it's loud, and it smells of hot dogs. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BRICK, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, NAVY, ORANGE, PALE, PINE, PINK, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';
import { city, soft } from './place.ts';

const c = city(new Canvas(240, 136, BLACK), 92, 2);
// The road, a bus lane, a bicycle lane, and then us.
c.ramp(0, 90, 240, 14, [INK, DARK]).rect(0, 90, 240, 1, BLACK).rect(0, 96, 240, 2, PINE);
for (let x = 4; x < 240; x += 14) c.rect(x, 93, 6, 1, YELLOW);
c.rect(0, 102, 240, 2, BLACK).rect(0, 103, 240, 1, LIGHT).ramp(0, 104, 240, 32, [MID, LIGHT, MID]).grain(0, 104, 240, 32, 7).grain(0, 104, 240, 32, 17, 1);
for (let y = 104; y < 136; y += 10) c.rect(0, y, 240, 1, DARK);
for (let i = 0; i < 18; i++) c.line(i * 15 + 5, 105, i * 17 - 12, 135, DARK, 0.5);
// Tender Machines: all glass.
c.rect(0, 0, 50, 104, BLACK).ramp(0, 0, 49, 104, [TEAL, CYAN, PALE, CREAM]);
for (let x = 0; x < 50; x += 12) c.rect(x, 0, 0.5, 104, WHITE);
for (const y of [6, 40]) c.rect(0, y, 49, 1, WHITE);
c.rect(5, 14, 40, 20, BLACK).rect(5.5, 15, 39, 18, CREAM).text(13, 17, 'TENDER', BRICK).text(9, 25, 'MACHINES', BRICK);
c.rect(12, 42, 28, 62, BLACK).ramp(13, 43, 26, 61, [CREAM, YELLOW, TAN]).rect(25.5, 43, 1, 61, BLACK).rect(23, 70, 1.5, 12, AMBER).rect(27.5, 70, 1.5, 12, AMBER).rect(17, 60, 6, 16, PINE).rect(18, 76, 3, 12, WHITE).rect(30, 78, 6, 26, WOOD).pool(26, 110, 18, 8, 1);
// A cab. There's nobody in it, and it's being very considerate.
c.rect(53, 82, 43, 16, BLACK).oval(63, 74, 6, 8, BLACK).oval(85, 74, 6, 8, BLACK).rect(62, 66, 24, 18, BLACK).ramp(63, 67, 22, 16, [CYAN, NAVY]).rect(73.5, 66, 1.5, 18, BLACK).ramp(53.5, 83, 42, 13, [WHITE, SILVER, LIGHT]).rect(53.5, 90, 42, 1, MID);
c.rect(70, 60, 9, 5, BLACK).oval(74, 61, 2.5, 3, BLACK).oval(74, 61, 2, 2, CYAN).rect(65, 74, 1, 6, BLACK).oval(66, 78, 2, 4, BLACK).rect(53.5, 85, 2, 3, YELLOW).rect(93.5, 85, 2, 3, RED).rect(77, 85, 13, 5, BLACK).text(77.5, 85, 'CAB', YELLOW);
for (const x of [61, 87]) c.oval(x, 98, 4, 6, BLACK).oval(x, 98, 2.5, 4, MID).oval(x, 98, 1, 2, BLACK);
c.pool(50, 88, 9, 9, 1);
// Lockers, with somebody's whole evening in each.
soft(c, 100, 48, 20, 56, [ORANGE, BRICK]);
for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if (!(x === 1 && y === 1)) c.rect(101.5 + x * 6, 52 + y * 10, 5, 9, BLACK).rect(102 + x * 6, 53 + y * 10, 4, 7, x === y % 3 ? AMBER : ORANGE).speck(105 + x * 6, 57 + y * 10, BLACK);
c.rect(107.5, 62, 5, 9, BLACK).rect(108, 63, 4, 7, CYAN).oval(109.5, 66, 0.5, 1, BLACK);
// The billboard: two brides, on a cake.
c.rect(122, 40, 3, 50, BLACK).rect(122.5, 40, 1, 50, MID);
c.rect(100, 0, 48, 41, BLACK).ramp(101, 1, 46, 38, [PINK, PURPLE, NAVY]);
soft(c, 104, 26, 24, 13, [WHITE, CREAM, PINK]);
soft(c, 108, 19, 16, 8, [WHITE, CREAM]);
for (let x = 105; x < 127; x += 3) c.rect(x, 28, 1.5, 3, PINK);
for (const [x, hair, skin, dress] of [[112, UMBER, 20, WHITE], [117, AMBER, 9, CREAM]] as const) {
  for (let k = 0; k < 9; k++) c.rect(x - k * 0.25, 11 + k, 2 + k * 0.5, 1, dress);
  c.oval(x + 0.5, 7, 1, 3, hair).rect(x, 6, 2, 3, skin).rect(x - 0.5, 9, 3, 2, dress).rect(x - 1, 6, 0.5, 9, WHITE);
}
c.rect(114.5, 12, 2, 1, 20).text(131, 5, 'I DO', WHITE).text(131, 13, 'I DO', YELLOW).text(130, 28, 'CAKE', CYAN);
// Scooters. They fell out of an airplane.
for (const [x, y, lean, col] of [[126, 100, 0.4, GREEN], [132, 101, -0.5, ORANGE], [138, 99, 0.7, CYAN], [142, 102, -0.2, GREEN]] as const) {
  c.line(x, y, x + 8, y - 2, BLACK, 1.5).line(x, y - 1, x + 7, y - 3, col, 1).line(x + 7, y - 2, x + 7 + lean * 6, y - 18, BLACK, 1.5).line(x + 7, y - 2, x + 7 + lean * 6, y - 17, col, 0.5).rect(x + 5 + lean * 6, y - 19, 4, 2, BLACK).oval(x, y, 1, 2, BLACK).oval(x + 8, y - 1, 1, 2, BLACK);
}
c.rect(134, 82, 6, 7, BLACK).rect(134.5, 83, 5, 5, WOOD).rect(134.5, 85, 5, 1, UMBER);
// The picket sign, leaning on a tree.
c.rect(163, 40, 3, 64, BLACK).rect(163.5, 40, 1.5, 64, UMBER);
for (const [x, y, fx, fy] of [[152, 36, 164, 52], [156, 26, 164, 46], [163, 20, 164, 42], [170, 24, 164, 46], [176, 34, 164, 52]]) c.line(fx, fy, x, y, BLACK, 1.5).line(fx, fy, x, y, UMBER, 0.5).line((x + fx) / 2, Math.round((y + fy) / 2), x + 3, y + 6, UMBER, 0.5);
for (let i = 0; i < 22; i++) c.speck(152 + ((i * 7) % 26), 22 + ((i * 11) % 28), i % 2 ? YELLOW : WHITE);
const picket = (good: boolean) => {
  const s = c.cut(152, 56, 12, 48);
  s.rect(5, 22, 1.5, 26, BLACK).rect(5.5, 22, 0.5, 26, WOOD).rect(0, 2, 12, 22, BLACK).rect(0.5, 3, 11, 20, WHITE);
  if (good) s.text(0.5, 5, 'ASK', RED).text(2.5, 13, 'US', RED).rect(1.5, 20, 9, 1, RED);
  else s.text(0.5, 5, 'ST', DARK).text(8.5, 5, 'P', LIGHT).ramp(1, 13, 10, 9, [LIGHT, SILVER]).rect(3, 17, 1, 6, LIGHT).rect(7, 16, 1, 7, MID);
  return s;
};
c.stamp(picket(false).toImage(), 152, 56);
// A drone, with a burrito.
c.rect(171, 22, 14, 3, BLACK).rect(175, 20, 6, 8, BLACK).rect(175.5, 21, 5, 6, WHITE).rect(177, 23, 2, 2, RED).rect(169, 20, 6, 1, SILVER).rect(181, 20, 6, 1, SILVER).rect(171.5, 21, 1, 2, MID).rect(183.5, 21, 1, 2, MID).rect(177.5, 28, 0.5, 5, BLACK).rect(174, 33, 8, 5, BLACK).rect(174.5, 34, 7, 3, CREAM).rect(174.5, 34, 3, 3, SILVER);
// The food cart, which hasn't changed.
c.rect(207, 20, 1, 50, BLACK);
for (let k = 0; k < 9; k++) c.rect(207.5 - k * 2, 18 + k * 2, k * 4, 2, BLACK);
for (let i = -4; i < 4; i++) for (let k = 1; k < 9; k++) c.rect(207.5 + (i * k * 2) / 4, 18 + k * 2, k * 0.5, 2, i % 2 ? RED : YELLOW);
c.rect(192, 66, 32, 30, BLACK).ramp(192.5, 67, 31, 28, [SILVER, WHITE, SILVER, LIGHT]).bevel(192.5, 67, 31, 28).rect(191, 63, 34, 5, BLACK).rect(191.5, 64, 33, 3, RED).rect(196, 73, 24, 18, BLACK).rect(196.5, 74, 23, 16, YELLOW).text(202, 75, 'HOT', RED).text(200, 83, 'DOGS', RED);
for (const x of [198, 217]) c.oval(x, 98, 3.5, 6, BLACK).oval(x, 98, 2, 4, MAROON);
c.rect(196, 55, 5, 8, BLACK).rect(196.5, 56, 4, 7, RED).rect(203, 55, 5, 8, BLACK).rect(203.5, 56, 4, 7, YELLOW);
for (let i = 0; i < 8; i++) c.speck(213 + ((i * 3) % 7), 60 - i * 4, i % 2 ? SILVER : WHITE);
// Bicycles, which won.
for (const x of [228]) { c.oval(x, 92, 3, 6, BLACK).oval(x, 92, 2.5, 5, DARK).oval(x + 9, 92, 3, 6, BLACK).line(x, 92, x + 4, 82, TEAL, 1).line(x + 4, 82, x + 9, 92, TEAL, 1).line(x + 4, 92, x + 4, 80, TEAL, 1); }
export const image = c.toImage();
export const parts = { signFixed: picket(true).toImage() };
