/** The nave: 480 by 136. The rose window, the lectern, a violet fire, and the grate over the sanctum. */
import { type Lamp, type Part, BRASS, CLOTH_RED, Easel, IRON, LIVING, NIGHT, OAK, PAPER, SILVERY, STONE, VIOLET_FIRE, canvas, chance, cloud, ease, mix } from '../easel.ts';
import { arcade, flags, flame, opening, passage, pier, planks, plinth, rose, sconce, wall, within } from './stone.ts';

const FLOOR = 100;

/** All of it, or one `part` of it as it is later on. */
function paint(gate: boolean, book: boolean, part?: Part) {
  const e = new Easel(480, 136, part);
  const lamps: Lamp[] = [];
  wall(e, 0, 0, 480, FLOOR, { tone: 0.58 });
  plinth(e, 0, 480, FLOOR);
  flags(e, FLOOR, { vx: 240, shine: 0.5 });

  // Two blind windows high up between the piers, with the evening in them.
  for (const cx of [72, 312]) opening(e, { cx, foot: 46, top: 6, half: 9, rise: 15, trim: 4, tone: 0.7 }, (x, y) => {
    if (Math.abs(x - cx) < 1) return { tone: 0.7, nx: -0.4 };
    const [a, b] = [(x + y) % 7, (x - y + 700) % 7];
    return a === 0 || b === 0 ? { tone: 0.1 } : { of: NIGHT, glow: 0.3 + 0.28 * ease(6, 46, y) + 0.12 * chance(Math.floor((x + y) / 7), Math.floor((x - y + 700) / 7), 4) };
  }, true);

  // The rose window, in its own great arch.
  e.fill(184, 0, 112, 62, STONE, (x, y) => {
    const d = within(240, 40, 55, 62)(x, y);
    return d > 0 || d < -6 ? null : { tone: d > -1 || (d < -3 && d > -4) ? 0.3 : 0.85, nx: (x < 240 ? 1 : -1) * 0.5, ny: d < -3 ? -0.5 : 0.3 };
  });
  e.thing(() => rose(e, 240, 32, 30), { edge: 0.4, shadow: 1 });

  // Under it, a narrow door all made of mirrors.
  opening(e, { cx: 240, foot: FLOOR, top: 66, half: 13, rise: 14, trim: 5, tone: 0.9, of: SILVERY }, (x, y, d) => {
    if (d < 1.2) return { of: SILVERY, tone: 1, nx: x < 240 ? 0.5 : -0.5 };
    const [u, v] = [Math.floor((x - 227) / 6.6), Math.floor((y - 60) / 9)];
    if ((x - 227) % 6.6 < 1 || (y - 60) % 9 === 0) return { of: SILVERY, tone: 0.55, nx: -0.4 };
    // Each pane is hung at a slightly different angle, and somebody is standing in the middle ones.
    const tilt = chance(u, v, 8);
    const slant = ((x + y * 0.7 + tilt * 14) % 14) / 14;
    const ghost = Math.hypot((x - 241) / 4.5, (y - 79) / 4) < 1 || (y > 82 && Math.abs(x - 241) < 3 + (y - 82) * 0.22);
    return ghost ? { of: NIGHT, glow: 0.24 + tilt * 0.12 } : { of: LIVING, glow: 0.22 + tilt * 0.24 + (slant < 0.2 ? 0.3 : 0) };
  });

  // Ways out, left and right.
  opening(e, { cx: 32, foot: FLOOR, top: 40, half: 17, trim: 8 }, passage(32, FLOOR, 17));
  opening(e, { cx: 344, foot: FLOOR, top: 40, half: 17, trim: 8 }, passage(344, FLOOR, 17));

  // The archive niche: the sky, all rolled up, with labels on.
  opening(e, { cx: 464, foot: FLOOR, top: 54, half: 11, rise: 13, trim: 4 }, (x, y) => {
    const shelf = (y - 66) % 11;
    if (y > 65 && shelf === 0) return { of: OAK, tone: 0.95, ny: -0.8 };
    if (y > 65 && shelf === 1) return { of: OAK, tone: 0.4 };
    if (y < 69) return { tone: 0.16 };
    // Roll ends, stacked.
    const r = Math.floor((y - 66) / 11);
    const [u, v] = [(x + r * 3) % 6 - 2.5, shelf < 7 ? shelf - 4 : shelf - 8.5];
    const k = Math.floor((x + r * 3) / 6);
    const d = Math.hypot(u, v);
    if (chance(k, r, 3) > 0.86) return { tone: 0.12 };
    return d > 2.8 ? { tone: 0.12 } : { of: chance(k, r, 4) > 0.75 ? CLOTH_RED : PAPER, tone: d < 1 ? 0.25 : 0.75, nx: u / 3, ny: v / 3 };
  });

  // The grate over the vault. Its bars all meet in a star with seven points.
  opening(e, { cx: 420, foot: FLOOR, top: 46, half: 21, rise: 24, trim: 7, tone: 0.9 }, (x, y, d) => {
    const down = passage(420, FLOOR, 21, 'steps')(x, y, d);
    return gate ? (y > 92 ? { of: LIVING, glow: 0.18 + 0.05 * (y - 92) } : down) : { ...down, tone: (down.tone ?? 0.2) * 0.4 };
  });
  if (gate) {
    // Swung back against the jambs.
    for (const [x, s] of [[400, 1], [438, -1]] as const) e.fill(x, 62, 4, 38, IRON, (i, j) => ((i - x) % 2 && j % 9 ? null : { tone: 0.9, nx: -s * 0.5 }));
  } else {
    e.thing(() => {
      const inside = within(420, 70, 21, 24);
      const cy = 76;
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI / 2 + (k * Math.PI * 2) / 7;
        for (let t = 7; t < 50; t += 0.4) {
          const [x, y] = [420 + Math.cos(a) * t, cy + Math.sin(a) * t];
          if (inside(x, y) > 0 && y < FLOOR) for (const s of [0, 1, 2]) e.dab(x + (Math.abs(Math.sin(a)) > 0.7 ? s : 0), y + (Math.abs(Math.sin(a)) > 0.7 ? 0 : s), IRON, { tone: 1, nx: (s - 1) * 0.6, ny: (s - 1) * 0.3 });
        }
      }
      for (const r of [14, 27]) e.fill(398, 40, 46, 60, IRON, (x, y) => { const q = Math.hypot(x - 420, y - cy); return inside(x, y) > 0 && Math.abs(q - r) < 0.9 ? { tone: 0.95, nx: (x - 420) / r / 1.3, ny: (y - cy) / r / 1.3 } : null; });
      e.fill(398, 40, 46, 60, IRON, (x, y) => { const d = inside(x, y); return d > 0 && d < 2 ? { tone: 0.85, nx: x < 420 ? -0.4 : 0.4 } : null; });
    }, { edge: 0.5, dx: 2, dy: 2, shadow: 0.6 });
    e.thing(() => e.fill(409, 65, 23, 23, BRASS, (x, y) => {
      const [dx, dy] = [x - 420, y - 76];
      const a = (Math.atan2(dy, dx) + Math.PI / 2 + Math.PI * 4) % ((Math.PI * 2) / 7);
      const t = Math.abs(a / ((Math.PI * 2) / 7) - 0.5) * 2;
      const d = Math.hypot(dx, dy);
      if (d > mix(5, 11, t ** 1.4)) return null;
      // A palm for the seal, in the middle.
      return d < 3.4 ? { tone: d < 2.5 ? 0.25 : 0.7, ny: 0.5 } : { tone: 0.9, nx: a < Math.PI / 7 ? -0.5 : 0.5, ny: -0.3 };
    }), { dx: 1, dy: 1 });
  }

  arcade(e, [98, 186], 38, 44);
  arcade(e, [296, 380], 38, 42);
  arcade(e, [380, 486], 38, 50);
  arcade(e, [-8, 98], 38, 50);
  for (const x of [98, 186, 296, 380]) pier(e, x, FLOOR + 3, 34, { half: 8 });

  // The brazier: three legs, a hammered bowl, and a fire that gives no warmth.
  e.shadow(130, 104, 24, 5, 0.3);
  e.thing(() => {
    for (const s of [-1, 1]) e.stroke([[128 + s * 7, 84], [128 + s * 6, 92], [128 + s * 10, 101], [128 + s * 13, 102]], (t) => (t > 0.85 ? 3 : 2), BRASS, 0.7);
    e.stroke([[128, 88], [128, 103]], 2, BRASS, 0.6);
    e.lathe(128, 90, 3, (_, r) => [4, 5, 3][r], BRASS, 0.8);
    e.lathe(128, 76, 12, (t) => 15 * Math.sqrt(1 - t * t * 0.86), BRASS, (u, r) => (r === 0 ? 1.2 : r === 1 ? 0.35 : 0.72 + 0.25 * cloud(u * 9, r / 1.6, 7)));
  });
  e.fill(114, 74, 29, 4, VIOLET_FIRE, (x, y) => (Math.hypot((x - 128) / 14, (y - 76) / 1.9) < 1 ? { glow: 0.25 + 0.5 * chance(x >> 1, y, 2) } : null));
  flame(e, 122, 76, 11, 4, VIOLET_FIRE, 3);
  flame(e, 134, 76, 10, 4, VIOLET_FIRE, 5);
  flame(e, 128, 77, 19, 6, VIOLET_FIRE, 11);
  lamps.push({ x: 128, y: 66, z: 18, reach: 42, power: 0.72, hue: 'violet' });

  // The lectern: a carved post, a slanted desk, and wax that has run down over the years.
  e.shadow(162, 104, 20, 4, 0.35);
  e.thing(() => {
    e.lathe(160, 74, 29, (t, r) => (r > 25 ? 11 : r > 22 ? 9 : r < 3 ? 6 : 4 + Math.sin(t * 9) * 1.2), OAK, (u, r) => 0.7 * (r % 9 === 4 ? 0.5 : 1) * mix(0.8, 1.15, cloud(u * 4, r / 7, 4)));
    e.shape([[147, 66], [173, 66], [176, 74], [144, 74]], OAK, (x, y) => ({ tone: y === 73 ? 1.1 : planks(7, 0.62, 4, true)(x, y), ny: y === 73 ? 0.2 : -0.5 }));
    e.block(143, 74, 34, 3, OAK, 0.85);
    for (const [x, h] of [[147, 7], [151, 4], [171, 9], [166, 3]]) e.stroke([[x, 74], [x, 74 + h]], 1, PAPER, 0.85);
  });
  for (const [x, h] of [[147, 7], [173, 5]]) {
    e.lathe(x, 67 - h, h, () => 1, PAPER, 0.95);
    flame(e, x, 66 - h, 5, 1.2, undefined, x);
    lamps.push({ x, y: 64 - h, z: 12, reach: 22, power: 0.42 });
  }
  if (book) e.thing(() => e.shape([[150, 64], [159, 65], [168, 64], [170, 71], [160, 73], [149, 71]], PAPER, (x, y) => ({ tone: Math.abs(x - 159.5) < 1 ? 0.3 : (y % 2 && x % 9 > 1 ? 0.62 : 0.95), ny: -0.4 })), { dx: 1, dy: 1 });

  lamps.push({ x: 464, y: 62, z: 10, reach: 20, power: 0.5 }, sconce(e, 312, 60), sconce(e, 372, 62), sconce(e, 72, 62));
  // What the window lets down onto the floor, though there is no sun behind it.
  e.cast('cool', (x, y) => {
    if (y < 46) return 0.5 * Math.max(0, 1 - Math.hypot(x - 240, y - 32) / 74);
    const [mid, half] = [240 + (y - 46) * 0.42, 15 + (y - 46) * 0.3];
    const in_ = 1 - Math.abs(x - mid) / half;
    return in_ <= 0 ? 0 : ease(0, 0.6, in_) * (y >= FLOOR ? 0.62 : 0.2) * (0.75 + 0.35 * cloud(x / 5 - y / 12, 1, 9));
  });
  // The roof keeps the dark.
  e.veil((x, y) => mix(0.45, 1, ease(-14, 34, y + Math.abs(x - 240) * 0.02 + 10 * Math.max(0, 1 - Math.abs(x - 240) / 70))));
  return e.light(lamps, { cool: 0.27 }, part);
}

export const image = paint(false, true);
/** With nothing on the lectern, as it is once whatever was there is gone. */
const lecternClear = paint(false, false, [144, 48, 32, 56]);
export const canvases = { lecternClear: canvas(lecternClear) };
export const parts = { lecternClear, gateOpen: paint(true, false, [392, 40, 56, 64]) };
