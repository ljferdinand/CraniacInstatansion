/** Places that only exist once a night has gone wrong. Each is 320 by 136. */
import { colorOf } from '../../../format/screen.ts';
import { Canvas } from '../../canvas.ts';
import {
  AMBER, BLACK, BLUE, BRICK, BROWN, CREAM, DARK, DUSK, GREEN, INK, LIGHT, MAROON, MID, MIDNIGHT, NAVY, PALE, PINE, PURPLE, RED, SILVER, TAN, TEAL, UMBER, WHITE, WOOD, YELLOW, sky,
} from '../../palette.ts';
import { noHills } from './yard.ts';

/** Nothing at all. */
export const dark = new Canvas(160, 136, BLACK).toImage();
export const white = new Canvas(160, 136, WHITE).toImage();

// ---- The furnace: the hill, from as far off as anybody can run ----

/** Where the house stands, and where the road the kids are on begins. */
const [HILL, TOP, ROAD] = [106, 77, 112];
const hillAt = (x: number) => 92 - Math.round((92 - TOP) * Math.exp(-(((x - HILL) / 17) ** 2)) + 1.5 * Math.sin(x / 5));
/** Everything between the sky and the road. `heat` is how much light comes off the hill, and `out` how much of the town has gone dark. */
const valley = (c: Canvas, heat: number, out: number): Canvas => {
  for (let x = 0; x < 160; x += 0.5) {
    const y = hillAt(x);
    const near = Math.abs(x - HILL) / 80;
    c.rect(x, y, 0.5, ROAD - y, BLACK).rect(x, y, 0.5, 1, heat > near ? [DUSK, BRICK, AMBER][Math.min(2, Math.floor((heat - near) * 3))] : NAVY);
  }
  // The town: a few streets, nearest last.
  for (let row = 0; row < 5; row++) {
    if (row < out) continue;
    for (let i = 0; i < 26; i++) {
      const x = ((i * 53 + row * 31) % 300) / 2 + 4;
      const y = 95 + row * 3;
      if (y > hillAt(x) + 3) c.rect(x, y, row > 2 ? 1 : 0.5, row > 2 ? 2 : 1, [AMBER, YELLOW, CREAM][(i + row) % 3]);
    }
  }
  return c;
};
/** The end of the road: gravel, a rail, and a sign for the tourists. */
const lookout = (c: Canvas, heat: number): Canvas => {
  c.ramp(0, ROAD, 160, 136 - ROAD, heat > 0.6 ? [WOOD, UMBER, BLACK] : [DARK, INK, BLACK]).grain(0, ROAD, 160, 24, 5).grain(0, ROAD, 160, 24, 11, 1).rect(0, ROAD, 160, 1, BLACK);
  for (let x = 2; x < 160; x += 22) c.rect(x, 100, 3, 17, BLACK).rect(x + 0.5, 101, 2, 15, WOOD).rect(x + 0.5, 101, 2, 1, heat ? AMBER : TAN);
  c.rect(0, 103, 160, 5, BLACK).rect(0, 104, 160, 3, heat ? LIGHT : MID).rect(0, 104, 160, 1, heat ? CREAM : LIGHT);
  c.rect(10, 82, 2, 38, BLACK).rect(10.5, 82, 1, 37, WOOD).rect(1, 64, 32, 20, BLACK).rect(2, 65, 30, 18, PINE).frame(2, 65, 30, 18, CREAM);
  return c.text(5, 67, 'SCENIC', CREAM).text(5, 75, 'VIEW', CREAM);
};
const night = () => sky(new Canvas(160, 136, BLACK), 96);
/** The house, small enough to cover with a thumb. */
const house = (c: Canvas, wall: number, window: number) => {
  c.rect(HILL - 7, TOP - 12, 14, 15, wall).rect(HILL + 6, TOP - 19, 4, 22, wall).rect(HILL - 10, TOP - 7, 4, 10, wall).rect(HILL - 5, TOP - 21, 1.5, 7, wall);
  for (let k = 0; k < 7; k++) c.rect(HILL - k - 0.5, TOP - 19 + k, k * 2 + 1, 1, wall);
  for (let k = 0; k < 8; k++) c.rect(HILL + 8 - k * 0.3, TOP - 27 + k, k * 0.6 + 0.5, 1, wall);
  for (const [x, y] of [[-5, -10], [-1, -10], [3, -10], [-5, -4], [3, -4], [7.5, -15], [7.5, -7], [-8.5, -4]]) c.rect(HILL + x, TOP + y, 1.5, 3, window);
  return c.rect(HILL - 1, TOP - 4, 2, 6, window);
};
/** Firelight on the sky, as far out as `reach`, and `strength` from 0 to 1. */
const glow = (c: Canvas, y: number, reach: number, strength: number) =>
  c.blend([null, MAROON, BRICK, AMBER, CREAM], (px, py) => (py < 98 ? strength * (1 - Math.hypot(px - HILL, (py - y) / 1.7) / reach) : null));
