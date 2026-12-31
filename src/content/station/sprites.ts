/** Who had supper at Station Zero. All six of them, and the Admiral. */
import type { FrameSet, Image } from '../../format/types.ts';
import { Canvas } from '../canvas.ts';
import { body, rows, sitter, type Materials } from '../figure.ts';
import { AMBER, BLACK, BLUE, MID, NAVY, ORANGE, RED, SILVER, WHITE, YELLOW } from '../palette.ts';

/** Heads, in the letters `finish` understands. Also: h hair, c a hat, r something small and bright, g whatever goes over the eyes or the ears. */
const augerHead = `
...cccccc...
..cccccccc..
.cccccccccc.
.ccccrrcccc.
.ccccrrcccc.
cccccccccccc
.kkkkkkkkkk.
.hssssssssh.
.sshhsshhss.
.ssewssewss.
.ssssssssss.
.sssssnssss.
.shhhhhhhhs.
.hhhmmmmhhh.
.hhsssssshh.
...ssssss...
...yykkyy...`;
const cookieHead = `
..cccccccc..
.cccccccccc.
cccccccccccc
cccccccccccc
.cccccccccc.
..cccccccc..
..rrrrrrrr..
.hssssssssh.
.hskksskksh.
.ssewssewss.
.ssssssssss.
.sssssnnsss.
.sssssnnsss.
.sssmmmmsss.
..ssssssss..
...ssssss...
...wwwwww...`;
const blyHead = `
............
...hhhhhh...
..hhhhhhhh..
.hhhhhhhhhh.
.cccccccccc.
.ccccrrcccc.
.kkkkkkkkkk.
.hssssssssh.
.sskksskkss.
.ssewssewss.
.ssssssssss.
.sssssnssss.
..ssssnsss..
..ssmmmmss..
..ssssssss..
...ssssss...
...wwkkww...`;
const vesperHead = `
....hhhh....
...hhhhhh...
....hhhh....
..hhhhhhhh..
.hhhhhhhhhh.
.hhhhhsssss.
.hhsssssssh.
.hssssssssh.
.skkkkkkkks.
.skewkkewks.
.sskkssskks.
.sssssnssss.
..ssssnsss..
..ssmmmsss..
..ssssssss..
...ssssss...
...wwyyww...`;
const sparksHead = `
...gggggg...
..gghhhhgg..
.gghhhhhhgg.
.ghhhhhhhhg.
.ghhhhhhhhg.
.ghhshhshhg.
.gsssssssg..
rrssssssssrr
rrskksskksrr
rrsewssewsrr
rrssssssssrr
.sssssnssss.
..ssssnsss..
..ssmmmmss..
..sswwwwss..
...ssssss...
...yyyyyy...`;
const gasketHead = `
...cccccc...
..cccccccc..
.cccccccccc.
.cccccccccc.
.gggggggggg.
.gkkggggkkg.
.gggggggggg.
ccssssssssss
ccskksskkscc
ccsewssewscc
ccssssssshcc
ccsssnnssscc
.cshsnnshsc.
.hhsmmmmshh.
.hhhhhhhhhh.
..hhhhhhhh..
...yyyyyy...`;

const paint = (at: (c: string, x: number, y: number) => string): string[] => body().map((r, y) => [...r].map((c, x) => (c === '.' ? c : at(c, x, y))).join(''));
/** A cook's front, with something down it. */
const apron = paint((c, x, y) => (y > 2 && y < 25 && x > 2 && x < 9 ? (y > 13 && y < 15 ? 'k' : 'w') : y < 3 && (x === 3 || x === 8) ? 'w' : c));
/** Everything buttoned. */
const buttons = paint((c, x, y) => (y > 1 && y < 17 && y % 4 === 2 && (x === 5 || x === 6) ? 'r' : y === 14 && x > 1 && x < 10 ? 'k' : y < 2 && (x === 2 || x === 9) ? 'r' : c));
/** A white coat, worn open, over something with a pattern. */
const labCoat = paint((c, x, y) => (y < 24 && c !== 's' && c !== 'b' ? (x > 4 && x < 7 ? (y < 18 ? (y % 3 ? 'y' : 'r') : c) : y === 12 && x > 7 && x < 10 ? 'k' : 'S') : c));
/** Three sweaters, of which you can see one and a half. */
const sweaters = paint((c, x, y) => (y < 18 && c !== 's' ? ([4, 5, 9, 10].includes(y) ? 'y' : [6, 11].includes(y) && x % 2 ? 'r' : y > 15 ? 'g' : 'S') : c));
/** Coveralls, and most of a tractor. */
const coveralls = paint((c, x, y) => (c === 'S' || c === 'D' ? (y > 4 && x > 2 && x < 9 ? 'p' : y < 5 && (x === 3 || x === 8) ? 'p' : c) : c === 's' && x > 9 ? 'k' : c)).map((r, y) => (y === 8 ? `${r.slice(0, 5)}rr${r.slice(7)}` : r));
/** A long coat, buttoned up since he went down there. */
const longCoat = paint((c, x, y) => (y < 27 && c !== 's' ? (x === 5 && y % 5 === 2 ? 'r' : 'S') : c)).map((r, y) => (y > 17 && y < 27 ? '..SSSSSSSS..' : r));

