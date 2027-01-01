/** Where the bad evenings end. Each is 320 by 136. */
import type { Image } from '../../../format/types.ts';
import { PALETTE, colorCode, colorOf } from '../../../format/screen.ts';
import { Canvas } from '../../canvas.ts';
import { BLACK, DARK, INK, LIGHT, MID, SILVER } from '../../palette.ts';
import { type Lamp, type Stuff, BRASS, CLOTH_RED, Easel, FIRE, INDIGO, IRON, LIVING, MOONLIGHT, NIGHT, OAK, PALE_STONE, PANES, PAPER, SEA, STONE, VIOLET_FIRE, billow, chance, cloud, ease, mix } from '../easel.ts';
import { arcade, evening, flags, flame, grass, pier, planks, rose, sea, wall, within } from './stone.ts';

export const dark = new Canvas(160, 136, BLACK).toImage();

/** The abbey from a long way off: the tower, the nave with its great window, and somebody's lamps. */
function abbey(e: Easel, x: number, foot: number, lit: number, lamps: Lamp[]): void {
  const stone = (px: number, py: number, tone: number, nx: number) => ({ tone: tone * (py % 4 === 0 || (px + (py >> 2) * 3) % 7 === 0 ? 0.6 : 0.85 + chance(px >> 2, py >> 2, 5) * 0.3), nx });
  e.thing(() => {
    // Nave, gable and roof, running away to the right.
    e.shape([[x + 20, foot - 30], [x + 30, foot - 48], [x + 84, foot - 48], [x + 90, foot - 30]], IRON, (px, py) => ({ tone: (px + py) % 3 === 0 ? 0.35 : 0.5, ny: -0.5 }));
    e.fill(x + 18, foot - 31, 72, 31, STONE, (px, py) => stone(px, py, 0.62, 0.2));
    e.shape([[x + 14, foot], [x + 14, foot - 31], [x + 27, foot - 52], [x + 40, foot - 31], [x + 40, foot]], STONE, (px, py) => stone(px, py, 0.9, -0.25));
    // Flying buttresses.
    for (const k of [50, 64, 78]) {
      e.fill(x + k, foot - 24, 4, 24, STONE, (px, py) => stone(px, py, 0.9, px === x + k ? -0.6 : 0.4));
      e.stroke([[x + k - 6, foot - 30], [x + k - 2, foot - 28], [x + k + 1, foot - 23]], 2, STONE, 0.9);
    }
    e.fill(x + 90, foot - 18, 14, 18, STONE, (px, py) => stone(px, py, 0.6, 0.4));
    // The tower, open on every side at the top.
    e.fill(x, foot - 66, 17, 66, STONE, (px, py) => {
      const open = Math.max(within(x + 4.5, foot - 56, 2.6, 4)(px, py), within(x + 12, foot - 56, 2.6, 4)(px, py));
      if (open > 0 && py < foot - 47) return { of: NIGHT, glow: 0.3 };
      return { ...stone(px, py, 0.95, px < x + 4 ? -0.5 : 0.35), ny: py === foot - 66 || py === foot - 46 ? -0.8 : 0 };
    });
    e.shape([[x - 2, foot - 66], [x + 8, foot - 81], [x + 19, foot - 66]], IRON, (px, py) => ({ tone: py % 3 === 0 ? 0.4 : 0.65, nx: px < x + 8 ? -0.6 : 0.5, ny: -0.3 }));
    e.stroke([[x + 8, foot - 86], [x + 8, foot - 80]], 1, IRON, 1);
  }, { shadow: 1, edge: 0.6 });
  e.lathe(x + 8, foot - 56, 7, (t) => 1.5 + t * 2, BRASS, 0.9);
  rose(e, x + 27, foot - 31, 7, 0.75 + lit * 0.3);
  const windows: [number, number][] = [[46, 18], [58, 18], [72, 18], [46, 8], [58, 8], [72, 8], [86, 20], [95, 9], [5, 34], [11, 22], [5, 12], [24, 8], [32, 8]];
  for (const [dx, dy] of windows) if (chance(dx, dy, 6) < lit) {
    e.fill(x + dx, foot - dy - 4, 3, 5, FIRE, (px, py) => (py === foot - dy - 4 && px !== x + dx + 1 ? null : { glow: 0.72 + chance(px, py, 3) * 0.2 }));
    lamps.push({ x: x + dx, y: foot - dy, z: 5, reach: 9, power: 0.3 });
  }
}