/** A roll of smoke: where it is, and how far it reaches across and down. */
type Puff = [x: number, y: number, rx: number, ry: number];
/** Rolls of smoke in front of each other, last one nearest. The fire is inside, so they are brightest underneath and dark along their edges. */
const billow = (c: Canvas, puffs: Puff[], colors: number[], heat: number) =>
  c.blend(colors, (px, py) => {
    for (let k = puffs.length - 1; k >= 0; k--) {
      const [x, y, rx, ry] = puffs[k];
      const [u, v] = [(px + 0.25 - x) / rx, (py - y) / ry];
      const d = u * u + v * v;
      if (d <= 1) return heat + 0.34 * v - 0.42 * d * d - 0.16 * Math.abs(px - HILL) / 40 + 0.07 * (k % 3);
    }
    return null;
  });
/** A cloud on a stalk: `y` is the middle of the cap, and `w` and `h` how far it reaches. */
const mushroom = (c: Canvas, y: number, w: number, h: number, colors: number[], heat: number) => {
  const foot = TOP + 5;
  // Smoke going up the stalk, wider at both ends.
  const stalk = (py: number) => {
    const at = (py - y) / (foot - y);
    return w * (0.15 + 0.16 * (1 - at) ** 3 + 0.16 * at ** 4);
  };
  c.blend(colors, (px, py) => {
    if (py < y || py > foot) return null;
    const u = (px + 0.25 - HILL) / (stalk(py) + 0.7 * Math.sin(py / 2.2));
    return Math.abs(u) > 1 ? null : heat + 0.3 - 0.6 * u * u + 0.1 * Math.sin(px * 1.9 + py / 3);
  });
  // Dust rolling out along the ground, a ring round the stalk, and the cap from back to front.
  const ground = [-0.62, 0.62, -0.42, 0.42, -0.2, 0.2, 0].map((dx): Puff => [HILL + dx * w, foot + 1 - Math.abs(dx) * 2, w * 0.17, h * 0.24]);
  const ring = [-0.4, 0.4, -0.22, 0.22, 0].map((dx): Puff => [HILL + dx * w, y + h * 0.72, w * 0.16, h * 0.2]);
  const cap = [[-0.62, 6], [-0.28, 8], [0.08, 9], [0.42, 9], [0.76, 6]].flatMap(([dy, n], row) =>
    Array.from({ length: n }, (_, i): Puff => {
      const across = ((i + 0.5) / n) * 2 - 1;
      const reach = Math.sqrt(1 - Math.min(0.95, dy * dy)) * (dy > 0.5 ? 0.95 : 0.86);
      return [HILL + across * reach * w, y + (dy + 0.1 * Math.sin(i * 2.3 + row) + 0.12 * across * across) * h * 0.8, w * (0.2 + 0.03 * Math.sin(i * 4.1 + row)), h * (0.33 + 0.05 * Math.sin(i * 3.1 + row * 2))];
    }).sort((p, q) => Math.abs(q[0] - HILL) - Math.abs(p[0] - HILL)));
  return billow(billow(billow(c, ground, colors, heat), ring, colors, heat + 0.12), cap, colors, heat);
};
export const overlook = lookout(house(valley(night(), 0, 0), BLACK, YELLOW), 0).toImage();
const FIRE = [MAROON, BRICK, AMBER, CREAM, WHITE];
const EMBERS = [BLACK, INK, MAROON, BRICK, AMBER];
/** The windows, the walls, and then not a house any more. No flash: it only grows. */
export const cloud = [
  lookout(house(valley(glow(night(), TOP - 8, 46, 0.7), 0.3, 0), CREAM, WHITE), 0),
  lookout(valley(billow(glow(night(), TOP - 4, 90, 0.95), [[HILL, TOP, 15, 27], [HILL - 7, TOP + 4, 10, 15], [HILL + 7, TOP + 4, 10, 15], [HILL, TOP + 6, 11, 18]], FIRE, 0.75), 0.7, 0), 0.7),
  lookout(mushroom(valley(glow(night(), 58, 105, 0.85), 1, 0), 46, 21, 16, FIRE, 0.62), 1),
  lookout(mushroom(valley(glow(night(), 44, 125, 0.8), 1, 1), 33, 37, 24, FIRE, 0.5), 1),
  lookout(mushroom(valley(glow(night(), 40, 100, 0.7), 0.6, 3), 30, 45, 27, [INK, ...FIRE.slice(0, 4)], 0.45), 0.5),
  lookout(mushroom(valley(glow(night(), 50, 70, 0.5), 0.25, 5), 28, 49, 28, EMBERS, 0.42), 0),
].map((c) => c.toImage());

