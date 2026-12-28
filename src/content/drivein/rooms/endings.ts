/** Places that only exist once a night has gone wrong. Each is 320 by 136. */
import { draw } from '../../../cast/cast.ts';
import { hair } from '../../../cast/hair.ts';
import { heads } from '../../../cast/heads.ts';
import { outfits } from '../../../cast/outfits.ts';
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, CYAN, DARK, DUSK, INK, LIGHT, MAROON, MID, MIDNIGHT, NAVY, PALE, PINE, RED, SILVER, TAN, TEAL,
  UMBER, WHITE, WOOD, YELLOW, sky,
} from '../../palette.ts';
import { canvases } from './lot.ts';

/** Nothing at all. */
export const dark = new Canvas(160, 136, BLACK).toImage();
export const white = new Canvas(160, 136, WHITE).toImage();

// ---- Eyes ----

const pair = (c: Canvas, x: number, y: number, big: boolean) => {
  for (const at of [x, x + (big ? 6 : 4)]) {
    if (big) c.oval(at, y, 2, 4, YELLOW).oval(at, y, 1, 3, CREAM).rect(at, y - 2, 1, 5, BLACK);
    else c.rect(at, y, 2, 3, YELLOW).speck(at + 0.5, y + 1, BLACK);
  }
};
const crowd = (count: number, from = 0) => {
  const c = new Canvas(160, 136, BLACK);
  pair(c, 76, 66, true);
  for (let i = from; i < count; i++) pair(c, 6 + ((i * 67) % 140), 8 + ((i * 41) % 116), i % 4 === 0);
  return c.toImage();
};
export const eyes = [crowd(0), crowd(7), crowd(22), crowd(64)];

// ---- The back seat, seen in the mirror ----

const car = new Canvas(160, 136, BLACK);
sky(car, 80);
car.rect(0, 62, 160, 20, BLACK).ramp(0, 80, 160, 56, [INK, DARK, INK]);
for (let k = 0; k < 40; k++) car.rect(80 - k / 1.6, 64 + k / 2, k / 0.8, 1, INK);
car.rect(79.5, 66, 1, 3, AMBER).rect(79, 72, 2, 4, AMBER).rect(78.5, 79, 3, 6, AMBER);
// Dashboard and wheel.
car.rect(0, 88, 160, 48, BLACK).ramp(0, 90, 160, 46, [MAROON, BLACK]).rect(0, 90, 160, 1, BRICK);
car.oval(44, 126, 22, 34, BLACK).oval(44, 126, 20, 31, MID).oval(44, 126, 18, 28, BLACK).rect(26, 118, 36, 5, MID).oval(44, 121, 4, 6, SILVER);
for (const x of [84, 98]) car.oval(x, 104, 4, 8, SILVER).oval(x, 104, 3, 6, INK).line(x, 104, x + 2, 100, RED);
car.rect(0, 0, 160, 8, BLACK).rect(0, 0, 6, 90, BLACK).rect(154, 0, 6, 90, BLACK);
// The mirror, and who is in it.
car.rect(79, 6, 2, 10, BLACK).rect(32, 14, 96, 38, BLACK).frame(33, 15, 94, 36, LIGHT).ramp(34, 16, 92, 34, [NAVY, DUSK, MAROON, MAROON]);
const mirror = car.cut(32, 8, 96, 48);
/** Only shapes: any three kids could be sitting there. */
const head = (c: Canvas, x: number, tilt: number) =>
  c.rect(x - 7, 30, 15, 13, BLACK).rect(x - 7, 30, 15, 0.5, DUSK).oval(x + tilt, 23, 5, 10, DUSK).oval(x + tilt + 0.5, 24, 5, 10, BLACK).rect(x + tilt - 2, 23, 1.5, 2, PALE).rect(x + tilt + 2, 23, 1.5, 2, PALE);
head(mirror, 18, 1);
head(mirror, 39, 0);
head(mirror, 60, -1);
/** And then again. */
const fourth = mirror.cut(0, 0, 96, 48);
fourth.rect(72, 28, 16, 15, BLACK).oval(80, 22, 5, 11, LIGHT).oval(80, 22, 4, 10, SILVER);
for (let y = 14; y < 32; y += 3) fourth.line(76, y, 84, y + 1, MID);
fourth.rect(78, 20, 1, 3, BLACK).rect(82, 20, 1, 3, BLACK);
export const backSeat = car.toImage();
export const mirrors = [mirror.toImage(), fourth.toImage()];