/** The ridge, where they stop to look back. Its color goes first, and then it comes down as ash. */
function ridge(): Image {
  const e = new Easel(320);
  const lamps: Lamp[] = [];
  evening(e, 98, { moon: [52, 26, 12], salt: 14 });
  sea(e, 88, 104, 52);
  e.fill(0, 60, 320, 60, STONE, (x, y) => {
    const rock = 96 - 14 * Math.exp(-(((x - 214) / 62) ** 4)) + 5 * billow(x / 9, 2, 15) + Math.max(0, 90 - x) * 0.2;
    return y < rock ? null : { tone: 0.62 * mix(0.5, 1.1, billow(x / 7, y / 5, 16)), nx: (cloud(x / 4, y / 4, 17) - 0.5) * 1.3, ny: y < rock + 2 ? -0.7 : (cloud(x / 5, y / 3, 18) - 0.5) };
  });
  abbey(e, 168, 88, 0.55, lamps);
  // One window is the wrong color.
  e.fill(253, 66, 6, 9, MOONLIGHT, (x, y) => (Math.hypot(x - 255.5, (y - 70) / 1.5) < 3 ? { glow: 1 } : null));
  e.cast('cool', (x, y) => 0.5 * Math.max(0, 1 - Math.hypot(x - 255, y - 70) / 34));
  grass(e, 106, { tone: 0.5, salt: 19 });
  for (const [x, h, l] of [[12, 74, 10], [306, 82, -12]]) e.stroke([[x, 128], [x + l * 0.3, 128 - h * 0.5], [x + l, 128 - h]], (t) => 6 - t * 5, OAK, 0.35);
  for (const [x, y, dx, dy] of [[17, 84, 16, -14], [18, 74, -14, -14], [20, 64, 12, -10], [299, 88, -18, -14], [296, 70, 14, -12], [294, 58, -12, -12]]) e.stroke([[x, y], [x + dx * 0.6, y + dy * 0.4], [x + dx, y + dy]], (t) => 2.4 - t * 1.6, OAK, 0.3);
  return e.light(lamps, { cool: 0.44 });
}
export const overlook = ridge();
const GRAYS = [BLACK, INK, DARK, MID, LIGHT, SILVER].map(colorCode);
/** The same picture with some of its color gone, and some of it already fallen. Whole pixels at a time, so it looks like something burnt. */
const ash = (image: Image, faded: number, fallen: number): Image => image.map((row, y) => [...row].map((code, x) => {
  const roll = chance(x, y, 23);
  if (roll < fallen * 1.6 - (y / image.length) * 0.6) return chance(x, y, 24) < 0.05 * Math.min(1, 2.2 - fallen * 2) ? GRAYS[4] : GRAYS[0];
  if (roll >= faded) return code;
  const [r, g, b] = PALETTE[colorOf(code)];
  return GRAYS[Math.min(5, Math.round((r * 0.3 + g * 0.6 + b * 0.1) / 36))];
}).join(''));
export const ashen = [[0.5, 0], [1, 0], [1, 0.35], [1, 0.7], [1, 1]].map(([faded, fallen]) => ash(overlook, faded, fallen));

