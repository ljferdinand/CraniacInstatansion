/** Places that only exist once a night has gone wrong. Each is 320 by 136. */
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, CYAN, DARK, DUSK, GREEN, INK, LIGHT, MID, MIDNIGHT, MOSS, NAVY, ORANGE, PALE, PINK, PURPLE, RED, SILVER, TAN, UMBER, WHITE, WOOD, YELLOW,
} from '../../palette.ts';
import { city, plant, soft } from './place.ts';

/** Nothing at all. */
export const dark = new Canvas(160, 136, BLACK).toImage();

// ---- Everything is taken care of ----

/** One color for all of it. */
const GOLD = [WHITE, CREAM, YELLOW];
const kitchen = new Canvas(160, 136, CREAM);
kitchen.ramp(0, 0, 160, 104, [CREAM, WHITE, CREAM]).ramp(0, 104, 160, 32, [YELLOW, CREAM]);
for (let y = 104; y < 136; y += 8) for (let x = ((y / 8) % 2) * 8; x < 160; x += 16) kitchen.rect(x, y, 8, 8, WHITE);
soft(kitchen, 52, 8, 56, 52, [WHITE, CREAM, YELLOW], AMBER).rect(79.5, 9, 1, 50, AMBER).rect(53, 33, 54, 1, AMBER);
kitchen.rect(46, 5, 68, 6, PINK).rect(46, 10, 9, 44, PINK).rect(105, 10, 9, 44, PINK);
for (let x = 47; x < 114; x += 2) kitchen.speck(x, 9, WHITE);
for (const x of [6, 124]) for (const [y, h] of [[12, 34], [70, 34]]) for (const at of [x, x + 16]) soft(kitchen, at, y, 15, h, [WHITE, CREAM], AMBER).rect(at + 12, y + 15, 1, 5, AMBER);
kitchen.rect(4, 64, 34, 6, AMBER).rect(4, 65, 34, 4, WHITE).rect(122, 64, 34, 6, AMBER).rect(122, 65, 34, 4, WHITE);
// Pancakes. More than anybody could want, and exactly as many as you do.
kitchen.rect(30, 84, 100, 5, AMBER).rect(30.5, 85, 99, 3, WHITE).rect(36, 89, 3, 28, AMBER).rect(121, 89, 3, 28, AMBER);
for (const x of [48, 80, 112]) { kitchen.oval(x, 83, 9, 2, SILVER); for (let k = 0; k < 6; k++) kitchen.oval(x, 80 - k * 3, 7, 2, k % 2 ? AMBER : ORANGE).oval(x, 79 - k * 3, 6.5, 1, CREAM); kitchen.rect(x - 1, 60, 3, 3, YELLOW).rect(x + 3, 64, 1, 11, WOOD); }
export const breakfast = kitchen.toImage();
/** The same kitchen, as far as there are places to put it, each `s` as big as the last. */
const window = (c: Canvas, x: number, y: number, w: number, h: number) => {
  c.rect(x, y, w, h, AMBER).ramp(x + 0.5, y + 1, w - 1, h - 2, GOLD);
  const [cx, base] = [x + w / 2, y + Math.round(h * 0.8)];
  if (h > 9) c.rect(x + w * 0.2, base, w * 0.6, Math.max(1, Math.round(h / 14)), WOOD);
  if (h > 13) c.oval(cx, base - Math.round(h * 0.3), w * 0.07, Math.round(h * 0.09), BROWN).rect(cx - w * 0.1, base - Math.round(h * 0.2), w * 0.22, Math.round(h * 0.2), BROWN).oval(cx + w * 0.25, base - Math.round(h * 0.08), w * 0.06, Math.round(h * 0.06), ORANGE);
};
const acrossTheStreet = (rowsOf: number, columns: number) => {
  const c = new Canvas(160, 136, YELLOW);
  c.ramp(0, 0, 160, 136, [CREAM, YELLOW, AMBER]);
  const [w, h] = [160 / columns, Math.round(136 / rowsOf)];
  for (let r = 0; r < rowsOf; r++) for (let i = 0; i < columns; i++) window(c, i * w + w * 0.1, r * h + Math.round(h * 0.1), w * 0.8, Math.round(h * 0.8));
  return c;
};
/** From a long way up. No coastlines, no gaps, and nothing that goes out. */
const planet = new Canvas(160, 136, BLACK);
for (let i = 0; i < 50; i++) planet.speck((i * 61) % 160, (i * 43) % 136, i % 4 ? MID : LIGHT);
for (let y = -62; y <= 62; y++) for (let x = -31; x <= 31; x += 0.5) {
  const [u, v] = [x / 31, y / 62];
  const d = u * u + v * v;
  if (d > 1) continue;
  const z = Math.sqrt(1 - d);
  const [lon, lat] = [Math.atan2(u, z) * 14, Math.asin(v) * 22];
  const lamp = Math.abs(lon - Math.round(lon)) < 0.28 && Math.abs(lat - Math.round(lat)) < 0.3;
  planet.speck(80 + x, 68 + y, d > 0.95 ? AMBER : lamp ? (z > 0.45 ? WHITE : CREAM) : z > 0.3 ? AMBER : WOOD);
}
planet.pool(80, 68, 40, 80, 1);
export const outOfTheWindow = [acrossTheStreet(2, 3), acrossTheStreet(7, 12), planet].map((c) => c.toImage());