// ---- A bedroom shelf, weeks later ----

const bed = new Canvas(160, 136, NAVY);
bed.ramp(0, 0, 160, 96, [NAVY, MIDNIGHT, MIDNIGHT, NAVY]).ramp(0, 96, 160, 40, [UMBER, BLACK]).rect(0, 95, 160, 1, BLACK);
for (let x = 4; x < 160; x += 12) bed.shade(x, 0, 4, 95, -1);
bed.rect(12, 14, 34, 50, BLACK).ramp(14, 16, 30, 46, [BLUE, DUSK]).rect(28, 16, 1.5, 46, BLACK).rect(14, 38, 30, 1.5, BLACK).oval(37, 25, 3, 6, CREAM);
for (let k = 0; k < 24; k++) bed.shade(20 + k, 96 + k, 30, 1, 1);
bed.rect(66, 58, 82, 4, BLACK).rect(66, 58, 82, 2, WOOD).rect(72, 62, 2, 8, BLACK).rect(140, 62, 2, 8, BLACK);
for (const [x, h, c] of [[70, 24, MAROON], [75, 20, TEAL], [79, 26, PINE], [84, 22, BRICK], [134, 25, DUSK], [139, 20, UMBER]] as const) bed.rect(x, 58 - h, 4, h, BLACK).rect(x + 0.5, 59 - h, 3, h - 1, c);
bed.rect(100, 32, 18, 26, BLACK).rect(101, 33, 16, 24, CYAN).bevel(101, 33, 16, 24);
for (let y = 37; y < 54; y += 3) bed.rect(103, y, 12, 1, BLACK);
bed.line(109, 58, 106, 82, BLACK).rect(104, 82, 4, 5, BLACK);
bed.rect(0, 104, 60, 32, BLACK).ramp(1, 106, 58, 30, [DUSK, BLUE]).rect(1, 100, 18, 10, PALE).rect(1, 109, 18, 1, MID);
export const bedroom = bed.toImage();
const glow = bed.cut(96, 24, 28, 40);
glow.rect(16, 28, 2, 3, RED).pool(13, 20, 14, 20, 1);
export const speakerOn = glow.toImage();

// ---- The highway ----

const road = sky(new Canvas(160, 136, BLACK), 70);
for (let x = 0; x < 160; x++) road.rect(x, 62 - Math.round(3 * Math.sin(x / 9) + 2 * Math.sin(x / 3.1)), 1, 14, BLACK);
road.ramp(0, 70, 160, 66, [PINE, BLACK]).grain(0, 72, 160, 64, 5);
for (let k = 0; k < 66; k++) road.rect(80 - k * 0.9, 70 + k, k * 1.8 + 1, 1, INK);
for (const [y, h, w] of [[74, 3, 0.5], [81, 5, 1], [92, 8, 1.5], [108, 14, 2]]) road.rect(80 - w / 2, y, w, h, AMBER);
export const highway = road.toImage();
const lights = (r: number, gap: number, y: number) => {
  const c = road.cut(40, 40, 80, 96);
  c.pool(40, y + r, gap * 2 + r * 2, r * 3, 1);
  if (r > 6) c.rect(40 - gap - r, y - r * 1.6, (gap + r) * 2, r * 3.4, BLACK).rect(40 - gap, y - r * 3, gap * 2, r * 1.5, BLACK);
  for (const x of [40 - gap, 40 + gap]) c.oval(x, y, r / 2 + 1, r + 2, YELLOW).oval(x, y, r / 2, r, CREAM).oval(x, y, r / 4, r / 2, WHITE);
  return c.toImage();
};
export const headlights = [lights(1, 2, 32), lights(4, 8, 40), lights(12, 24, 56)];

// ---- Reel seven: the lot, coming apart in the light ----

const shot = canvases.lot.cut(296, 0, 160, 136);
shot.rect(39, 7, 82, 74, WHITE);
export const glare = [0.12, 0.35, 0.6, 0.85].map((amount) => shot.cut(0, 0, 160, 136).bleach(amount).toImage());