/** The red one. There's only ever been the one. */
const RED_GLASS: Stuff = { cool: [19, 35, 32, 32, 33], warm: [], violet: [] };
/** Five tall windows with somebody in each. You're the one in red, third from the left. */
function glass(): Image {
  const e = new Easel(320);
  wall(e, 0, 0, 320, 136, { tone: 0.3, salt: 120 });
  const robes = [1, 6, 3, 0, 2];
  robes.forEach((robe, n) => {
    const cx = 40 + n * 60;
    const at = within(cx, 42, 23, 34);
    e.fill(cx - 30, 0, 61, 132, STONE, (x, y) => {
      const d = y < 124 ? at(x, y) : -Math.max(0, y - 123);
      if (d < -5) return null;
      if (d < 0) return { tone: 0.9, nx: (x < cx ? 1 : -1) * ((Math.abs(d) % 2.5) / 2.5 - 0.5), ny: y > 123 ? -0.6 : 0 };
      const [u, v] = [x - cx, y];
      const me = n === 2;
      const head = Math.hypot(u / 6.5, (v - 42) / 8);
      const halo = Math.hypot(u, v - 41);
      const half = v > 50 ? 7 + Math.min(9, (v - 50) * 0.9) + Math.max(0, v - 66) * 0.05 : 0;
      const hands = Math.hypot(Math.abs(u) - 1.6, (v - 76) / 1.8);
      const lead = { tone: 0.06 };
      const pane = (kind: number, glow: number): { of: Stuff; glow: number } => ({ of: PANES[kind], glow: Math.min(1, glow * (me ? 1.12 : 0.86)) });
      if (head < 1) {
        // A face in gray paint on pale glass, looking a little to one side.
        const [ex, ey] = [Math.abs(u - 0.5) - 2.6, v - 41];
        if (Math.abs(ex) < 1.3 && ey === 0) return lead;
        if (v === 39 && Math.abs(ex) < 1.6) return { of: PANES[4], glow: 0.35 };
        if (v === 46 && Math.abs(u) < 2) return { of: PANES[3], glow: 0.4 };
        if (u === 1 && v > 41 && v < 45) return { of: PANES[4], glow: 0.45 };
        return head > 0.86 ? lead : { of: PANES[me ? 0 : 4], glow: 0.9 - Math.max(0, u) * 0.03 };
      }
      if (halo < 12 && v < 49) return halo > 11 ? lead : pane(me ? 0 : 6, 0.72 + 0.2 * (Math.floor((Math.atan2(v - 41, u) * 8) / Math.PI) % 2 ? 1 : 0));
      if (hands < 2.2) return hands > 1.7 ? lead : { of: PANES[4], glow: 0.85 };
      if (half && Math.abs(u) < half && v < 118) {
        const fold = u / half;
        const sleeve = Math.abs(Math.abs(u) - (half - (v - 50) * 0.24)) < 0.8 && v < 82;
        const cut = Math.abs(u) > half - 1.1 || sleeve || (v - 50 + Math.round(4 - (u * u) / 26)) % 19 === 0 || (v > 84 && Math.abs(fold * 2.5 - Math.round(fold * 2.5)) < 0.05 && Math.abs(fold) < 0.8);
        if (cut) return lead;
        if (v > 108 && v < 112) return pane(0, 0.8);
        return me ? { of: RED_GLASS, glow: 0.62 + 0.3 * cloud(u / 3, v / 9, 31) - Math.max(0, fold) * 0.25 } : pane(robe, 0.55 + 0.25 * cloud(u / 3 + n * 7, v / 9, 31) - Math.max(0, fold) * 0.18);
      }
      if (v >= 118) return (u + 100) % 8 === 0 || v === 118 ? lead : pane((Math.floor((u + 100) / 8) + n) % 7, 0.55);
      // Behind: a diamond ground in two blues.
      const [a, b] = [(x + y) % 10, (x - y + 500) % 10];
      if (a === 0 || b === 0 || d < 1.3) return lead;
      return pane((Math.floor((x + y) / 10) + Math.floor((x - y + 500) / 10)) % 3 ? 1 : 2, 0.4 + 0.3 * chance(Math.floor((x + y) / 10), Math.floor((x - y + 500) / 10), 32));
    });
  });
  e.cast('cool', () => 0.1);
  return e.light([{ x: 160, y: 66, z: 30, reach: 90, power: 0.5 }], { cool: 0.32 });
}
export const stainedGlass = glass();

