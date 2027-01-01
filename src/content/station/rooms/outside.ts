/** The bottom of the world: 640 by 136. Every way is north. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, CREAM, CYAN, DARK, INK, LIGHT, MAROON, MID, MIDNIGHT, MOSS, NAVY, ORANGE, PALE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW } from '../../palette.ts';
import { drift, ice, night, snow, thePole } from './base.ts';

const c = night(new Canvas(320, 136, BLACK), 80);
// Hills, or something lying down.
for (let x = 0; x < 320; x += 0.5) { const h = Math.round(9 + 6 * Math.sin(x / 23) + 3 * Math.sin(x / 7)); c.rect(x, 80 - h, 0.5, h, NAVY).rect(x, 80 - h, 0.5, 1, BLUE); }
snow(c, 80);
// The end of the station, on its legs.
c.rect(0, 26, 32, 72, BLACK).ramp(0, 27, 31.5, 70, [RED, MAROON]).rect(0, 22, 34, 6, BLACK).rect(0, 22, 33, 4, WHITE);
for (let y = 34; y < 96; y += 8) c.rect(0, y, 31.5, 1, MAROON).shade(0, y + 1, 31.5, 1, 1);
c.rect(5, 40, 22, 64, BLACK).rect(5.5, 41, 21, 63, YELLOW);
for (let y = 41; y < 104; y += 8) c.rect(5.5, y, 21, 4, INK);
c.rect(8, 45, 16, 59, BLACK).ramp(8.5, 46, 15, 58, [LIGHT, MID]).bevel(8.5, 46, 15, 58).oval(15.5, 60, 3.5, 7, BLACK).oval(15.5, 60, 3, 6, AMBER).oval(15.5, 80, 3, 6, RED).oval(15.5, 80, 1.5, 3, LIGHT).pool(15, 58, 16, 30, 1);
c.text(3, 31, 'ZERO', CREAM);
drift(c, 1, 106, 9, 16);
// He's looking at the door.
c.oval(40, 92, 6.5, 12, BLACK).oval(40, 92, 6, 11, WHITE).oval(42, 94, 4, 8, SILVER).oval(40, 73, 4.5, 9, BLACK).oval(40, 73, 4, 8, WHITE).oval(41.5, 74, 2.5, 6, SILVER).oval(39, 73, 3, 6, WHITE).speck(37.5, 70, BLACK).speck(40, 70, BLACK).rect(34, 73, 4, 2, ORANGE).rect(37, 78, 3, 1, BLACK).rect(35.5, 80, 9.5, 4, RED).rect(43, 83, 2, 9, RED).rect(35.5, 80, 9.5, 1, MAROON).line(46, 88, 50, 78, UMBER).line(34, 90, 31, 84, UMBER).rect(37, 62, 7, 3, BLACK).rect(38, 57, 5, 6, BLACK).rect(39, 90, 2.5, 3, YELLOW);
// Up to its windows.
c.rect(56, 44, 26, 34, BLACK).ramp(56.5, 45, 25, 32, [ORANGE, RED]).bevel(56.5, 45, 25, 32).rect(59, 49, 9, 16, BLACK).rect(59.5, 50, 8, 14, MIDNIGHT).rect(70, 49, 9, 16, BLACK).rect(70.5, 50, 8, 14, MIDNIGHT).line(60, 62, 64, 52, PALE, 0.5).line(71, 62, 75, 52, PALE, 0.5).rect(54, 40, 30, 5, WHITE).rect(54, 44, 30, 1, SILVER).rect(80, 62, 8, 16, BLACK).rect(80, 63, 7.5, 14, RED).oval(85, 69, 1.5, 3, CREAM);
c.rect(53, 80, 35, 18, BLACK);
for (let x = 54; x < 87; x += 4) c.rect(x, 82, 3, 14, DARK).rect(x, 82, 3, 2, MID);
drift(c, 64, 106, 18, 24); drift(c, 82, 106, 10, 12);
// The Pole, and a ring of flags that have all blown the same way.
thePole(c, 102, 22, 104, 4);
c.oval(102, 104, 8, 3, PALE).oval(101, 103, 5, 1, WHITE);
// The way in to the tunnel.
c.rect(114, 38, 28, 66, BLACK).rect(114.5, 39, 27, 65, WOOD).bevel(114.5, 39, 27, 65);
ice(c, 117, 44, 22, 60).rect(117, 43, 22, 1, BLACK).pool(128, 78, 9, 24, 1);
for (let i = 0; i < 7; i++) c.rect(117 + i * 3.2, 44, 2, 5 + ((i * 5) % 8), WHITE).rect(117.5 + i * 3.2, 49 + ((i * 5) % 8), 1, 4, PALE);
c.text(118, 32, 'DRILL', CREAM);
drift(c, 113, 106, 6, 11); drift(c, 143, 106, 7, 13);
const tunnelOpen = c.cut(116, 40, 24, 64);
tunnelOpen.oval(11.5, 40, 8.5, 32, BLACK).ramp(5, 40, 14, 24, [BLACK, NAVY]).oval(12, 42, 5, 16, MIDNIGHT).oval(12, 46, 2.5, 9, AMBER).pool(12, 44, 8, 22, 1).rect(3, 58, 18, 6, PALE);
// The best generator at the South Pole.
c.rect(148, 54, 40, 50, BLACK).ramp(148.5, 55, 39, 48, [MOSS, TEAL, INK]).bevel(148.5, 55, 39, 48).rect(152, 47, 5, 8, BLACK).rect(152.5, 48, 4, 7, MID);
for (let y = 60; y < 74; y += 3) c.rect(172, y, 13, 1, BLACK).rect(172, y + 1, 13, 1, LIGHT);
for (const [x, y, r] of [[156, 74, 6], [167, 86, 4]]) c.oval(x, y, r, r * 2, BLACK).oval(x, y, r - 0.5, r * 2 - 1, LIGHT).oval(x, y, r - 2, r * 2 - 4, DARK).oval(x, y, 0.5, 1, AMBER);
c.oval(180, 86, 3, 5, BLACK).oval(180, 86, 2.5, 4, CREAM).line(180, 86, 178, 89, RED);
drift(c, 186, 106, 8, 9);
const running = c.cut(148, 48, 40, 56);
// The belt, going round, and everything it's good for.
running.line(8, 13, 19, 29, BLACK, 1.5).line(8, 39, 19, 47, BLACK, 1.5).line(14, 26, 22, 38, BLACK, 1).line(32, 38, 34, 35, BLACK).rect(31, 39, 3, 1, CREAM).oval(23, 14, 1.5, 3, YELLOW).pool(23, 14, 9, 16, 1);
// Dropped out of the plane, the right way up.
c.rect(196, 60, 32, 44, BLACK).ramp(196.5, 61, 31, 42, [TAN, WOOD]).bevel(196.5, 61, 31, 42);
for (const x of [196.5, 211, 225]) c.rect(x, 61, 3, 42, WOOD).rect(x + 2.5, 61, 0.5, 42, BLACK);
c.rect(196, 72, 32, 1, BLACK).rect(202, 78, 9, 16, CREAM).rect(206, 80, 1.5, 11, RED).rect(204.5, 82, 4.5, 1, RED).rect(205.5, 81, 2.5, 1, RED).oval(222, 60, 9, 5, RED).oval(214, 59, 7, 4, WHITE).oval(204, 60, 8, 4, RED);
drift(c, 229, 106, 8, 10);
const crateOpen = c.cut(196, 56, 32, 48);
crateOpen.rect(0, 14, 32, 18, BLACK).ramp(0.5, 15, 31, 16, [BLACK, UMBER]).rect(0, 0, 32, 5, BLACK).rect(0.5, 1, 31, 3, TAN);
for (let i = 0; i < 26; i++) crateOpen.line(1 + ((i * 11) % 28), 30, 2 + ((i * 7) % 28), 26 - (i % 4), i % 2 ? YELLOW : AMBER, 0.5);
// No bottom. They checked.
for (let i = 0; i < 72; i++) {
  const [x, w] = [236 + i * 0.5, Math.round(3 + 5 * Math.sin((i / 72) * Math.PI) + 1.5 * Math.sin(i))];
  c.rect(x, 101 - w, 0.5, w * 2, BLACK).rect(x, 101 - w, 0.5, 2, CYAN).rect(x, 103 - w, 0.5, 2, TEAL).rect(x, 105 - w, 0.5, 1, NAVY);
}
c.rect(266, 72, 1, 24, BLACK).rect(267, 73, 7, 8, RED).rect(267, 73, 7, 1, ORANGE);
// The rope, and where it goes.
for (const [i, x] of [278, 290, 300, 308, 314].entries()) {
  const h = 34 - i * 6;
  c.rect(x, 104 - i * 5 - h, 1.5 - i * 0.2, h, BLACK).rect(x + 0.5, 104 - i * 5 - h, 0.5, h, WOOD);
}
c.line(278, 74, 290, 75, CREAM).line(290, 75, 300, 74, CREAM).line(300, 74, 308, 73, TAN).line(308, 73, 314, 74, MID).line(314, 74, 319, 74, DARK);
c.rect(280, 60, 13, 10, BLACK).rect(280.5, 61, 12, 8, CREAM).rect(282, 63, 8, 1, BLACK).rect(282, 66, 6, 1, RED).pool(312, 66, 14, 34, -1).pool(318, 70, 10, 40, -1);
/** It comes down out of nowhere, with one light on. */
const plane = c.cut(216, 16, 64, 48);
plane.rect(12, 20, 44, 13, BLACK).ramp(12.5, 21, 43, 11, [SILVER, LIGHT, MID]).oval(12, 26, 4, 6, BLACK).oval(12, 26, 3.5, 5, SILVER).rect(9, 22, 5, 4, CYAN).rect(50, 6, 9, 16, BLACK).rect(51, 7, 7, 15, RED).rect(18, 12, 28, 6, BLACK).rect(18.5, 13, 27, 4, RED).rect(18.5, 13, 27, 1, ORANGE).rect(4, 14, 1, 24, SILVER).oval(5.5, 26, 1.5, 3, AMBER);
for (let x = 20; x < 48; x += 5) plane.rect(x, 23, 3, 5, YELLOW);
plane.rect(17, 33, 1, 6, BLACK).rect(38, 33, 1, 6, BLACK).rect(10, 39, 40, 3, BLACK).rect(10, 39, 40, 1, MID).pool(4, 27, 4, 9, 1);
export const image = c.toImage();
export const parts = { tunnelOpen: tunnelOpen.toImage(), running: running.toImage(), crateOpen: crateOpen.toImage(), plane: plane.toImage() };
export const canvases = { crateOpen };
export const scenery = c;
