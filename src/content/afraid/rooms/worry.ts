/** The Department of Worry. It has its own coffee: 320 by 136. */
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, MOSS, NAVY, ORANGE, PALE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { inside, screen, wayOut } from './place.ts';

const c = inside(160, [MOSS, TEAL, MOSS], [WOOD, UMBER], [WOOD, UMBER, INK]);
wayOut(c);
c.rect(79, 4, 0.5, 10, BLACK).rect(73, 13, 13, 4, BLACK).rect(74, 14, 11, 2, SILVER).pool(79.5, 26, 34, 50, 1);
// The dial.
c.rect(28, 16, 28, 48, BLACK).rect(28.5, 17, 27, 46, CREAM).bevel(28.5, 17, 27, 46);
for (let a = 0; a <= 40; a++) { const t = Math.PI + (a / 40) * Math.PI; for (let r = 15; r < 21; r++) c.rect(41.5 + Math.cos(t) * r * 0.52, Math.round(47 + Math.sin(t) * r), 0.5, 1, a < 14 ? GREEN : a < 27 ? AMBER : RED); }
c.line(41.5, 47, 42.5, 29, BLACK, 1).oval(41.5, 47, 1.5, 3, BLACK).text(30, 54, 'OK', DARK).text(44, 54, 'NO', RED);
// A desk, a button, and a wire that goes nowhere.
c.rect(28, 84, 26, 20, BLACK).ramp(28.5, 85, 25, 19, [SILVER, MID]).rect(26, 81, 30, 4, BLACK).rect(26.5, 82, 29, 2, LIGHT).rect(35, 75, 11, 7, BLACK).rect(35.5, 76, 10, 5, YELLOW).oval(40, 74, 3.5, 4, BLACK).oval(40, 74, 3, 3, RED).rect(38, 72, 2, 1, ORANGE).line(46, 80, 50, 88, BLACK, 0.5).line(50, 88, 50, 97, BLACK, 0.5).speck(50, 98, AMBER).speck(49.5, 99, AMBER).speck(51, 99, AMBER).rect(29, 74, 4, 7, BLACK).rect(29.5, 75, 3, 5, WHITE).speck(33, 77, BLACK);
// In case of emergency. Please define emergency.
c.rect(60, 24, 20, 80, BLACK).ramp(60.5, 25, 19, 78, [RED, MAROON]).bevel(60.5, 25, 19, 78).rect(63, 42, 14, 34, BLACK).ramp(63.5, 43, 13, 32, [PALE, CYAN, TEAL]).line(65, 60, 71, 45, WHITE, 0.5).line(68, 70, 75, 52, WHITE, 0.5).rect(62, 28, 16, 11, WHITE).text(64, 31, 'SOS', RED).rect(65, 80, 6, 11, BLACK).rect(72.5, 80, 5, 14, WHITE).rect(73, 82, 4, 1, MID).rect(73, 84, 3, 1, MID).rect(73, 87, 4, 5, SILVER);
for (let y = 82; y < 90; y += 3) for (let x = 66; x < 70; x += 1.5) c.rect(x, y, 1, 2, SILVER);
// Forty-one binders. With tabs.
for (const y of [16, 40]) {
  for (let i = 0; i < 12; i++) { const col = [BLUE, MAROON, INK, BRICK, NAVY, MOSS][(i * 5 + y) % 6]; c.rect(84 + i * 2.7, y, 2.7, 22, BLACK).rect(84.5 + i * 2.7, y + 1, 1.8, 20, col).rect(84.5 + i * 2.7, y + 5, 1.8, 6, WHITE).rect(85 + i * 2.7, y - 1, 1, 2, [YELLOW, CYAN, ORANGE][i % 3]); }
  c.rect(83, y + 22, 34, 3, BLACK).rect(83.5, y + 23, 33, 1, WOOD);
}
c.rect(85, 70, 22, 10, BLACK).rect(85.5, 71, 21, 8, WHITE).text(87, 72, 'WHY?', RED);
// Something to ask about anybody.
c.rect(126, 82, 30, 22, BLACK).ramp(126.5, 83, 29, 21, [TAN, WOOD]).rect(124, 79, 34, 4, BLACK).rect(124.5, 80, 33, 2, TAN);
screen(c, 129, 50, 22, 27, [INK, NAVY]);
c.rect(138, 76, 4, 4, BLACK).rect(132, 60, 15, 5, BLACK).rect(132.5, 61, 14, 3, WHITE).rect(133, 61, 0.5, 3, BLACK).text(134, 54, 'WHO?', GREEN).rect(131, 77, 18, 3, BLACK).rect(131.5, 78, 17, 1, SILVER);
c.rect(122, 10, 33, 30, BLACK).rect(122.5, 11, 32, 28, WHITE).text(124, 14, 'DAYS', DARK).text(124, 22, 'SINCE', DARK).text(124, 30, 'WORRY', DARK).text(147, 20, '0', RED, 1.5, 2);
export const image = c.toImage();