// ---- In the cab ----

/** What's outside: the town, then a parking structure, then nothing but desert, then nothing. */
const road = (kind: number) => {
  const c = new Canvas(160, 136, BLACK);
  if (kind < 2) city(c, 78, kind + 6);
  else c.ramp(0, 0, 160, 60, [BLACK, NAVY, kind === 2 ? DUSK : BLACK]).ramp(0, 60, 160, 20, kind === 2 ? [BROWN, UMBER] : [BLACK, BLACK]);
  if (kind === 1) { c.rect(52, 18, 58, 60, BLACK); for (let y = 21; y < 78; y += 11) { c.rect(53, y, 56, 5, LIGHT).rect(53, y + 5, 56, 5, INK); for (let x = 56; x < 106; x += 9) c.rect(x, y + 7, 6, 3, x % 2 ? MID : DARK); } c.rect(76, 26, 11, 20, BLUE).text(79, 31, 'P', WHITE, 1.5, 2); }
  if (kind === 2) for (const [x, h] of [[30, 16], [66, 9], [104, 20], [140, 11]]) c.rect(x, 62 - h, 2, h + 4, BLACK).rect(x - 3, 58 - h + 6, 1.5, 6, BLACK).rect(x - 3, 62 - h + 6, 4, 2, BLACK).rect(x + 4, 56 - h + 8, 1.5, 6, BLACK).rect(x + 1, 60 - h + 8, 4, 2, BLACK);
  if (kind >= 2) for (let i = 0; i < 60; i++) c.speck((i * 47) % 160, (i * 29) % 52, i % 5 ? MID : WHITE);
  // The inside of it: white, quiet, and there are no handles.
  const inner = new Canvas(160, 136, 13);
  inner.rect(0, 0, 160, 10, SILVER).rect(0, 10, 160, 2, BLACK).rect(0, 0, 10, 80, SILVER).rect(150, 0, 10, 80, SILVER).rect(10, 10, 1, 70, BLACK).rect(149, 10, 1, 70, BLACK).rect(78, 10, 4, 70, BLACK).rect(78.5, 10, 3, 70, LIGHT);
  inner.rect(0, 78, 160, 58, BLACK).ramp(0, 80, 160, 24, [WHITE, SILVER, LIGHT]).ramp(0, 104, 160, 32, [MID, DARK]);
  for (const x of [16, 66, 116]) soft(inner, x, 82, 28, 26, [CREAM, TAN]).rect(x + 13.5, 84, 0.5, 20, WOOD);
  soft(inner, 66, 1, 28, 16, [INK, BLACK]).text(69, 6, '11 MIN', CYAN);
  return c.stamp(inner.toImage().map((r) => r.replaceAll('d', '.')), 0, 0).toImage();
};
export const inCab = road(0);
export const goingBy = [road(1), road(2), road(3)];