/** One low note, and the whole abbey lifts up off its rock with its lamps lit, and goes out over the sea. */
function adrift(): Image {
  const e = new Easel(320);
  const lamps: Lamp[] = [];
  evening(e, 86, { moon: [62, 30, 15], salt: 27 });
  sea(e, 86, 136, 62);
  // What it was standing on, and what's still falling off it.
  const under = (x: number) => 87 + 22 * Math.max(0, 1 - ((x - 214) / 62) ** 2) ** 0.7 * (0.6 + 0.6 * billow(x / 8, 3, 28));
  e.thing(() => e.fill(150, 82, 130, 46, STONE, (x, y) => (Math.abs(x - 214) > 62 || y < 84 || y > under(x) ? null : { tone: 0.72 * mix(0.45, 1.1, billow(x / 5, y / 4, 29)), nx: (x - 214) / 90 + (cloud(x / 3, y / 3, 30) - 0.5), ny: y < 86 ? -0.8 : 0.25 + (y - 84) / 60 })), { shadow: 1 });
  for (let i = 0; i < 16; i++) { const [x, y] = [166 + chance(i, 1, 33) * 96, 110 + chance(i, 2, 33) * 12]; e.round(x, y, 0.6 + chance(i, 3, 33) * 1.6, 0.6 + chance(i, 4, 33) * 1.2, STONE, 0.6); }
  abbey(e, 168, 86, 1, lamps);
  // Its lamps, on the water.
  e.fill(150, 120, 130, 16, SEA, (x, y) => {
    const lamp = [172, 195, 214, 226, 240, 262].find((l) => Math.abs(x - l - Math.round(Math.sin(y * 1.7 + l) * 2)) < 2);
    return lamp && chance(x >> 1, y, 34) > 0.35 ? { of: FIRE, glow: 0.7 - (y - 120) * 0.02 } : null;
  });
  return e.light(lamps, { cool: 0.46 });
}
export const silverSea = adrift();