/** A stranger's kitchen, two towns over. */
const sink = new Canvas(160, 136, INK);
sink.ramp(0, 0, 160, 128, [UMBER, BROWN, UMBER]).ramp(0, 126, 160, 10, [BLACK, INK]);
for (let y = 8; y < 126; y += 10) sink.rect(0, y, 160, 1, BLACK);
for (let x = 0; x < 160; x += 10) sink.rect(x, 0, 1, 126, BLACK);
sink.rect(48, 32, 64, 52, BLACK).rect(50, 34, 60, 48, WOOD).ramp(52, 36, 56, 44, [NAVY, MIDNIGHT, BLUE, DUSK]);
for (let x = 52; x < 108; x++) sink.rect(x, 74 - Math.round(2 * Math.sin(x / 5)), 1, 6 + Math.round(2 * Math.sin(x / 5)), BLACK);
sink.rect(79, 36, 2, 44, WOOD).rect(52, 57, 56, 2, WOOD);
for (const [x, y] of [[58, 42], [70, 48], [90, 40], [101, 50], [96, 46]]) sink.speck(x, y, WHITE);
// A cupboard on each side, and a frill over the window that somebody was proud of.
for (const x of [4, 118]) {
  sink.rect(x, 6, 38, 46, BLACK).ramp(x + 1, 7, 36, 44, [TAN, WOOD]).shade(x, 52, 38, 5, -1);
  for (const at of [x + 3, x + 20]) sink.frame(at, 10, 15, 38, UMBER);
  sink.rect(x + 16, 30, 1, 5, BLACK).rect(x + 21, 30, 1, 5, BLACK);
}
sink.rect(46, 26, 68, 14, BLACK).ramp(47, 27, 66, 12, [RED, MAROON]);
for (let x = 47; x < 113; x += 4) sink.rect(x, 28, 1, 11, BRICK).rect(x + 1, 38, 2, 1, CREAM);
// The counter, at the height of somebody's elbows.
sink.rect(0, 102, 160, 3, SILVER).rect(0, 105, 160, 1, BLACK).ramp(0, 106, 160, 20, [CREAM, TAN, WOOD]).rect(0, 125, 160, 1, BLACK);
for (let x = 10; x < 160; x += 38) sink.frame(x, 108, 32, 16, WOOD).rect(x + 28, 114, 2, 3, BLACK);
sink.rect(66, 97, 28, 7, SILVER).rect(68, 98, 24, 5, MID).rect(86, 88, 1, 10, LIGHT).rect(82, 88, 5, 1, LIGHT);
for (const x of [116, 121, 126]) sink.oval(x, 95, 1, 6, WHITE).oval(x, 95, 0, 4, PALE);
// Somebody washing up, from behind.
const washer = draw({ head: heads.find((h) => h.id === 'sleepy')!, hair: hair.find((h) => h.id === 'bowl')!, outfit: outfits.find((o) => o.id === 'plaid')!, skin: 'tan' }, 'back');
export const kitchen = sink.cut(0, 0, 160, 136).pool(78, 130, 12, 5, -1).stamp(washer, 72, 79).toImage();
const lit = sink.cut(0, 0, 160, 136);
for (const [x, w] of [[52, 27], [81, 27]]) lit.rect(x, 40, w, 17, WHITE).rect(x, 59, w, 21, WHITE);
lit.pool(80, 60, 90, 90, 1).pool(80, 60, 60, 60, 1).pool(78, 132, 16, 6, -2).stamp(washer, 72, 79, -2);
export const kitchenLit = [lit.toImage(), lit.cut(0, 0, 160, 136).bleach(0.45).toImage(), lit.cut(0, 0, 160, 136).bleach(0.8).toImage()];

// ---- In the booth ----

/** A white reel on the projector, and the gauge beside it. */
export function sevenOn(booth: Canvas): Canvas {
  const c = booth.cut(84, 8, 16, 40);
  return c.oval(9, 19, 6, 13, BLACK).oval(9, 19, 5, 11, WHITE).oval(9, 19, 3, 7, SILVER).oval(9, 19, 2, 4, BLACK).rect(8, 10, 2, 5, BLACK).rect(8, 24, 2, 5, BLACK).rect(5, 18, 2, 3, BLACK).rect(12, 18, 2, 3, BLACK);
}
export function gauge(booth: Canvas, level: number): Canvas {
  const c = booth.cut(104, 56, 8, 16);
  c.oval(3.5, 7, 3, 7, BLACK).oval(3.5, 7, 2.5, 6, level > 2 ? CREAM : WHITE).rect(5, 4, 1, 3, RED);
  const [dx, dy] = [[-2, 2], [-1, -3], [1, -4], [2, 0]][level];
  return c.line(3.5, 8, 3.5 + dx, 8 + dy, BLACK, 0.5);
}