// ---- The family portrait ----

const gallery = new Canvas(160, 136, MAROON);
gallery.ramp(0, 0, 160, 136, [MAROON, BRICK, MAROON, BLACK]);
for (let x = 0; x < 160; x += 8) gallery.shade(x, 0, 3, 136, -1);
gallery.rect(18, 6, 124, 112, BLACK).ramp(19, 7, 122, 110, [CREAM, AMBER, WOOD]).bevel(19, 7, 122, 110).rect(25, 15, 110, 94, BLACK).ramp(26, 16, 108, 92, [UMBER, BROWN, UMBER]).grain(26, 16, 108, 92, 7);
gallery.rect(64, 120, 32, 11, BLACK).rect(65, 121, 30, 9, AMBER).text(68, 123, 'FAMILY', BLACK);
/** Somebody at the table, as a painter in a hurry would have it. */
const sitting = (c: Canvas, x: number, y: number, hair: number, skin: number, clothes: number) =>
  c.rect(x - 7, y + 13, 15, 30, BLACK).rect(x - 6, y + 14, 13, 29, clothes).shade(x + 3, y + 14, 4, 29, -1).oval(x, y + 4, 5, 10, BLACK).oval(x, y + 4, 4, 9, skin).rect(x - 4, y - 5, 9, 6, hair).rect(x - 2, y + 4, 1, 2, BLACK).rect(x + 2, y + 4, 1, 2, BLACK).rect(x - 1.5, y + 9, 4, 1, MAROON);
const table = (c: Canvas) => {
  c.rect(26, 86, 108, 22, BLACK).rect(26, 87, 108, 5, WHITE).ramp(26, 92, 108, 16, [SILVER, LIGHT]);
  for (let x = 34; x < 130; x += 16) c.oval(x, 88, 5, 1, PALE);
  return c;
};
sitting(gallery, 48, 34, LIGHT, TAN, PURPLE);
sitting(gallery, 80, 28, SILVER, TAN, GREEN);
sitting(gallery, 112, 34, MAROON, BRICK, YELLOW);
const empty = table(gallery.cut(0, 0, 160, 136));
export const family = empty.toImage();
/** The same family, and it has grown. The new ones are still only blocked in, so they could be any kids at all. */
const grown = gallery.cut(0, 0, 160, 136);
for (const [x, y] of [[33, 50], [64, 50], [96, 50]]) sitting(grown, x, y, INK, INK, INK).rect(x - 2, y + 4, 1.5, 2, PALE).rect(x + 2, y + 4, 1.5, 2, PALE);
export const grownFamily = table(grown).toImage();