/** The robe fits. Two gloves, on the lectern, where somebody has put them down at last. */
function oath(): Image {
  const e = new Easel(320);
  const lamps: Lamp[] = [];
  wall(e, 0, 0, 320, 108, { tone: 0.5, salt: 130 });
  flags(e, 108, { shine: 0.45, salt: 131 });
  arcade(e, [34, 160, 286], 44, 50);
  for (const x of [34, 286]) pier(e, x, 112, 40, { half: 12 });
  // Whoever it was, going out by the far door.
  e.fill(228, 60, 28, 48, NIGHT, (x, y) => { const d = within(242, 78, 13, 18)(x, y); return d < 0 ? null : { glow: 0.34 + 0.34 * ease(60, 108, y) }; });
  e.fill(228, 60, 28, 49, NIGHT, (x, y) => (Math.hypot((x - 241) / 3, (y - 79) / 3.4) < 1 || (y > 80 && Math.abs(x - 241) < 3.5 + (y - 80) * 0.14) ? { glow: 0.06 } : null));
  e.shadow(160, 118, 54, 8, 0.25);
  // You, in dark blue.
  e.thing(() => {
    e.lathe(160, 36, 80, (t) => 15 + 18 * Math.min(1, t * 2.6) ** 0.7 + t * 9, INDIGO, (u, r) => 0.95 * (0.72 + 0.3 * Math.sin(u * 9 + Math.sin(r / 13) * 1.2)));
    e.lathe(160, 12, 32, (t) => 15 * Math.sin(0.35 + t * 2.2) ** 0.7, INDIGO, 1);
    e.fill(148, 20, 25, 24, NIGHT, (x, y) => (Math.hypot((x - 160) / 9.5, (y - 31) / 11) < 1 ? { of: INDIGO, tone: 0.05 } : null));
    e.stroke([[149, 42], [155, 50], [160, 53], [165, 50], [171, 42]], 3, BRASS, 0.85);
    e.stroke([[160, 53], [160, 116]], 3, BRASS, (t) => (Math.floor(t * 20) % 2 ? 0.85 : 0.5));
  }, { dx: 8, dy: 2 });
  for (const s of [-1, 1]) e.fill(160 + s * 4 - 1, 31, 3, 1, FIRE, () => ({ glow: 0.5 }));
  // The lectern.
  e.thing(() => {
    e.lathe(160, 100, 36, (t, r) => (r > 30 ? 26 : 10 + 2 * Math.sin(t * 9)), OAK, (u, r) => 0.72 * mix(0.75, 1.1, cloud(u * 5, r / 8, 5)));
    e.shape([[116, 82], [204, 82], [214, 100], [106, 100]], OAK, (x, y) => ({ tone: planks(9, 0.75, 6, true)(x, y), ny: -0.55 }));
    e.block(104, 99, 112, 5, OAK, 0.9, 2);
  }, { dx: 5, dy: 4 });
  for (const [x, s] of [[146, 1], [174, -1]] as const) e.thing(() => {
    e.round(x, 92, 6, 4.5, PAPER, 0.85);
    for (const [k, l] of [[-5, 5], [-2, 7], [1, 7], [4, 5]]) e.stroke([[x + k, 90], [x + k * 1.3 - s, 90 - l]], 2.4, PAPER, 0.9);
    e.stroke([[x + s * 5, 93], [x + s * 10, 89]], 2.6, PAPER, 0.85);
    e.fill(x - 6, 95, 13, 4, BRASS, (_, y) => ({ tone: y % 2 ? 0.9 : 0.5 }));
  }, { dx: 2, dy: 2 });
  for (const [x, h] of [[114, 16], [207, 11], [122, 8]]) {
    e.thing(() => { e.lathe(x, 99 - h, h, () => 2.5, PAPER, 0.95); e.stroke([[x - 3, 99 - h + 2], [x - 3, 104]], 1, PAPER, 0.9); }, { dx: 2, dy: 1 });
    flame(e, x, 98 - h, 9, 2, undefined, x);
    lamps.push({ x, y: 94 - h, z: 26, reach: 46, power: 0.62 });
  }
  e.veil((x, y) => mix(0.35, 1, ease(1.15, 0.5, Math.hypot((x - 160) / 170, (y - 76) / 90))));
  return e.light(lamps, { cool: 0.24 });
}
export const lecternHall = oath();