// ---- Looked up ----

const results = (paint: (c: Canvas) => void) => {
  const c = new Canvas(160, 136, NAVY);
  c.ramp(0, 0, 160, 136, [NAVY, MIDNIGHT, BLACK]).rect(8, 6, 144, 98, BLACK).rect(9, 7, 142, 96, WHITE).rect(9, 7, 142, 11, SILVER);
  for (const [x, col] of [[12, RED], [16, AMBER], [20, GREEN]]) c.oval(x, 12, 1, 2, col);
  c.rect(28, 9, 108, 7, WHITE).pool(80, 116, 80, 20, 1);
  paint(c);
  return c.toImage();
};
const face = (c: Canvas, x: number, y: number, hair: number, age = 0) => {
  c.rect(x, y, 14, 24, BLACK).rect(x + 0.5, y + 1, 13, 22, LIGHT).rect(x + 2, y + 18, 10, 5, DARK).oval(x + 6.5, y + 11, 3, 6, SILVER).rect(x + 3.5, y + 4, 7, 4, hair).rect(x + 5, y + 10, 1, 1, BLACK).rect(x + 8, y + 10, 1, 1, BLACK).rect(x + 5.5, y + 14, 3, 1, DARK);
  for (let k = 0; k < age; k++) c.rect(x + 4 + k * 0.5, y + 8 + k * 2, 0.5, 1, MID).rect(x + 9.5 - k * 0.5, y + 8 + k * 2, 0.5, 1, MID);
};
export { firstLook as results };
const firstLook = results((c) => { c.text(31, 10, 'DID YOU MEAN', DARK).text(16, 26, 'THE COMPUTER BARN', BLUE).text(16, 33, 'DISAPPEARANCES?', BLUE); for (let y = 44; y < 98; y += 5) c.rect(16, y, 60 + ((y * 7) % 50), 2, SILVER); });
export const found = [
  // The parking lot, with tape around it. A face, on a carton of milk.
  results((c) => {
    c.text(31, 10, '1987', DARK).rect(14, 24, 66, 60, BLACK).ramp(15, 25, 64, 40, [NAVY, DUSK]).rect(15, 64, 64, 19, DARK).rect(24, 38, 44, 27, BRICK).rect(26, 42, 40, 7, CREAM).text(30, 43, 'COMPUTERS', NAVY).rect(42, 52, 8, 13, BLACK);
    for (const [y, a] of [[60, 1], [72, -1]]) for (let x = 15; x < 79; x += 1) c.rect(x, y + Math.round((x - 47) * 0.05 * a), 1, 3, (x >> 1) % 2 ? YELLOW : BLACK);
    c.rect(98, 34, 34, 62, BLACK).rect(98.5, 35, 33, 60, WHITE).rect(98.5, 35, 33, 10, SILVER).text(108, 48, 'MILK', RED).rect(98.5, 86, 33, 9, BLUE);
    face(c, 100, 56, INK); face(c, 116, 56, MID);
  }),
  // Somebody by a door. The same somebody, by the same door.
  results((c) => {
    c.text(31, 10, 'STILL WAITING', DARK);
    for (const [i, year] of ['1997', '2007', '2017'].entries()) { const x = 16 + i * 45; c.rect(x, 26, 38, 62, BLACK).ramp(x + 0.5, 27, 37, 60, [TAN, WOOD]).rect(x + 20, 34, 14, 53, BLACK).rect(x + 21, 35, 12, 52, UMBER).rect(x + 18, 60, 3, 3, SILVER); face(c, x + 4, 44, [INK, MID, SILVER][i], i * 2); c.text(x + 11, 91, year, BLACK); }
  }),
  // Tonight. It's this room.
  results((c) => {
    c.text(31, 10, 'TONIGHT', RED).rect(20, 24, 120, 74, BLACK).ramp(21, 25, 118, 72, [NAVY, BLACK]).rect(44, 30, 72, 44, WHITE).rect(50, 34, 60, 36, BLACK).rect(68, 38, 24, 28, WHITE).rect(72, 42, 16, 20, BLACK);
    for (const x of [56, 80, 104]) c.oval(x, 72, 4, 8, INK).rect(x - 5, 79, 11, 18, DARK).rect(x - 5, 79, 0.5, 18, MID);
  }),
  results((c) => { c.text(31, 10, 'FOUND', GREEN).text(44, 46, 'CASE CLOSED', DARK, 1.5, 2); }),
];

