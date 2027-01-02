/** The lobby of Tender Machines, a public benefit corporation: 480 by 136. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, GREEN, INK, LIGHT, MAROON, MID, MOSS, NAVY, ORANGE, PALE, PINE, PINK, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';
import { city, globe, inside, niche, soft } from './place.ts';

const c = inside(240);
// Letters that are trying very hard to look handwritten.
c.text(28.5, 9, 'TENDER MACHINES', TAN).text(28, 8, 'TENDER MACHINES', BRICK);
globe(c, 96, 22);
globe(c, 194, 42);
// The front door: all glass, and the street in it.
{
  const out = city(new Canvas(18, 66, BLACK), 60, 3);
  c.rect(0, 32, 20, 72, BLACK).stamp(out.rect(0, 58, 18, 8, DARK).toImage(), 1, 35).rect(9.5, 34, 1, 70, BLACK).rect(0, 32, 20, 3, SILVER).rect(19, 32, 1, 72, SILVER).rect(7, 66, 1.5, 12, AMBER).rect(11.5, 66, 1.5, 12, AMBER);
  c.rect(2, 46, 7, 11, YELLOW).rect(3, 48, 5, 1, DARK).rect(3, 50, 4, 1, DARK).rect(3, 52, 5, 1, DARK);
}
/** The front door, wide open, with nobody in it. */
const doorway = c.cut(0, 32, 20, 72);
doorway.stamp(city(new Canvas(17, 66, BLACK), 60, 3).rect(0, 58, 17, 8, DARK).toImage(), 1.5, 3);
doorway.rect(1, 3, 1, 69, SILVER).rect(2, 3, 0.5, 69, BLACK).rect(18, 3, 1, 69, SILVER).rect(17.5, 3, 0.5, 69, BLACK).rect(1, 69, 18, 3, LIGHT);
// The tablet, on a stalk.
soft(c, 28, 78, 4, 26, [SILVER, MID]);
soft(c, 24, 57, 12, 23, [DARK, INK]).ramp(25.5, 60, 9, 16, [WHITE, PALE]).text(26, 62, 'HI', TEAL).rect(26, 69, 8, 1, LIGHT).rect(26, 71, 7, 1, LIGHT).rect(26, 73, 6, 2, CYAN);
// The fig tree. It's doing its best.
c.rect(49, 58, 1.5, 36, BLACK).rect(49.5, 58, 0.5, 36, WOOD);
for (let i = 0; i < 26; i++) {
  const [x, y] = [50 + 8 * Math.sin(i * 2.4) * Math.sqrt(i / 26), Math.round(46 + 20 * Math.cos(i * 2.4) * Math.sqrt(i / 26))];
  c.oval(x, y, 2, 3, BLACK).oval(x, y, 1.5, 2, i % 3 ? PINE : MOSS).speck(x - 0.5, y - 1, GREEN);
}
soft(c, 44, 86, 12, 18, [WHITE, SILVER]);
c.rect(46, 91, 8, 7, BLACK).rect(46.5, 92, 7, 5, TEAL).rect(48, 93, 0.5, 1, WHITE).rect(51, 93, 0.5, 1, WHITE).rect(48.5, 95, 2.5, 1, WHITE);
// Six hundred faces, all smiling the same amount.
soft(c, 64, 17, 28, 39, [WHITE, CREAM]);
for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
  const n = x * 3 + y * 5;
  c.rect(66 + x * 3, 20 + y * 7, 2.5, 6, BLACK).rect(66.5 + x * 3, 21 + y * 7, 1.5, 4, [28, 20, 10, 29, 34][n % 5]).rect(66.5 + x * 3, 21 + y * 7, 1.5, 1, [INK, WOOD, AMBER, MID, BLACK][(n * 3) % 5]).speck(67 + x * 3, 24 + y * 7, MAROON);
}
// Lost and found: cardboard, with something hanging out.
c.rect(66, 84, 18, 20, BLACK).ramp(66.5, 85, 17, 18, [TAN, WOOD]).rect(65, 80, 9, 5, BLACK).rect(65.5, 81, 8, 3, TAN).rect(76, 80, 9, 5, BLACK).rect(76.5, 81, 8, 3, TAN).rect(68, 90, 14, 8, CREAM).text(69, 91, 'LOST', RED).rect(79, 79, 3, 9, BLACK).rect(79.5, 80, 2, 7, PINK);
// Where the relic stands. The wall behind it goes up like a chapel's.
niche(c, 93, 26, 34, 55, [CYAN, PALE, WHITE]);
c.pool(110, 60, 18, 40, 1);
const relic = (mode: 0 | 1 | 2) => {
  const r = c.cut(96, 48, 28, 56);
  // A plinth, and on it a glass case, and in it 1987.
  soft(r, 1, 34, 26, 22, [WHITE, CREAM, SILVER]).rect(5, 40, 18, 9, BLACK).rect(5.5, 41, 17, 7, AMBER).text(6, 42, '1987', BLACK, 1, 1);
  r.rect(5, 8, 17, 18, BLACK).rect(5.5, 9, 16, 16, TAN).bevel(5.5, 9, 16, 16).rect(7, 11, 11, 12, BLACK).ramp(7.5, 12, 10, 10, mode ? [BLUE, NAVY] : [INK, BLACK]).rect(19, 13, 1, 2, BLACK).rect(19, 17, 1, 2, mode ? RED : DARK);
  if (mode === 1) r.rect(9, 15, 1.5, 2, WHITE).pool(12.5, 17, 9, 12, 1);
  if (mode === 2) r.rect(9, 14, 5, 1, CYAN).rect(9, 17, 7, 1, WHITE).rect(9, 19, 6, 1, WHITE).pool(12.5, 17, 12, 16, 1);
  r.rect(4, 26, 20, 8, BLACK).ramp(4.5, 27, 19, 6, [CREAM, TAN]);
  for (let y = 28; y < 32; y += 2) for (let x = 6; x < 22; x += 1.5) r.rect(x, y, 1, 1, BRICK);
  // The glass, which is only its edges and where it shines.
  r.rect(1, 1, 26, 1, WHITE).rect(1, 1, 0.5, 33, WHITE).rect(26.5, 1, 0.5, 33, SILVER).line(3, 14, 8, 3, WHITE, 0.5).line(20, 31, 25, 20, WHITE, 0.5).rect(25, 16, 1.5, 4, BLACK).rect(25.5, 17, 0.5, 2, AMBER);
  return r;
};
c.stamp(relic(0).toImage(), 96, 48);
const caseOpen = c.cut(124, 48, 8, 56);
caseOpen.line(0, 2, 6, 7, WHITE, 0.5).line(0, 33, 6, 39, WHITE, 0.5).rect(6, 7, 0.5, 33, WHITE).rect(5, 20, 1, 4, BLACK).rect(5, 21, 0.5, 2, AMBER).line(2, 20, 4, 8, PALE, 0.5);
// Sticky notes, all in one handwriting, some very old.
for (const [x, y, col] of [[101, 34, YELLOW], [105, 32, PINK], [109, 35, TAN], [113, 33, YELLOW], [117, 35, CREAM], [103, 40, TAN], [107, 40, YELLOW], [111, 41, WOOD], [115, 40, PINK]]) c.rect(x, y, 3, 5, BLACK).rect(x, y, 2.5, 4, col).rect(x + 0.5, y + 1, 1.5, 1, DARK).rect(x + 0.5, y + 3, 1, 1, DARK);
// The guest book, on a stand of its own, with a real pen.
c.rect(139, 80, 2.5, 22, BLACK).rect(139.5, 80, 1, 22, WOOD).rect(135, 101, 10, 3, BLACK).rect(135.5, 101, 9, 2, WOOD);
c.rect(132, 72, 16, 10, BLACK).ramp(132.5, 73, 15, 8, [WOOD, UMBER]).rect(133, 67, 7, 11, BLACK).rect(140, 67, 7, 11, BLACK).rect(133.5, 68, 6, 9, WHITE).rect(140.5, 68, 6, 9, CREAM);
for (let y = 69; y < 76; y += 2) c.rect(134, y, 5, 1, LIGHT).rect(141, y, y < 72 ? 5 : 3, 1, LIGHT);
c.line(145, 74, 148, 66, BLACK, 1).line(145.5, 73, 148, 67, RED, 0.5);
// The bell that they rang.
c.rect(153, 92, 14, 12, BLACK).ramp(153.5, 93, 13, 10, [WOOD, UMBER]).rect(153, 42, 2, 51, BLACK).rect(153.5, 42, 1, 51, WOOD).rect(165, 42, 2, 51, BLACK).rect(165.5, 42, 1, 51, WOOD).rect(152, 40, 16, 4, BLACK).rect(152.5, 41, 15, 2, WOOD);
for (let k = 0; k < 24; k++) { const w = 2 + (k < 6 ? k * 0.5 : k < 18 ? 3 + (k - 6) * 0.12 : 4.5 + (k - 18) * 0.35); c.rect(160 - w, 46 + k, w * 2, 1, BLACK).rect(160.5 - w, 46 + k, w * 2 - 1, 1, k === 18 ? WOOD : AMBER).rect(161 - w, 46 + k, 1.5, 1, YELLOW).rect(158.5 + w, 46 + k, 0.5, 1, WOOD); }
c.oval(159.5, 72, 1.5, 3, BLACK).rect(159.5, 74, 1, 14, BLACK).rect(159.5, 75, 0.5, 13, RED).speck(157.5, 50, WHITE).speck(157.5, 51, WHITE);
// How long it is until midnight.
soft(c, 148, 8, 36, 23, [INK, BLACK]).text(150, 11, 'DELIVERY', MID).text(152, 18, '00', RED, 1.5, 2).rect(166, 21, 1, 2, RED).rect(166, 26, 1, 2, RED).text(169, 18, '41', RED, 1.5, 2);
// Four bins, and nine pages on how to use them.
for (const [i, col] of [BLUE, GREEN, MID, PINK].entries()) {
  const x = 172 + i * 6;
  soft(c, x, 78, 6, 26, [WHITE, SILVER]).rect(x + 0.5, 78, 5, 4, BLACK).rect(x + 1, 79, 4, 2, col).oval(x + 2.5, 88, 1, 2, col);
}
c.rect(176, 62, 14, 14, BLACK).rect(176.5, 63, 13, 12, WHITE);
for (let y = 65; y < 74; y += 2) c.rect(177.5, y, 10 - (y % 3) * 2, 1, y % 4 === 1 ? RED : DARK);
// The gate.
const gate = (isOpen: boolean) => {
  const g = c.cut(200, 24, 28, 80);
  g.rect(3, 2, 22, 78, BLACK).ramp(3.5, 3, 21, 76, [CREAM, TAN, WOOD]).rect(6, 26, 7, 14, BRICK).rect(6.5, 27, 6, 12, WHITE).rect(15, 30, 6, 32, UMBER).rect(16, 32, 4, 12, AMBER).rect(3.5, 62, 21, 17, LIGHT);
  for (const x of [0, 23]) soft(g, x, 34, 5, 46, [WHITE, SILVER, LIGHT]).rect(x + 1, 38, 3, 6, BLACK).rect(x + 1.5, 39, 2, 4, isOpen ? GREEN : RED);
  if (!isOpen) g.mesh(5, 40, 9, 38, PALE).mesh(14.5, 40, 8.5, 38, CYAN).rect(5, 40, 18, 1, WHITE).rect(13.5, 40, 1, 38, WHITE).line(7, 58, 11, 44, WHITE, 0.5).line(16, 62, 20, 48, WHITE, 0.5);
  g.rect(2, 0, 24, 11, BLACK).rect(2.5, 1, 23, 9, isOpen ? PINE : NAVY).text(isOpen ? 6 : 4, 3, isOpen ? 'HELLO' : 'BADGE', WHITE);
  return g;
};
c.stamp(gate(false).toImage(), 200, 24);
c.oval(110, 114, 20, 6, MAROON).oval(110, 114, 19, 5, BRICK).oval(110, 114, 15, 3, ORANGE);
// Two small feet, in paint, on the floor. Stand here.
c.rect(108, 113, 1.5, 3, CREAM).rect(111, 113, 1.5, 3, CREAM);
export const image = c.toImage();
export const parts = { gateOpen: gate(true).toImage(), relicOn: relic(1).toImage(), relicHello: relic(2).toImage(), caseOpen: caseOpen.toImage(), doorway: doorway.toImage() };
/** Once somebody has said hello: the case open, the gate open, and two marks on the floor that nobody is standing on. */
export const after = c.cut(0, 0, 240, 136).stamp(parts.relicHello, 96, 48).stamp(parts.caseOpen, 124, 48).stamp(parts.gateOpen, 200, 24).toImage();