/** The wings come around you. Behind them, one by one, the lanterns go out. */
function velvet(): Image {
  const e = new Easel(320);
  e.fill(0, 0, 320, 136, NIGHT, () => ({ tone: 0.01 }));
  const wing = (x: number, y: number) => {
    const u = Math.abs(x - 160);
    const fore = 1 - Math.hypot((u - 74) / 82, (y - 50 + (u - 74) * 0.28) / 47);
    const hind = 1 - Math.hypot((u - 50) / 56, (y - 98 - (u - 50) * 0.1) / 38);
    return { u, fore, hind };
  };
  e.fill(0, 0, 320, 136, INDIGO, (x, y) => {
    const { u, fore, hind } = wing(x, y);
    const ragged = (cloud(u / 5, y / 5, 41) - 0.5) * 0.09;
    const f = fore + ragged > 0;
    if (!f && hind + ragged < 0) return null;
    const k = f ? fore : hind;
    const [ex, ey, er] = f ? [92, 44, 17] : [56, 102, 11];
    const eye = Math.hypot(u - ex, (y - ey) * 1.1) / er;
    const vein = Math.abs(Math.sin(Math.atan2(y - 70, u) * 11)) < 0.07 && eye > 1.1;
    const dust = chance(x, y, 42);
    if (eye < 0.3) return { of: INDIGO, tone: 0.03 };
    if (eye < 0.42) return { of: PAPER, tone: 0.7 };
    if (eye < 0.78) return { of: BRASS, tone: 0.9 - eye * 0.4 + dust * 0.1 };
    if (eye < 0.95) return { tone: 0.08 };
    if (eye < 1.1) return { of: VIOLET_FIRE, glow: 0.45 };
    if (k < 0.07) return { of: PAPER, tone: 0.34 + 0.3 * (Math.floor(Math.atan2(y - 70, u) * 30) % 2 ? 1 : 0) };
    if (k < 0.13) return { tone: 0.12 };
    const band = Math.abs(k - 0.26 - 0.05 * Math.sin(Math.atan2(y - 70, u) * 9)) < 0.05;
    if (band) return { of: VIOLET_FIRE, glow: 0.16 + dust * 0.1 + 0.3 * billow(u / 8, y / 8, 48) };
    return { tone: (vein ? 0.95 : 0.5 + 0.35 * billow(u / 11, y / 9, 43)) * (dust > 0.985 ? 1.5 : 1) * (f ? 1 : 0.8), nx: (cloud(u / 2, y / 2, 44) - 0.5) * 0.8 };
  });
  // The body, in rings of fur, and a face with nothing much in it but eyes.
  e.thing(() => {
    e.lathe(160, 44, 84, (t) => 11 * Math.sin(0.55 + t * 2.3) ** 0.8, INDIGO, (u, r) => (r % 9 < 2 ? 0.4 : 0.75) * (0.85 + 0.25 * chance(Math.round(u * 11), r >> 1, 45)));
    for (let i = 0; i < 150; i++) { const a = chance(i, 1, 46) * 6.28; const d = chance(i, 2, 46) ** 0.5 * 13; const [x, y] = [160 + Math.cos(a) * d, 42 + Math.sin(a) * d * 0.7]; e.stroke([[x, y], [x + Math.cos(a) * 3, y + Math.sin(a) * 3]], 1, PAPER, 0.2 + chance(i, 3, 46) * 0.38); }
    e.round(160, 27, 10, 9, INDIGO, (u, v) => 0.9 * (0.75 + 0.35 * chance(Math.round(u * 9), Math.round(v * 9), 47)));
  }, { shadow: 1 });
  for (const s of [-1, 1]) {
    e.round(160 + s * 6.5, 27, 4.4, 5, IRON, 0.5, (d) => 0.1 + (d > 0.85 ? 0.3 : 0));
    e.dab(160 + s * 6.5 - 1, 25, FIRE, { glow: 0.95 }); e.dab(160 + s * 6.5 - 1, 24, FIRE, { glow: 0.7 });
    const spine = Array.from({ length: 12 }, (_, i) => [160 + s * (4 + i * 3.2), 20 - Math.sin(i / 5) * 17 + i * 0.5] as const);
    e.stroke(spine, 1, PAPER, 0.75);
    for (const [x, y] of spine.slice(2)) { e.stroke([[x, y], [x + s * 2, y + 5]], 1, PAPER, 0.5); e.stroke([[x, y], [x + s * 3, y - 3]], 1, PAPER, 0.5); }
  }
  // The last lantern.
  e.round(160, 118, 5, 6, BRASS, 1, (d) => 0.9 - d * 0.35);
  e.fill(153, 111, 15, 2, IRON, () => ({ tone: 1 })).fill(153, 124, 15, 2, IRON, () => ({ tone: 1 }));
  e.veil((x, y) => mix(0.25, 1.1, ease(1.1, 0.25, Math.hypot((x - 160) / 168, (y - 80) / 104))));
  return e.light([{ x: 160, y: 118, z: 40, reach: 84, power: 1.05 }], { violet: 0.3, cool: 0.14 });
}
export const mothGlow = velvet();