// ---- I agree ----

const small = new Canvas(160, 136, WHITE);
small.ramp(0, 0, 160, 136, [WHITE, CREAM]);
for (let y = 6, n = 0; y < 130; y += 5, n++) for (let x = 8; x < 150;) { const w = 2 + ((x * 7 + y * 3) % 8); if (x + w < 152 && (n % 9 !== 8 || x < 60)) small.rect(x, y, w, 2, n % 9 === 0 ? MID : SILVER); x += w + 1.5; }
small.text(112, 126, '806', MID).rect(4, 0, 0.5, 136, PINK);
export const terms = small.toImage();

// ---- The correction ----

const lot = city(new Canvas(160, 136, BLACK), 88, 7);
lot.ramp(0, 88, 160, 48, [DARK, INK, DARK]).grain(0, 88, 160, 48, 5).grain(0, 88, 160, 48, 11, 1).rect(0, 88, 160, 1, BLACK);
for (let x = 10; x < 160; x += 22) lot.line(x + 6, 92, x, 108, YELLOW, 0.5);
// What was left: the outline of a building, a paper cup, and a letter R.
lot.rect(20, 98, 116, 1, SILVER).rect(20, 90, 1, 9, SILVER).rect(135, 90, 1, 9, SILVER).rect(66, 92, 3, 5, WHITE).rect(66, 92, 3, 1, GREEN).text(88, 92, 'R', BRICK, 1, 1);
export const theLot = lot.toImage();
const sold = lot.cut(108, 72, 24, 40);
sold.rect(3, 22, 1.5, 18, BLACK).rect(19, 22, 1.5, 18, BLACK).rect(0, 2, 24, 21, BLACK).rect(0.5, 3, 23, 19, WHITE).text(4.5, 5, 'SOLD', RED).text(6.5, 14, '1.00', DARK);
export const soldSign = sold.toImage();

// ---- Inside the glass ----