// ---- From inside the machine ----

const shelf = new Canvas(160, 136, INK);
shelf.ramp(0, 0, 160, 136, [DARK, INK, BLACK]);
shelf.rect(0, 12, 160, 90, BLACK).ramp(2, 14, 156, 86, [NAVY, INK]);
for (let k = 0; k < 40; k++) shelf.shade(20 + k, 14 + k * 2, 14, 2, 1);
for (const [x, code] of [[28, 'A1'], [80, 'A2'], [132, 'A3']] as const) {
  shelf.rect(x - 22, 98, 44, 5, BLACK).rect(x - 22, 99, 44, 2, LIGHT).rect(x - 9, 108, 19, 14, BLACK).rect(x - 8, 109, 17, 12, CREAM).text(x - 3, 112, code, RED);
  for (let k = 0; k < 5; k++) shelf.oval(x, 72, 17 - k, 26 - k * 2, k % 2 ? BLACK : [LIGHT, MID, DARK][k >> 1]);
  // Whoever is in there, from behind the glass.
  shelf.oval(x, 58, 4, 9, BLACK).rect(x - 6, 67, 13, 30, BLACK).rect(x - 2, 57, 1, 2, WHITE).rect(x + 2, 57, 1, 2, WHITE);
}
export const inside = shelf.toImage();
const hand = shelf.cut(96, 0, 64, 136);
hand.rect(34, 0, 30, 60, BLACK).ramp(35, 0, 29, 58, [TEAL, BLUE]).oval(46, 66, 13, 20, BLACK).oval(46, 66, 12, 18, TAN);
for (const x of [35, 41, 47, 53]) hand.rect(x, 74, 5, 22, BLACK).rect(x + 0.5, 74, 4, 20, TAN);
export const reaching = hand.toImage();

// ---- The board ----

const board = new Canvas(160, 136, BLACK);
for (let r = 0; r < 6; r++) {
  const y = 34 + r * r * 2.6 + r * 6;
  const next = 34 + (r + 1) ** 2 * 2.6 + (r + 1) * 6;
  for (let j = Math.round(y); j < Math.round(next); j++) {
    const w = 9 + (j - 34) * 0.17;
    for (let i = -10; i < 10; i++) board.rect(80 + i * w, j, w, 1, (i + r) & 1 ? CREAM : MAROON);
  }
}
board.shade(0, 34, 160, 14, -1);
const piece = (x: number, y: number, s: number, color: number) => {
  const [neck, foot, head] = [14, 3, 17].map((n) => Math.round(n * s));
  board.rect(x - 5 * s, y - foot, 10 * s, foot, BLACK).rect(x - 3 * s, y - neck, 6 * s, neck, BLACK).oval(x, y - head, 3 * s, Math.round(6 * s), BLACK)
    .rect(x - 2.5 * s, y - neck, 5 * s, neck - foot + 1, color).rect(x - 4.5 * s, y - foot + 1, 9 * s, foot - 2, color).oval(x, y - head, 2.5 * s, Math.round(5 * s), color).shade(x + s, y - neck, 1.5 * s, neck - foot, -1);
};
for (const x of [26, 53, 80, 107, 134]) piece(x, 52, 1.5, INK);
for (const x of [48, 80, 112]) piece(x, 118, 2, SILVER);
export const chessboard = board.toImage();

// ---- Down the well, looking up ----