/** Three masks of pale glass, and one more that is still a little warm. */
function fourth(): Image {
  const e = new Easel(320);
  wall(e, 0, 0, 320, 136, { tone: 0.22, salt: 140 });
  arcade(e, [-20, 76, 160, 244, 340], 40, 50, 0.4);
  const mask = (cx: number, cy: number, s: number, of: Stuff, warm: boolean) => {
    // What hangs below it is only cloth, or only dark.
    e.fill(cx - 24 * s, cy, 48 * s, 136 - cy, INDIGO, (x, y) => {
      const t = (y - cy) / (136 - cy);
      const u = (x - cx) / ((11 + 9 * t) * s);
      if (Math.abs(u) > 1 || y > 130 - 10 * cloud(x / 4, 1, 51)) return null;
      return { tone: (0.55 + 0.35 * Math.sin(u * 8 + Math.sin(t * 5))) * (1 - t * 0.8), nx: Math.cos(u * 8) * 0.5 };
    });
    e.thing(() => e.fill(cx - 17 * s, cy - 24 * s, 35 * s, 50 * s, of, (x, y) => {
      const [u, v] = [(x - cx) / (15 * s), (y - cy) / (21 * s)];
      const d = Math.hypot(u / (v > 0 ? 1 - v * v * 0.35 : 1), v);
      if (d > 1) return null;
      const side = Math.abs(u);
      // Closed eyes, a long nose, and a round open mouth.
      const lid = v + 0.12 - 0.1 * Math.cos((side - 0.42) * 5);
      if (Math.abs(lid) < 0.045 && side > 0.16 && side < 0.7) return { of: NIGHT, glow: 0.06 };
      if (Math.hypot(u / 0.27, (v - 0.56) / 0.19) < 1) return { of: NIGHT, glow: Math.hypot(u / 0.2, (v - 0.58) / 0.14) < 1 ? 0.02 : 0.3 };
      const brow = Math.abs(v + 0.36 + 0.12 * Math.cos(side * 4)) < 0.05 && side > 0.15 && side < 0.75;
      const nose = side < 0.1 && v > -0.3 && v < 0.26;
      const shade = 0.86 - u * 0.24 - d ** 4 * 0.3 - (brow ? 0.22 : 0) + (nose ? (u < 0 ? 0.14 : -0.2) : 0) - (v > 0.2 && v < 0.27 && side < 0.18 ? 0.25 : 0);
      const gleam = Math.hypot((u + 0.45) / 0.13, (v + 0.55) / 0.2) < 1 ? 0.3 : 0;
      const crack = warm ? 0 : Math.abs(u - 0.5 + v * 0.6 - cloud(v * 6, cx, 52) * 0.3) < 0.025 && v < 0 ? -0.35 : 0;
      return { glow: Math.max(0.08, Math.min(1, shade + gleam + crack)) };
    }), { edge: 0.2, dx: 6, dy: 4, shadow: 0.5 });
  };
  mask(56, 58, 1, LIVING, false);
  mask(264, 58, 1, LIVING, false);
  mask(118, 44, 0.95, LIVING, false);
  mask(196, 66, 1.18, PANES[3], true);
  // The chord, going out through the stone in rings.
  e.cast('cool', (x, y) => 0.36 * Math.max(0, Math.sin(Math.hypot(x - 160, (y - 66) * 1.2) / 5.5)) ** 3 * Math.max(0, 1 - Math.hypot(x - 160, y - 66) / 190));
  return e.light([{ x: 196, y: 70, z: 20, reach: 50, power: 0.3 }, { x: 110, y: 50, z: 26, reach: 90, power: 0.5, hue: 'cool' }], { cool: 0.16 });
}
export const choirHall = fourth();