const outThere = (paint: (c: Canvas) => void) => {
  const c = new Canvas(160, 136, PALE);
  c.ramp(0, 0, 160, 104, [CREAM, WHITE, PALE]).rect(30, 20, 30, 60, TAN).rect(33, 24, 24, 56, SILVER).rect(104, 30, 34, 24, INK).text(108, 38, '00 12', RED);
  plant(c, 88, 100, 1.6);
  paint(c);
  // The glass between, and the wool rug that somebody chose to go with them.
  c.rect(0, 0, 160, 3, WHITE).rect(0, 0, 3, 136, SILVER).rect(157, 0, 3, 136, SILVER).line(16, 70, 46, 6, WHITE, 1.5).line(24, 74, 54, 10, WHITE, 0.5).line(112, 96, 146, 26, WHITE, 1.5);
  c.rect(0, 100, 160, 36, BLACK).ramp(0, 101, 160, 35, [CREAM, TAN]).rect(0, 100, 160, 1, WHITE).oval(80, 122, 60, 10, BRICK).oval(80, 122, 57, 8, ORANGE);
  return c.rect(118, 90, 30, 13, BLACK).rect(118.5, 91, 29, 11, WHITE).text(121.5, 94, '.2 GIF', LIGHT).toImage();
};
/** A face, as close to the glass as a face can get, at some age. */
const visitor = (c: Canvas, x: number, y: number, hair: number, skin: number, dress: number, lines = 0) => {
  c.oval(x, y + 50, 13, 22, BLACK).oval(x, y + 50, 12.5, 21, dress).rect(x - 13, y + 50, 27, 60, dress).oval(x, y, 9.5, 22, BLACK).oval(x, y, 9, 21, skin).oval(x, y - 14, 9, 9, hair).rect(x - 9, y - 12, 2, 16, hair).rect(x + 8, y - 12, 2, 16, hair);
  for (const e of [-4, 4]) c.oval(x + e, y - 1, 1.5, 3, WHITE).rect(x + e, y - 1, 1, 2, BLACK).rect(x + e - 1.5, y - 6, 4, 1, hair);
  c.oval(x, y + 6, 2, 3, BRICK).oval(x, y + 6, 1.5, 2, PINK).rect(x - 2, y + 13, 5, 1, BLACK);
  for (let k = 0; k < lines; k++) c.rect(x - 8, y + 2 + k * 3, 2, 1, BRICK).rect(x + 6.5, y + 2 + k * 3, 2, 1, BRICK).rect(x - 3 + k, y - 9 + k, 5, 1, BRICK);
};
export const inGlass = outThere(() => {});
export const visitors = [
  outThere((c) => { visitor(c, 62, 46, WOOD, 28, RED); visitor(c, 108, 54, INK, 9, BLUE); }),
  outThere((c) => { visitor(c, 62, 46, WHITE, 28, PURPLE, 4); visitor(c, 108, 54, SILVER, 9, MOSS, 4); }),
];

// ---- Eleven fifty-nine ----

const party = new Canvas(160, 136, PURPLE);
party.ramp(0, 0, 160, 104, [DUSK, PURPLE, PINK]).ramp(0, 104, 160, 32, [WOOD, TAN]).rect(0, 103, 160, 1, BLACK);
for (let x = 0; x < 160; x += 4) party.rect(x, 0, 2, 4 + Math.round(5 * Math.sin((x / 160) * Math.PI * 4) ** 2), x % 8 ? YELLOW : CYAN);
// The clock, and it isn't.
party.oval(80, 34, 12, 24, BLACK).oval(80, 34, 11.5, 23, CREAM).oval(80, 34, 1, 2, BLACK).rect(80, 14, 0.5, 20, BLACK).line(80, 34, 78.8, 13, BLACK, 0.5);
for (let i = 0; i < 12; i++) party.rect(80 + Math.cos((i / 12) * Math.PI * 2) * 10, Math.round(34 + Math.sin((i / 12) * Math.PI * 2) * 20), 1, 1, i === 9 ? RED : DARK);
for (const [x, y, col] of [[14, 30, RED], [24, 22, CYAN], [32, 34, YELLOW], [128, 26, GREEN], [138, 34, ORANGE], [148, 24, CYAN]]) party.rect(x + 0.5, y + 9, 0.5, 58, BLACK).oval(x, y, 4, 10, BLACK).oval(x, y, 3.5, 9, col).oval(x - 1, y - 3, 1, 2, WHITE);
// A cake as tall as a kid.
party.rect(92, 98, 30, 6, BLACK).rect(92.5, 99, 29, 4, SILVER);
for (const [i, w] of [26, 20, 14].entries()) soft(party, 107 - w / 2, 84 - i * 15, w, 16, [WHITE, PINK]).rect(107.5 - w / 2, 87 - i * 15, w - 1, 2, CYAN);
for (const x of [102, 107, 112]) party.rect(x, 46, 1, 9, WHITE).oval(x, 43, 0.5, 2, YELLOW);
// Confetti, which has stopped.
for (let i = 0; i < 120; i++) party.rect(((i * 37) % 318) / 2, 8 + ((i * 53) % 84), 1, 1, [WHITE, YELLOW, CYAN, PINK, GREEN][i % 5]);
const done = party.toImage();
export { done as party };