const well = new Canvas(160, 136, BLACK);
for (let r = 96; r > 26; r -= 7) well.oval(80, 56, r / 2 + 3, r, r % 2 ? INK : BLACK);
well.oval(80, 56, 15, 26, DARK).oval(80, 56, 13, 23, MIDNIGHT).speck(76, 48, WHITE).speck(86, 60, WHITE).speck(80, 70, PALE);
export const wellUp = well.toImage();
const looking = well.cut(60, 24, 40, 64);
looking.oval(23, 42, 4, 9, BLACK).rect(17, 50, 13, 8, BLACK);
export const lookingDown = looking.toImage();

// ---- A line-up ----

const lineup = new Canvas(160, 136, SILVER);
lineup.ramp(0, 0, 160, 108, [SILVER, LIGHT]).ramp(0, 108, 160, 28, [MID, DARK]).rect(0, 107, 160, 1, BLACK);
for (let y = 10, n = 7; y < 104; y += 16, n--) lineup.rect(0, y, 160, 1, MID).text(2, y + 2, `${n}0`, DARK);
const suspect = (x: number, w: number, h: number, wall: number, roof: number, n: string) => {
  lineup.rect(x, 116 - h, w, h, BLACK).rect(x + 1, 117 - h, w - 2, h - 2, wall).bevel(x + 1, 117 - h, w - 2, h - 2);
  for (let k = 0; k < 18; k++) lineup.rect(x + w / 2 - (k * (w / 2 + 2)) / 18, 98 - h + k, (k * (w + 4)) / 18, 1, k % 4 === 3 ? BLACK : roof);
  lineup.rect(x + 4, 122 - h, 6, 10, BLACK).rect(x + 5, 123 - h, 4, 8, YELLOW).rect(x + w - 10, 122 - h, 6, 10, BLACK).rect(x + w - 9, 123 - h, 4, 8, YELLOW).rect(x + 6.5, 126 - h, 1, 3, BLACK).rect(x + w - 7.5, 126 - h, 1, 3, BLACK);
  lineup.rect(x + w / 2 - 3, 116 - 22, 6, 20, BLACK).rect(x + w / 2 - 9, 118, 18, 11, BLACK).rect(x + w / 2 - 8, 119, 16, 9, WHITE).text(x + w / 2 - 1.5, 121, n, BLACK);
};
suspect(20, 30, 42, CREAM, BRICK, '1');
suspect(62, 36, 66, PURPLE, MAROON, '2');
suspect(112, 30, 38, GREEN, UMBER, '3');
export const lineUp = lineup.toImage();

// ---- The yard, without its hills ----

const skyOnly = sky(new Canvas(160, 136, BLACK), 100);
export const flat = noHills.toImage();
/** Something behind the house stands up, and goes on standing up. It has rings, like a tree, and nothing else to compare it to. */
export const rising = [46, 14].map((top) => {
  const c = noHills.cut(0, 0, 160, 136);
  for (let x = 40; x < 160; x += 0.5) {
    const y = Math.round(top + ((x - 108) / 9) ** 2 * 0.9);
    if (y > 100) continue;
    c.rect(x, y, 0.5, 100 - y, BLACK).rect(x, y, 0.5, 1, DUSK);
    for (let r = y + 11; r < 98; r += 13) c.rect(x, r, 0.5, 1, INK);
  }
  // The sandbox, the well and the washing are still in front of it.
  for (const [x, y, w, h] of [[31, 88, 27, 20], [60, 36, 44, 72], [108, 40, 50, 66]]) {
    const near = noHills.cut(x, y, w, h).toImage();
    const plain = skyOnly.cut(x, y, w, h).toImage();
    near.forEach((row, j) => [...row].forEach((p, i) => { if (y + j < 100 && p !== plain[j][i]) c.rect(x + i / 2, y + j, 0.5, 1, colorOf(p)); }));
  }
  return c.toImage();
});