/** From the inside. They hold up their lanterns to the glass, and see nobody. */
function pane(): Image {
  const e = new Easel(320);
  const lamps: Lamp[] = [];
  const [cx, cy, r] = [160, 68, 58];
  wall(e, 88, 0, 144, 104, { tone: 0.5, salt: 150 });
  e.fill(88, 104, 144, 32, STONE, (_, y) => ({ tone: y % 7 === 0 ? 0.2 : 0.5, ny: -0.7 }));
  const friend = (x: number, foot: number, s: number, side: number, of: Stuff) => e.thing(() => {
    e.lathe(x, foot - 46 * s, 46 * s, (t) => (6 + 6 * Math.min(1, t * 4) + t * 3) * s, of, (u, j) => 0.7 + 0.2 * Math.sin(u * 6 + j / 9));
    e.round(x, foot - 54 * s, 9 * s, 10 * s, OAK, 0.45);
    e.round(x + side, foot - 52 * s, 7 * s, 8 * s, CLOTH_RED, 0.8);
    for (const k of [-3, 3]) e.fill(x + side + k * s - 0.5, foot - 53 * s, 2, 2, NIGHT, () => ({ tone: 0.05 }));
    e.stroke([[x + side * 8 * s, foot - 38 * s], [x + side * 15 * s, foot - 42 * s], [x + side * 17 * s, foot - 52 * s]], 5 * s, of, 0.8);
    const [lx, ly] = [x + side * 18 * s, foot - 60 * s];
    e.fill(lx - 4, ly - 5, 9, 11, FIRE, (i, j) => (Math.abs(i - lx) > 3 || Math.abs(j - ly) > 4 ? { of: IRON, tone: 0.9 } : { glow: 1.05 - Math.hypot(i - lx, j - ly) * 0.1 }));
    lamps.push({ x: lx, y: ly, z: 16, reach: 30, power: 0.95 });
  }, { edge: 0.35, shadow: 1 });
  friend(132, 132, 1, 1, PALE_STONE);
  friend(196, 134, 1.08, -1, CLOTH_RED);
  // Breath on the glass, and where a sleeve has rubbed it.
  e.fill(140, 26, 52, 40, MOONLIGHT, (x, y) => { const d = Math.hypot((x - 166) / 24, (y - 46) / 18) + (cloud(x / 4, y / 4, 61) - 0.5) * 0.3; const wiped = Math.abs(y - 48 - (x - 166) * 0.35) < 6; return d > 1 || wiped || chance(x, y, 62) > 0.34 * (1.2 - d) ? null : { glow: 0.62 }; });
  // The ring of silver fire, and then nothing at all.
  e.fill(0, 0, 320, 136, MOONLIGHT, (x, y) => {
    const q = Math.hypot(x - cx, y - cy);
    if (q < r) return null;
    const a = Math.atan2(y - cy, x - cx);
    const tongue = 5 + 15 * billow(a * 5 + 20, q / 26, 63) ** 1.6 + 9 * cloud(a * 13 + 40, 1, 64) ** 3;
    const t = (q - r) / tongue;
    if (t > 1) {
      // Other people, a long way back in here.
      const k = Math.floor(x / 23);
      const [fx, fy] = [k * 23 + 6 + chance(k, 1, 65) * 11, 92 + chance(k, 2, 65) * 20];
      const body = Math.hypot((x - fx) / 3, (y - fy) / 4) < 1 || (y > fy + 3 && Math.abs(x - fx) < 4 + (y - fy) * 0.07);
      return { of: INDIGO, tone: 0, glow: body ? 0.25 * ease(150, 96, y) + 0.06 : 0.02 };
    }
    return { glow: t < 0.1 ? 1 : Math.max(0.05, 0.92 - t * 0.9) };
  });
  return e.light(lamps, { cool: 0.2 });
}
export const eclipseGlass = pane();
