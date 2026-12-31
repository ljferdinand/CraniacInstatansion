/** Who lives in Slack Harbor, what was under it, and whoever has the sea. */
import type { FrameSet, Image } from '../../format/types.ts';
import { Canvas } from '../canvas.ts';
import { body, finish, rows, sitter, type Materials } from '../figure.ts';
import {
  AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DARK, INK, LIGHT, MID, MIDNIGHT, NAVY, ORANGE, PALE, PINE, PINK, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../palette.ts';

/** Heads, in the letters `finish` understands. Also: h hair, c a hat, r something small and bright. */
const captainHead = `
..cccccccc..
.cccccccccc.
.ccccrrcccc.
..kkkkkkkk..
.kkkkkkkkkk.
.hssssssssh.
.hssssssssh.
.sskksskkss.
.ssewssewss.
.ssssssssss.
.sssssnssss.
.hssssnsssh.
.hhsssssshh.
.hhhmmmmhhh.
.hhhhhhhhhh.
..hhhhhhhh..
....hhhh....`;
const pymHead = `
............
....hhhh....
..hhhhhhhh..
.hhhhhhhhhh.
.hhssssssss.
.hsssssssss.
.hsssssssss.
.sskksskkss.
.skwkkkkwks.
.skwekkewks.
.sskkssskks.
.sssssnssss.
..ssssssss..
..sssmmsss..
..ssssssss..
...ssssss...
...wwkkww...`;
const dotHead = `
....cccc....
..cccccccc..
.cccccccccc.
.cccccccccc.
..rrrrrrrr..
.hhssssssh..
.hsssssssh..
hhsskssksshh
hhsewssewshh
.hsssssssh..
.sssssnsss..
..ssssnsss..
..ssssssss..
..smmmmmss..
..ssssssss..
...ssssss...
...wwwwww...`;
const tidewellHead = `
............
............
...hhhhhh...
..hhhhhhhh..
.gggggggggg.
gggggggggggg
.hssssssssh.
.sskksskkss.
.ssewssewss.
.ssssssssss.
.sssssnssss.
.sssssnnsss.
.shhhhhhhhs.
.hhsmmmmshh.
..ssssssss..
...ssssss...
...rrkkrr...`;
const fernHead = `
...hhhhhh...
.hhhhhhhhhh.
hhhhhhhhhhhh
hhhhhhhhhhhh
hhhsssssshhh
hhsssssssshh
hhsssssssshh
hhskksskkshh
hhsewssewshh
hhsssssssshh
hhssssnssshh
hhssssnssshh
.hsssssssshh
.hsssmmssshh
.hhsssssshh.
...ssssss...
...yyyyyy...`;
const eddyHead = `
....cccc....
...cccccc...
...cccccc...
..rrrrrrrr..
cccccccccccc
.hhsssssshh.
.hsssssssshh
.hskksskksh.
.hsewssewsh.
.hsssssssshh
.sssssnssss.
..ssssnsss..
..ssssssss..
..sssmmsss..
..ssssssss..
...ssssss...
..wwwwwwww..`;
const purserHead = `
............
...cccccc...
...cccccc...
...crrrrc...
..hhhhhhhh..
.hhsssssshh.
.hsssssssss.
.sskksskkss.
.ssewssewss.
.ssssssssss.
.sssssnssss.
..ssssnsss..
..ssssssss..
..ssmmmmss..
..ssssssss..
...ssssss...
...wwkkww...`;
const clerkHead = `
............
...hhhhhh...
..hssssssh..
.hhsssssshh.
.gggggggggg.
gggggggggggg
.gggggggggg.
.ssssssssss.
.ssewssewss.
.ssssssssss.
.sssssnssss.
..sssnnsss..
..ssssssss..
..sssmmsss..
..ssssssss..
...ssssss...
...wwrrww...`;

/** Brass buttons all the way down. */
const buttons = (): string[] => body().map((r, y) => (y > 1 && y < 17 && y % 4 === 2 ? `${r.slice(0, 4)}r${r.slice(5, 7)}r${r.slice(8)}` : r));
const tie = (): string[] => body().map((r, y) => (y < 1 ? '..SSwwwwSS..' : y < 11 ? `${r.slice(0, 5)}rr${r.slice(7)}` : r));
const apron = (): string[] => body().map((r, y) => (y > 2 && y < 24 ? `${r.slice(0, 3)}wwwwww${r.slice(9)}` : r));
/** A sweater for somebody much bigger, with a stripe. */
const sweater = (): string[] => body().map((r, y) => (y < 20 && y > 0 ? `${'.SSSSSSSSSS.'.split('').map((c, x) => (y > 12 && y < 17 && (x < 2 || x > 9) && c === 'S' ? 's' : [5, 6, 11, 12].includes(y) && c === 'S' ? 'y' : c)).join('')}` : r));

const [light, tan, warm, deep]: Materials[] = [{ s: [10, 28, 28] }, { s: [20, 34, 34] }, { s: [19, 20, 10] }, { s: [29, 9, 30] }];
/** Behind a window, a desk or a counter, as far down as there is to see. */
const upTo = (n: number, below: string[]) => below.slice(0, n);

export const captain = sitter(rows(captainHead), upTo(14, buttons()), { ...warm, h: [15, 31, 1], c: [31, 1, 1], r: [8, 21, 7], S: [16, 17, 6] });
export const pym = sitter(rows(pymHead), tie(), { ...light, h: [27, 11, 12], w: [15, 31, 1], r: 2, S: [27, 11, 12], p: 27 });
export const dot = sitter(rows(dotHead), upTo(16, apron()), { ...deep, h: [0, 27, 11], c: [15, 31, 1], r: 32, w: [15, 31, 1], S: [19, 20, 10] });
export const tidewell = sitter(rows(tidewellHead), upTo(16, tie()), { ...tan, h: [12, 31, 1], g: [23, 24, 5], w: [15, 31, 1], r: 32, S: [23, 24, 22] });
export const fern = sitter(rows(fernHead), sweater(), { ...tan, h: [19, 32, 21], y: [15, 31, 1], S: [17, 25, 3], p: 29 });
/** From the street under the water, where the lamps still work. A little green around the edges, and a little wet. */
const drowned: Materials = { s: [25, 26, 1] };
const eddy = finish([...rows(eddyHead), ...upTo(12, buttons())], { ...drowned, h: [25, 26, 1], c: [16, 18, 4], r: 21, w: [25, 26, 1], S: [16, 18, 4] });
const eddyTalks = finish([...rows(eddyHead).map((r, y) => (y === 13 || y === 14 ? r.replace(y === 13 ? 'sssmmsss' : 'ssssssss', 'sssmmsss') : r)), ...upTo(12, buttons())], { ...drowned, h: [25, 26, 1], c: [16, 18, 4], r: 21, w: [25, 26, 1], S: [16, 18, 4] });
const purser = finish([...rows(purserHead), ...upTo(12, buttons())], { ...drowned, h: [16, 17, 6], c: [20, 32, 28], r: 21, w: [25, 26, 1], S: [20, 32, 28] });
const purserTalks = finish([...rows(purserHead).map((r, y) => (y === 14 ? '..ssmmmmss..' : r)), ...upTo(12, buttons())], { ...drowned, h: [16, 17, 6], c: [20, 32, 28], r: 21, w: [25, 26, 1], S: [20, 32, 28] });

// ---- Cut out of a picture ----

/** Shows the background through this color, which nothing here is painted in. */
const CLEAR = 13;
const cutOut = (w: number, h: number, draw: (c: Canvas, talking: boolean) => void): { S: FrameSet } => {
  const picture = (talking: boolean): Image => {
    const c = new Canvas(w, h, CLEAR);
    draw(c, talking);
    return c.toImage().map((r) => r.replaceAll('d', '.'));
  };
  const still = picture(false);
  return { S: { stand: still, walk: [still], talk: picture(true) } };
};

/** Gerald. A gull, with a very good opinion of himself. */
export const gull = cutOut(14, 32, (c, talking) => {
  c.rect(5, 27, 1, 5, BLACK).rect(5, 27, 0.5, 5, ORANGE).rect(8, 27, 1, 5, BLACK).rect(8, 27, 0.5, 5, ORANGE).rect(4, 31, 2.5, 1, ORANGE).rect(7, 31, 2.5, 1, ORANGE);
  c.oval(7, 20, 5.5, 8, BLACK).oval(7, 20, 5, 7, WHITE).oval(8.5, 20, 3.5, 5, SILVER).oval(9, 19, 3, 3, LIGHT).rect(11, 22, 2.5, 2, BLACK).rect(10, 24, 3, 1, INK);
  c.oval(5, 9, 3.5, 8, BLACK).oval(5, 9, 3, 7, WHITE).rect(4, 13, 5, 3, WHITE);
  c.rect(2.5, 6, 2, 3, BLACK).rect(3, 7, 1, 2, YELLOW).speck(3, 7, BLACK).rect(5.5, 6, 2, 3, BLACK).rect(6, 7, 1, 2, YELLOW).speck(6, 7, BLACK).rect(2.5, 5, 2, 1, BLACK).rect(5.5, 5, 2, 1, BLACK);
  if (talking) c.rect(0, 9, 4, 3, BLACK).rect(0.5, 9, 3.5, 2, ORANGE).rect(1, 13, 3, 3, BLACK).rect(1.5, 13, 2.5, 2, AMBER);
  else c.rect(0, 10, 4, 4, BLACK).rect(0.5, 11, 3.5, 2, ORANGE).rect(0.5, 12, 1, 1, RED);
});

/** In a suit for forty feet of water. The hose goes up as far as anybody can see, which isn't far. */
export const diver = cutOut(16, 60, (c, talking) => {
  c.rect(2.5, 18, 11, 24, BLACK).ramp(3, 19, 10, 22, [TAN, WOOD]).rect(0.5, 20, 3, 18, BLACK).rect(1, 21, 2, 14, WOOD).rect(12.5, 20, 3, 18, BLACK).rect(13, 21, 2, 14, UMBER).rect(0.5, 35, 3, 5, BLACK).rect(1, 36, 2, 3, BRICK).rect(12.5, 35, 3, 5, BLACK).rect(13, 36, 2, 3, BRICK);
  c.rect(3, 41, 4.5, 14, BLACK).rect(3.5, 41, 3.5, 13, WOOD).rect(8.5, 41, 4.5, 14, BLACK).rect(9, 41, 3.5, 13, UMBER).rect(2, 54, 6, 6, BLACK).rect(2.5, 55, 5, 4, DARK).rect(8, 54, 6, 6, BLACK).rect(8.5, 55, 5, 4, DARK).rect(2.5, 58, 5, 1, MID).rect(8.5, 58, 5, 1, MID);
  c.rect(4, 38, 8, 3, BLACK).rect(4, 39, 8, 1, MID).rect(6, 24, 4, 6, BLACK).rect(6.5, 25, 3, 4, LIGHT);
  c.oval(7.5, 9, 6.5, 9, BLACK).oval(7.5, 9, 6, 8, AMBER).oval(6.5, 7, 4, 5, YELLOW).rect(2, 16, 12, 4, BLACK).rect(2.5, 17, 11, 2, AMBER).speck(4, 17, WHITE).speck(8, 17, WHITE).speck(12, 17, WHITE);
  c.oval(7.5, 9, 4.5, 6, BLACK).oval(7.5, 9, 4, 5, talking ? CYAN : TEAL).oval(7.5, 9, 3, 4, talking ? PALE : NAVY).rect(6, 7, 1, 2, talking ? BLACK : CYAN).rect(9, 7, 1, 2, talking ? BLACK : CYAN);
  if (talking) c.rect(6.5, 11, 3, 2, BLACK);
  c.rect(13.5, 7, 2, 4, BLACK).rect(13.5, 8, 2, 2, SILVER).rect(15, 0, 0.5, 8, BLACK);
});

// ---- Whoever has the sea ----

/** The Water Department: one desk, one lamp, and the sea in the cooler. */
export const clerk = cutOut(20, 64, (c, talking) => {
  const who = finish([...rows(clerkHead).map((r, y) => (talking && y === 14 ? '..sssmmsss..' : r)), ...upTo(15, tie())], { s: [15, 31, 1], h: [12, 15, 31], g: [23, 24, 5], w: [15, 31, 1], r: 18, S: [11, 12, 15] });
  c.stamp(who, 7, 6);
  c.rect(0, 38, 20, 26, BLACK).ramp(0.5, 42, 19, 21, [LIGHT, MID, DARK]).rect(0, 37, 20, 5, BLACK).rect(0.5, 38, 19, 3, SILVER).rect(0.5, 38, 19, 1, WHITE).rect(3, 46, 14, 10, BLACK).rect(3.5, 47, 13, 8, CREAM).text(5, 48, 'H2O', BLUE);
  // The cooler. There are waves in it, and one very small gull.
  c.rect(0, 14, 7, 23, BLACK).ramp(0.5, 15, 6, 21, [CYAN, BLUE, MIDNIGHT]).rect(0.5, 18, 6, 1, WHITE).speck(1, 17, WHITE).speck(3, 17, WHITE).speck(5, 17, WHITE).rect(1, 15, 1, 2, WHITE).speck(4, 16, BLACK).rect(1.5, 11, 4, 3, BLACK).rect(2, 12, 3, 2, TEAL);
  c.rect(15, 32, 4, 5, WHITE).rect(15, 34, 4, 1, LIGHT).rect(15.5, 30, 3, 2, CREAM);
});

/** Miss Inkwell. She only came to tidy. */
export const octopus = cutOut(20, 64, (c, talking) => {
  // Arms first: one folding, one stacking, one pointing.
  for (const [x, bend, len, col] of [[3, -2, 22, PURPLE], [15, 2, 22, PURPLE], [6, -1.4, 26, PURPLE], [12, 1.4, 26, PURPLE], [9.5, 0.7, 24, PURPLE]]) {
    for (let k = 0; k < len; k++) {
      const [at, w] = [x + bend * Math.sin(k / 6), 2.5 - k / 18];
      c.rect(at - w / 2 - 0.5, 34 + k, w + 1, 1, BLACK).rect(at - w / 2, 34 + k, w, 1, col);
      if (k % 4 === 2) c.speck(at, 34 + k, PINK);
    }
  }
  c.oval(9.5, 18, 8.5, 18, BLACK).oval(9.5, 18, 8, 17, PURPLE).oval(7.5, 13, 4, 9, 14).rect(2, 26, 15.5, 10, BLACK).rect(2.5, 26, 14.5, 9, PURPLE);
  for (const [x, y] of [[13, 10], [15, 17], [12, 5], [5, 5]]) c.oval(x, y, 1, 2, MIDNIGHT + 1);
  // Glasses, on a chain.
  for (const x of [6, 13]) c.oval(x, 23, 2.5, 5, BLACK).oval(x, 23, 2, 4, WHITE).rect(x, 23, 1, 2, BLACK);
  c.rect(8.5, 23, 2, 1, BLACK).rect(1.5, 23, 2, 1, AMBER).rect(16, 23, 2, 1, AMBER).rect(8, talking ? 30 : 31, 4, talking ? 4 : 1, BLACK).rect(8.5, 32, 3, talking ? 1 : 0, RED);
  // A laundry basket, with the sea folded in it.
  c.rect(1, 50, 18, 14, BLACK).ramp(1.5, 51, 17, 12, [TAN, WOOD]);
  for (let y = 53; y < 63; y += 3) c.rect(1.5, y, 17, 1, UMBER);
  for (let x = 3; x < 18; x += 3) c.rect(x, 51, 0.5, 12, UMBER);
  c.rect(2, 44, 16, 7, BLACK).rect(2.5, 45, 15, 2, CYAN).rect(2.5, 47, 15, 2, BLUE).rect(2.5, 49, 15, 1, TEAL).rect(3, 45, 3, 1, WHITE).rect(11, 47, 4, 1, PALE);
});

/** Mr. Pinch. A hermit crab, in a shell with more room than anybody needs. */
export const crab = cutOut(20, 56, (c, talking) => {
  c.oval(11, 26, 8.5, 22, BLACK).oval(11, 26, 8, 21, TAN).oval(9.5, 20, 5.5, 14, CREAM).oval(12, 25, 5, 13, BLACK).oval(12, 25, 4.5, 12, PINK).oval(12.5, 26, 3, 8, BLACK).oval(12.5, 26, 2.5, 7, CREAM).oval(13, 26, 1, 3, BRICK);
  for (const [x, y] of [[4, 34], [6, 40], [16, 40], [18, 32], [10, 7], [15, 10]]) c.rect(x, y, 1.5, 2, BRICK);
  // The sea, leaking a little.
  c.rect(3, 45, 17, 8, BLACK).ramp(3.5, 46, 16, 6, [CYAN, BLUE]).rect(5, 46, 3, 1, WHITE).rect(12, 47, 4, 1, WHITE).rect(18.5, 50, 1.5, 6, CYAN);
  // Everything of his that will come out.
  c.oval(8, 45, 6, 7, BLACK).oval(8, 45, 5.5, 6, RED).oval(7, 43, 3, 3, ORANGE).rect(5, 32, 1, 8, BLACK).rect(9.5, 32, 1, 8, BLACK).rect(5, 33, 0.5, 7, RED).rect(9.5, 33, 0.5, 7, RED).oval(5, 31, 1.5, 3, BLACK).oval(5, 31, 1, 2, WHITE).oval(10, 31, 1.5, 3, BLACK).oval(10, 31, 1, 2, WHITE).speck(5, 31, BLACK).speck(10, 31, BLACK);
  c.rect(6, 46, 4, talking ? 3 : 1, BLACK);
  c.oval(1.5, talking ? 38 : 42, 1.5, 5, BLACK).oval(1.5, talking ? 38 : 42, 1, 4, RED).rect(1.5, talking ? 34 : 38, 0.5, 3, BLACK).oval(15, 48, 2, 5, BLACK).oval(15, 48, 1.5, 4, RED).rect(15, 44, 0.5, 3, BLACK);
  for (const x of [3, 6, 10, 13]) c.rect(x, 51, 1, 5, BLACK).rect(x, 51, 0.5, 4, RED);
});

// ---- What was under it ----

/** The top of a clock tower. The rest of the town is under the mud, with its lamps on. */
export const mayor = cutOut(20, 64, (c, talking) => {
  for (let k = 0; k < 18; k++) c.rect(9.5 - k * 0.5, k, k + 1, 1, k % 5 === 4 ? BLACK : TEAL).speck(9.5 - k * 0.5, k, BLACK).speck(10 + k * 0.5, k, BLACK);
  c.rect(1, 18, 18, 46, BLACK).ramp(1.5, 19, 17, 44, [LIGHT, MID, PINE]);
  for (let y = 24, r = 0; y < 63; y += 6, r++) { c.rect(1.5, y, 17, 1, DARK); for (let x = 3 + (r % 2) * 3; x < 18; x += 6) c.rect(x, y, 0.5, 6, DARK); }
  c.rect(3, 23, 14, 32, BLACK).ramp(3.5, 24, 13, 30, [YELLOW, AMBER, CREAM]);
  c.stamp((talking ? eddyTalks : eddy).slice(0, 29), 4, 26).rect(2, 54, 16, 4, BLACK).rect(2.5, 55, 15, 2, SILVER);
  for (const [x, y] of [[3, 60], [14, 61], [16, 21]]) c.oval(x, y, 1, 2, TAN);
});

/** The bow of the ferry before this one, and whoever has been standing at the front of the line. */
export const ship = cutOut(20, 64, (c, talking) => {
  c.rect(17, 0, 1, 40, BLACK).rect(17, 1, 0.5, 38, SILVER).rect(12, 3, 5, 6, BLACK).rect(12.5, 4, 4.5, 4, BLUE).rect(14, 5, 1, 2, WHITE);
  c.stamp((talking ? purserTalks : purser).slice(0, 29), 3, 9);
  c.rect(0, 32, 20, 2, BLACK).rect(0, 32, 20, 1, AMBER);
  for (let x = 1; x < 20; x += 4) c.rect(x, 34, 1, 6, BLACK).rect(x, 34, 0.5, 6, SILVER);
  for (let y = 38; y < 64; y++) c.rect((y - 38) * 0.16, y, 20 - (y - 38) * 0.16, 1, y === 38 ? BLACK : y < 45 ? WHITE : y < 47 ? RED : PINE).speck((y - 38) * 0.16, y, BLACK);
  c.text(2, 39, 'HOPE', BLACK).grain(2, 46, 18, 18, 4).grain(2, 46, 18, 18, 7, 1);
  for (const [x, y] of [[6, 52], [14, 50], [10, 58], [17, 57]]) c.oval(x, y, 1, 2, SILVER).speck(x + 0.5, y, BLACK);
});

/** Speckled, as tall as a kid, and warm. Something in it has one eye on everybody. */
export const egg = cutOut(20, 60, (c, talking) => {
  for (let i = 0; i < 12; i++) c.oval(1 + i * 1.6, 56 - (i % 3), 2, 3, BLACK).oval(1 + i * 1.6, 56 - (i % 3), 1.5, 2, i % 2 ? PINE : TEAL);
  c.oval(9.5, 29, 9, 28, BLACK).oval(9.5, 29, 8.5, 27, PALE).oval(8, 22, 5.5, 18, CREAM).oval(6.5, 15, 2.5, 7, WHITE);
  for (const [x, y, r] of [[4, 36, 2], [14, 14, 1.5], [15, 40, 2], [8, 46, 1.5], [12, 6, 1], [3, 22, 1], [16, 28, 1]]) c.oval(x, y, r, Math.round(r * 2), TEAL).oval(x, y, r / 2, Math.round(r), BLUE);
  // The crack, and who's in it.
  c.rect(5, 25, 10, talking ? 11 : 7, BLACK);
  for (let i = 0; i < 5; i++) c.rect(5 + i * 2, 23 + (i % 2) * 2, 1, 3, BLACK).rect(6 + i * 2, (talking ? 34 : 30) + ((i + 1) % 2) * 2, 1, 3, BLACK);
  c.oval(9.5, talking ? 30 : 28, 3, talking ? 4 : 3, AMBER).oval(9.5, talking ? 30 : 28, 1, talking ? 4 : 3, BLACK).rect(8, talking ? 28 : 27, 1, 1, WHITE);
  c.line(15, 27, 18, 20, BLACK).line(5, 30, 2, 27, BLACK);
});

/** Other passengers of the Hope, whole, in what they had on. They have the same faces as people upstairs, which runs in families. */
export const passengers: Image[] = ([
  [dotHead, 18, [16, 17, 6]], [tidewellHead, 24, [27, 11, 12]], [fernHead, 29, [23, 24, 5]], [captainHead, 17, [19, 2, 20]], [pymHead, 11, [17, 25, 3]],
] as const).map(([head, c, coat]) => finish([...rows(head), ...body()], { ...drowned, h: [25, 26, 1], c, g: c, r: 21, w: [25, 26, 1], y: [25, 26, 1], S: [...coat], p: c }));