const [light, tan, warm, deep]: Materials[] = [{ s: [10, 28, 28] }, { s: [20, 34, 34] }, { s: [19, 20, 10] }, { s: [19, 2, 20] }];

export const auger = sitter(rows(augerHead), longCoat, { ...light, h: [15, 31, 1], c: [8, 7, 7], r: 1, y: [11, 12, 15], S: [27, 11, 12], p: 27 });
export const cookie = sitter(rows(cookieHead), apron, { ...warm, h: [27, 11, 12], c: [15, 31, 1], r: 15, w: [15, 31, 1], S: [23, 24, 5], p: [16, 17, 6] });
export const bly = sitter(rows(blyHead), buttons, { ...deep, h: [0, 27, 11], c: [16, 17, 6], r: [8, 21, 7], S: [16, 17, 6], w: [15, 31, 1], p: [27, 16, 17] });
export const vesper = sitter(rows(vesperHead), labCoat, { ...tan, h: [12, 15, 31], y: [18, 4, 14], r: [8, 21, 7], S: [15, 31, 1], p: [27, 11, 12] });
export const sparks = sitter(rows(sparksHead), sweaters, { ...warm, h: [29, 9, 8], g: [27, 11, 12], r: [19, 2, 32], y: [8, 21, 7], S: [25, 26, 3], p: [29, 9, 8] });
export const gasket = sitter(rows(gasketHead), coveralls, { ...light, h: [19, 32, 21], c: [29, 9, 8], g: [22, 21, 1], y: [15, 31, 1], r: 7, S: [19, 2, 20], p: [16, 6, 14] });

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

/** Admiral Flippers, retired. He came with the building. */
export const admiral = cutOut(12, 34, (c, talking) => {
  c.rect(3, 31, 3, 3, BLACK).rect(3, 31, 2.5, 2, ORANGE).rect(6.5, 31, 3, 3, BLACK).rect(6.5, 31, 2.5, 2, AMBER);
  c.oval(5.5, 20, 5, 12, BLACK).oval(5.5, 21, 4.5, 11, NAVY).oval(5.5, 22, 3.5, 10, SILVER).oval(5, 21, 3, 9, WHITE).rect(0, 14, 1.5, 11, BLACK).rect(10.5, 14, 1.5, 11, BLACK).rect(1, 15, 0.5, 8, BLUE);
  c.oval(5.5, 7, 3.5, 7, BLACK).oval(5.5, 7, 3, 6, NAVY).oval(4, 9, 1.5, 3, WHITE).oval(7, 9, 1.5, 3, WHITE).rect(3.5, 7, 1, 2, BLACK).rect(7, 7, 1, 2, BLACK).speck(3.5, 7, MID).speck(7, 7, MID);
  if (talking) c.rect(4.5, 9, 2.5, 2, BLACK).rect(4.5, 9, 2, 1, YELLOW).rect(4.5, 12, 2.5, 2, BLACK).rect(4.5, 12, 2, 1, ORANGE);
  else c.rect(4.5, 10, 2.5, 3, BLACK).rect(4.5, 10, 2, 2, ORANGE);
  // The tie. He has always had the tie.
  c.rect(4.5, 15, 2.5, 2, BLACK).rect(4.5, 15, 2, 2, RED).rect(4.5, 17, 2.5, 7, BLACK).rect(5, 17, 1.5, 6, RED).speck(5.5, 19, YELLOW).speck(5.5, 21, YELLOW);
});
