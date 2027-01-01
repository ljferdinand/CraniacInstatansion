/** The floor, which is what they call the office, because "office" tested badly: 640 by 136. */
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, MOSS, NAVY, ORANGE, PALE, PINE, PINK, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';
import { arch, globe, inside, plant, screen, soft, wayOut } from './place.ts';

const c = inside(320, [LIGHT, SILVER, WHITE], [TAN, WOOD], [LIGHT, MID, DARK]);
for (const x of [46, 122, 206, 282]) globe(c, x, 18);
wayOut(c, 0);
// A desk that goes up and down. It's up. Nobody has the heart to tell it.
screen(c, 26, 44, 17, 21, [NAVY, BLUE, TEAL]);
for (let y = 49; y < 60; y += 2) c.rect(29 + (y % 3), y, 5 + (y % 5), 1, y % 4 === 1 ? CYAN : GREEN);
c.rect(34, 64, 1.5, 5, BLACK).rect(23, 68, 24, 5, BLACK).rect(23.5, 69, 23, 3, CREAM).rect(25, 73, 2, 31, BLACK).rect(25.5, 73, 1, 31, SILVER).rect(44, 73, 2, 31, BLACK).rect(44.5, 73, 1, 31, SILVER).rect(24, 64, 3, 4, BLACK).rect(24.5, 65, 2, 3, PINK);
soft(c, 31, 72, 14, 17, [WHITE, SILVER]).rect(36, 79, 4, 2, BLACK).rect(33, 82, 4, 5, YELLOW).rect(33.5, 83, 2.5, 1, DARK);
const drawerOpen = c.cut(32, 72, 12, 16);
drawerOpen.rect(0, 0, 12, 16, BLACK).rect(0.5, 1, 11, 11, INK).ramp(1, 2, 10, 9, [DARK, INK]).rect(0.5, 13, 11, 2, WHITE).rect(4.5, 13, 3, 1, BLACK);
// The whiteboard: nine hundred arrows, one circle.
c.rect(52, 16, 32, 48, BLACK).rect(52.5, 17, 31, 45, WHITE).bevel(52.5, 17, 31, 45).rect(56, 62, 20, 3, BLACK).rect(57, 62, 4, 1, RED).rect(63, 62, 4, 1, BLUE);
for (let i = 0; i < 22; i++) {
  const a = i * 0.29 + 0.1;
  const [x, y] = [67.5 + Math.cos(a) * 15, Math.round(39 + Math.sin(a) * 19)];
  c.line(x, y, 67.5 + Math.cos(a) * 11.5, Math.round(39 + Math.sin(a) * 9), [BLUE, RED, GREEN, DARK][i % 4], 0.5).speck(67.5 + Math.cos(a + 0.12) * 12, Math.round(39 + Math.sin(a + 0.12) * 10), DARK);
}
c.oval(67, 39, 11, 9, RED).oval(67, 39, 10.5, 8, WHITE).text(58, 37, 'GOOD?', DARK);
// A beanbag, with two dents and a phone.
c.oval(63, 94, 10.5, 11, BLACK).oval(63, 95, 10, 9, ORANGE).oval(59, 91, 4, 4, BRICK).oval(66, 90, 4, 4, BRICK).oval(60, 97, 5, 4, AMBER).rect(62, 80, 5, 9, BLACK).rect(62.5, 81, 4, 7, CYAN).rect(63.5, 83, 2, 3, MID).speck(63.5, 82, BLACK).speck(65, 82, BLACK);
// The goggles, on a stand like a hat.
c.rect(99, 82, 2, 20, BLACK).rect(99.5, 82, 1, 20, SILVER).rect(95, 101, 10, 3, BLACK).rect(95.5, 101, 9, 2, SILVER).oval(99.5, 72, 4.5, 9, BLACK).oval(99.5, 72, 4, 8, CREAM).rect(93, 68, 14, 11, BLACK).ramp(93.5, 69, 13, 9, [WHITE, SILVER]).rect(95, 71, 10, 5, BLACK).ramp(95.5, 72, 9, 3, [PURPLE, PINK]);
arch(c, 112, [TAN, WOOD], [YELLOW, AMBER, BRICK]);
c.oval(121.5, 28, 2, 4, YELLOW).oval(121.5, 29, 1, 2, WHITE).rect(120.5, 32, 3, 8, CREAM).rect(121.5, 31, 0.5, 2, BLACK);
// The fridge. It has opinions.
soft(c, 140, 40, 16, 64, [WHITE, SILVER, LIGHT]).rect(140.5, 78, 15, 1, BLACK).rect(152, 60, 1, 14, BLACK).rect(152, 82, 1, 14, BLACK).rect(142.5, 46, 8, 18, BLACK).ramp(143, 47, 7, 16, [TEAL, NAVY]).rect(144.5, 51, 1, 2, WHITE).rect(148, 51, 1, 2, WHITE).rect(145, 57, 3, 1, WHITE).rect(142, 82, 4, 6, YELLOW).rect(147, 84, 3, 5, PINK);
// A printer that makes things.
c.rect(160, 90, 20, 14, BLACK).ramp(160.5, 91, 19, 13, [WHITE, SILVER]).rect(161, 64, 18, 27, BLACK).rect(161.5, 65, 17, 25, LIGHT).rect(163, 68, 14, 19, BLACK).ramp(163.5, 69, 13, 17, [INK, DARK]).rect(163, 74, 14, 1, SILVER).rect(168.5, 72, 3, 5, AMBER).rect(169.5, 77, 1, 3, ORANGE).rect(166, 84, 8, 2, SILVER).rect(168, 80, 4, 4, ORANGE).oval(176, 60, 3, 5, BLACK).oval(176, 60, 2.5, 4, ORANGE).oval(176, 60, 0.5, 1, BLACK);
// The Department of Worry. It asked for a normal door.
c.rect(184, 32, 20, 72, BLACK).rect(184.5, 33, 19, 71, MAROON).rect(187, 38, 14, 28, BLACK).ramp(187.5, 39, 13, 26, [CREAM, AMBER]).rect(187, 70, 14, 28, BRICK).bevel(187, 70, 14, 28).rect(200, 74, 2, 4, AMBER).rect(192, 46, 5, 14, UMBER).oval(194, 45, 2, 4, UMBER);
c.rect(183, 13, 22, 18, BLACK).rect(183.5, 14, 21, 16, WHITE).text(186, 15, 'DEPT', RED).text(184.5, 23, 'WORRY', RED);
c.shade(184, 104, 20, 3, -1);
// It reads whatever is put in it. Once.
soft(c, 208, 66, 16, 38, [DARK, INK]).rect(210, 70, 12, 3, BLACK).rect(212, 62, 8, 9, BLACK).rect(212.5, 63, 7, 8, WHITE).rect(213.5, 65, 5, 1, MID).rect(213.5, 67, 4, 1, MID).rect(210, 76, 5, 4, GREEN).rect(209, 84, 14, 18, BLACK).rect(209.5, 85, 13, 16, SILVER);
for (let x = 210; x < 222; x += 1) c.rect(x, 86 + ((x * 7) % 5), 0.5, 13 - ((x * 3) % 5), x % 3 ? WHITE : CREAM);
// The interview room: glass, two chairs, and one of them is bolted down.
c.rect(228, 24, 24, 80, BLACK).ramp(229, 25, 22, 78, [PALE, WHITE, SILVER]).rect(229, 88, 22, 15, LIGHT);
for (const [x, col] of [[231, RED], [242, MID]] as const) c.rect(x, 66, 2, 22, BLACK).rect(x + 0.5, 67, 1, 20, col).rect(x, 80, 7, 3, BLACK).rect(x + 0.5, 81, 6, 1, col).rect(x, 83, 1, 13, BLACK).rect(x + 6, 83, 1, 13, BLACK);
c.speck(242, 95, YELLOW).speck(248, 95, YELLOW).rect(239.5, 25, 0.5, 79, BLACK).line(231, 50, 236, 32, WHITE, 1).line(243, 58, 249, 36, WHITE, 1).rect(228, 24, 24, 9, BLACK).text(232, 26, 'JOBS', GREEN);
// The nursery. There's a glow in the round window, like a fish tank.
arch(c, 256, [PALE, SILVER], [CYAN, TEAL, NAVY]);
c.oval(265.5, 58, 6, 12, BLACK).oval(265.5, 58, 5.5, 11, SILVER).oval(265.5, 58, 4.5, 9, BLACK).oval(265.5, 58, 4, 8, CYAN).oval(264.5, 55, 2, 4, WHITE).pool(265.5, 58, 16, 30, 1).text(250.5, 22, 'NURSERY', TEAL);
// Stairs, with a dip in the middle of every one.
c.rect(288, 24, 24, 80, BLACK).ramp(289, 25, 22, 79, [NAVY, INK, DARK]);
for (let k = 0; k < 10; k++) { const [x, y, w] = [290 + k * 0.8, 96 - k * 7, 20 - k * 1.2]; c.rect(x, y, w, 8, BLACK).rect(x, y, w, 2, k < 5 ? LIGHT : MID).rect(x + w * 0.35, y, w * 0.3, 1, DARK).rect(x, y + 2, w, 5, k < 5 ? MID : DARK); }
c.rect(292, 27, 16, 9, BLACK).rect(292.5, 28, 15, 7, PINE).text(292.5, 29, 'ROOF', WHITE);
plant(c, 88, 104, 0.8);
plant(c, 134, 104, 1);
plant(c, 281, 104, 1.1, [MOSS, GREEN]);
export const canvases = { drawerOpen };
export const image = c.toImage();
export const parts = { drawerOpen: drawerOpen.toImage() };
