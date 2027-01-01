/** The scriptorium: 320 by 136. Star charts to the ceiling, a loom with a cloth begun on it, a cabinet with mirrors for doors, and a bowl nobody should light. */
import { type Lamp, type Part, BRASS, CLOTH_RED, Easel, FIRE, INDIGO, IRON, LIVING, MOONLIGHT, NIGHT, OAK, PANES, PAPER, SEA, SILVERY, canvas, chance, cloud, ease, mix } from '../easel.ts';
import { arcade, flags, flame, note, opening, passage, planks, plinth, sconce, wall, within } from './stone.ts';

const FLOOR = 100;

function paint({ cabinet = false, fire = false, heat = 0 }, part?: Part) {
  const e = new Easel(320, 136, part);
  const lamps: Lamp[] = [];
  wall(e, 0, 0, 320, FLOOR, { tone: 0.58, salt: 90 });
  plinth(e, 0, 320, FLOOR);
  flags(e, FLOOR, { vx: 150, shine: 0.32, salt: 91 });
  arcade(e, [-30, 54, 112], 30, 34);
  arcade(e, [112, 248, 340], 26, 44);
  opening(e, { cx: 28, foot: FLOOR, top: 42, half: 15, rise: 20, trim: 7 }, passage(28, FLOOR, 15));

  // The window that won't shut: the moon, the sea, and a curtain that never hangs still.
  opening(e, { cx: 84, foot: 60, top: 12, half: 13, rise: 19, trim: 5, tone: 0.85 }, (x, y, d) => {
    if (d < 1.3) return { of: IRON, tone: 0.9, nx: x < 84 ? 0.5 : -0.5 };
    if (x === 84 || y === 33) return { of: IRON, tone: 0.8, nx: -0.4 };
    if (Math.hypot(x - 90, y - 25) < 4) return { of: MOONLIGHT, glow: 0.97 };
    if (y > 48) return { of: SEA, glow: 0.3 + 0.1 * chance(x >> 2, y, 3) + 0.4 * Math.max(0, 1 - Math.abs(x - 90) / 5) * (y % 2) };
    return { of: NIGHT, glow: 0.24 + 0.4 * ease(16, 50, y) + 0.2 * Math.max(0, 1 - Math.hypot(x - 90, y - 25) / 12) };
  }, true);
  // One side of it hangs open into the room.
  e.thing(() => e.shape([[98, 31], [106, 35], [106, 62], [98, 58]], IRON, (x, y) => (x < 100 || x > 104 || (y + (x >> 1)) % 9 === 0 || y > 59 ? { tone: 0.85, nx: -0.4 } : { of: PANES[4], glow: 0.3 + 0.25 * chance(x >> 2, y >> 2, 4) })), { dx: 3, dy: 3 });
  e.stroke([[66, 14], [102, 14]], 2, IRON, 0.7);
  e.thing(() => e.fill(56, 15, 26, 56, CLOTH_RED, (x, y) => {
    const t = (y - 15) / 52;
    const blown = -12 * t * t + 2.5 * Math.sin(t * 7);
    const u = (x - 69 - blown) / (4.5 + 3 * t);
    if (Math.abs(u) > 1 || t > 0.95 + 0.07 * Math.sin(u * 5)) return null;
    const fold = Math.sin(u * 7 + t * 3);
    return t > 0.88 && t < 0.92 ? { of: BRASS, tone: 0.8 } : { tone: 0.7 + fold * 0.2, nx: Math.cos(u * 7 + t * 3) * 0.6 };
  }), { dx: 4, dy: 2 });

  // The star charts, sewn together with copper thread, all the way up.
  e.shadow(152, 104, 46, 5, 0.3);
  e.thing(() => {
    e.fill(112, 16, 72, 87, OAK, (x, y) => ({ tone: (x < 116 || x > 179 ? planks(8, 0.8, 5)(x, y) : 0.14), nx: x < 113 ? -0.6 : x === 115 ? 0.4 : x === 180 ? -0.4 : x > 182 ? 0.6 : 0 }));
    e.fill(108, 12, 80, 6, OAK, (x, y) => ({ tone: y === 15 ? 0.45 : 0.95, ny: y < 14 ? -0.7 : y > 15 ? 0.5 : 0, nx: x < 110 ? -0.5 : x > 185 ? 0.5 : 0 }));
    e.fill(109, 97, 78, 6, OAK, (_, y) => ({ tone: 0.75, ny: y < 99 ? -0.7 : 0.1 }));
    [32, 48, 65, 81, 96].forEach((shelf, r) => {
      const high = shelf - [18, 32, 48, 65, 81][r] - (r ? 3 : 0);
      e.fill(116, shelf, 64, 3, OAK, (_, y) => ({ tone: y === shelf ? 1.1 : 0.5, ny: y === shelf ? -0.8 : 0.3 }));
      let x = 117;
      for (let k = 0; x < 178; k++) {
        const w = 3 + Math.floor(chance(k, r, 92) * 4);
        if (x + w > 180) break;
        const kind = chance(k, r, 93);
        if (kind > 0.93) { x += w; continue; }
        if (kind > 0.84 && x + 11 < 180) {
          // Charts that don't stand up by themselves.
          for (const [dx, dy, n] of [[0, 0, 11], [1, -4, 9], [3, -8, 6]]) e.fill(x + dx, shelf - 4 + dy, n, 4, PAPER, (i, j) => { const end = i - x - dx; return { of: end === (n >> 1) ? CLOTH_RED : PAPER, tone: end === 0 ? 0.35 : 0.8, ny: (j - shelf + 2.5 - dy) / 2.2 }; });
          x += 11;
          continue;
        }
        const h = Math.min(high, 9 + Math.floor(chance(k, r, 94) * 5));
        const of = [CLOTH_RED, INDIGO, OAK, PAPER, INDIGO, CLOTH_RED, OAK][Math.floor(chance(k, r, 95) * 7)];
        const bands = chance(k, r, 96);
        const lean = chance(k, r, 97) > 0.86 ? 1 : 0;
        e.fill(x, shelf - h, w + lean, h, of, (i, j) => {
          const u = i - x - (lean && j < shelf - h / 2 ? 1 : 0);
          if (u < 0 || u >= w) return null;
          const gold = (bands > 0.3 && (j === shelf - h + 2 || j === shelf - 3)) || (bands > 0.65 && Math.abs(j - shelf + h / 2) < 1 && u > 0 && u < w - 1);
          return { of: gold ? BRASS : of, tone: (gold ? 0.9 : of === PAPER ? 0.55 : 0.85) * (u === w - 1 ? 0.45 : 1), nx: u === 0 ? -0.6 : 0.1, ny: j === shelf - h ? -0.5 : 0 };
        });
        x += w;
      }
    });
    // One lies open at the edge, with a pressed flower in it to keep the place.
    e.shape([[138, 78], [160, 78], [163, 83], [135, 83]], PAPER, (x, y) => ({ tone: Math.abs(x - 149) < 1 ? 0.3 : 0.9, ny: y === 78 ? -0.6 : -0.3 }));
    e.fill(137, 66, 25, 13, NIGHT, (x, y) => (x === 137 || x === 161 || y === 66 || y === 78 ? { of: BRASS, tone: 0.8 } : chance(x, y, 98) > 0.9 ? { of: MOONLIGHT, glow: 0.85 } : Math.abs(Math.hypot((x - 149) / 1.4, y - 72) - 4) < 0.5 ? { of: BRASS, tone: 0.8 } : { glow: 0.2 }));
    for (const [x, y] of [[157, 80], [158, 79], [159, 80], [158, 81]]) e.dab(x, y, CLOTH_RED, { tone: 1.2 });
  }, { dx: 6, dy: 2 });

  // The loom. The cloth on it is dark blue, and the first edge of something lighter has been begun.
  e.shadow(224, 105, 28, 5, 0.35);
  e.thing(() => {
    for (const x of [200, 234]) {
      e.fill(x, 26, 6, 77, OAK, (i, j) => ({ tone: planks(7, 0.85, x)(i - x + 1, j) * ((j - 26) % 25 < 2 ? 0.55 : 1), nx: i === x ? -0.6 : i === x + 5 ? 0.6 : 0 }));
      e.lathe(x + 2.5, 22, 5, (_, r) => [1, 2, 3, 2, 3][r], OAK, 0.95);
      e.fill(x - 4, 100, 14, 4, OAK, () => ({ tone: 0.8, ny: -0.4 }));
    }
    e.fill(198, 30, 44, 7, OAK, (x, y) => ({ tone: 0.95 * ((x - 198) % 6 === 0 ? 0.75 : 1), ny: (y - 33) / 3.6 }));
    e.fill(200, 91, 40, 5, OAK, (_, y) => ({ tone: 0.9, ny: (y - 93) / 2.6 }));
  }, { dx: 4, dy: 2, shadow: 0.55 });
  e.fill(206, 37, 28, 54, INDIGO, (x, y) => {
    if (y < 66) return x % 2 ? { of: PAPER, tone: 0.72 - (y < 40 ? 0.2 : 0) } : { tone: 0.06 };
    const edge = 66 + Math.round(1.5 * Math.sin(x / 3));
    if (y < edge) return { tone: 0.1 };
    if (y < 72) return { of: y < 69 ? PAPER : BRASS, tone: 0.68 + 0.2 * ((x + y) % 2) };
    // Hills, water, and a place left for the sun.
    const sun = Math.hypot(x - 220, y - 73);
    if (sun < 5) return { of: BRASS, tone: 0.72 + 0.2 * ((x + y) % 2) };
    if (chance(x, y, 99) > 0.94) return { of: PAPER, tone: 0.8 };
    return { tone: (0.72 + 0.24 * ((x + y) % 2)) * (Math.sin(x / 4) * 3 + 82 < y ? 0.6 : 1), nx: 0.1 };
  });
  e.thing(() => e.fill(203, 54, 34, 3, OAK, (_, y) => ({ tone: 1, ny: (y - 55) / 2 })), { dx: 0, dy: 2 });
  e.thing(() => e.shape([[222, 62], [231, 60], [233, 62], [231, 64]], BRASS, () => ({ tone: 1, ny: -0.4 })), { dx: 0, dy: 1 });
  e.stroke([[222, 62], [214, 66], [207, 67]], 1, PAPER, 1);

  // The cabinet: silvered glass in the doors, or what's behind them.
  e.shadow(282, 105, 32, 5, 0.3);
  e.thing(() => {
    e.fill(256, 48, 48, 54, OAK, (x, y) => ({ tone: planks(6, 0.8, 8)(x - 255, y), nx: x < 258 ? -0.6 : x > 301 ? 0.6 : 0, ny: y < 50 ? -0.7 : 0 }));
    e.fill(254, 43, 52, 6, OAK, (x, y) => (y < 46 - 3 * Math.cos((x - 280) / 17) ? null : { tone: 1, ny: y < 47 ? -0.6 : 0.4 }));
    e.fill(255, 97, 50, 6, OAK, (_, y) => ({ tone: 0.85, ny: y < 99 ? -0.6 : 0.2 }));
    if (cabinet) {
      e.fill(260, 51, 40, 45, OAK, (x, y) => {
        if (y === 72 || y === 85) return { tone: 1.1, ny: -0.8 };
        if (y === 73 || y === 86) return { tone: 0.45 };
        return { tone: 0.2 + (y > 66 && y < 72 ? 0.1 : 0) + 0.08 * cloud(x / 3, y / 8, 4), nx: x < 262 ? 0.5 : x > 297 ? -0.5 : 0 };
      });
      // Empty jars on the lower shelves.
      for (const [x, y, k] of [[266, 77, 1], [274, 78, 4], [283, 76, 2], [292, 78, 5], [270, 90, 0], [288, 89, 3]] as const) e.lathe(x, y, 85 - y + (y > 80 ? 11 : 0), (t) => (t < 0.25 ? 1.4 : 3), PANES[k], 0.75);
      // The doors, folded right back.
      for (const [x, s] of [[256, 1], [301, -1]] as const) e.fill(x, 50, 3, 47, OAK, () => ({ tone: 0.95, nx: s * -0.5 }));
    } else {
      for (const x0 of [260, 281]) {
        const cx = x0 + 9;
        const arch = within(cx, 64, 8.5, 11);
        e.fill(x0, 51, 19, 45, SILVERY, (x, y) => {
          const d = y < 92 ? arch(x, y) : -1;
          if (d <= 0) return { of: OAK, tone: 0.9 * (y > 93 || x === x0 || x === x0 + 18 ? 0.55 : 1), nx: (x - cx) / 14 };
          if (d < 1.2) return { of: BRASS, tone: 0.85, nx: x < cx ? 0.5 : -0.5 };
          // The room, backwards: a candle, a dark doorway, and somebody tired.
          const face = Math.hypot((x - 280) / 4, (y - 69) / 4.5) < 1 || (y > 72 && Math.abs(x - 280) < 4 + (y - 72) * 0.25);
          const glint = (x * 1.4 + y - x0 * 1.4) % 31;
          if (glint < 3) return { of: LIVING, glow: 0.82 };
          if (face) return { of: NIGHT, glow: 0.3 };
          return { of: LIVING, glow: 0.24 + 0.3 * ease(96, 52, y) + 0.08 * cloud(x / 3, y / 6, 2) };
        });
        e.round(x0 === 260 ? 278 : 282, 78, 1, 1.5, BRASS, 1.1);
      }
    }
  });

  lamps.push(sconce(e, 192, 58), sconce(e, 248, 56));

  // The cinder bowl, inside its painted ring. Silver, with a lid, and a latch on the lid.
  e.fill(34, 97, 78, 18, CLOTH_RED, (x, y) => { const d = Math.hypot((x - 73) / 35, (y - 105) / 7.6); return Math.abs(d - 1) < 0.1 + 0.05 * Math.abs(y - 105) / 7 && chance(x, y, 7) > 0.12 && y > FLOOR - 1 ? { tone: 1.05, ny: -0.6 } : null; });
  e.shadow(74, 105, 20, 4, 0.3);
  const lid = fire ? 3 : 0;
  e.thing(() => {
    for (const s of [-1, 1]) e.stroke([[72 + s * 9, 90], [72 + s * 11, 97], [72 + s * 8, 102], [72 + s * 11, 105]], (t) => (t > 0.85 ? 3 : 2), SILVERY, 0.7);
    e.stroke([[72, 94], [72, 106]], 2, SILVERY, 0.65);
    e.lathe(72, 82, 14, (t) => 15 * Math.sqrt(Math.max(0, 1 - t * t * 0.9)), SILVERY, (u, r) => (r < 2 ? 1 : r === 2 ? 0.4 : 0.66 + 0.2 * (Math.floor((Math.asin(u) + 2) * 5) % 2)));
    e.lathe(72, 75 - lid, 7, (t) => 2.5 + 11.5 * Math.sin(t * 1.5), SILVERY, (_, r) => (r === 6 ? 0.45 : 0.85));
    e.lathe(72, 72 - lid, 3, (_, r) => [1, 2, 1][r], SILVERY, 1);
    e.block(70, 80 - lid, 5, 6, CLOTH_RED, 0.95);
    e.dab(72, 83 - lid, SILVERY, { tone: 1.2 });
  }, { dx: 4, dy: 2 });
  note(e, 60, 88, 11, 8);
  if (fire) {
    e.fill(58, 79, 29, 3, FIRE, (x, y) => ({ glow: 0.75 + 0.25 * chance(x, y, 3) }));
    for (const [x, h, k] of [[60, 9, 1], [65, 12, 2], [80, 11, 3], [84, 8, 4]]) flame(e, x, 80, h, 2.2, FIRE, k);
    lamps.push({ x: 72, y: 74, z: 14, reach: 20, power: 0.8 });
  }
  // The gauge: a glass tube on the side. Cold, warm, bright, broken.
  e.thing(() => {
    e.stroke([[86, 86], [91, 86], [91, 84]], 2, BRASS, 0.8);
    e.fill(92, 73, 15, 14, OAK, (x, y) => ({ tone: planks(5, 0.8, 3)(x, y), nx: x === 92 ? -0.6 : x === 106 ? 0.6 : 0, ny: y === 73 ? -0.7 : 0 }));
    for (const y of [76, 78, 80, 82]) e.fill(101, y, y % 4 ? 2 : 4, 1, BRASS, () => ({ tone: 1.1 }));
  }, { dx: 2, dy: 2 });
  const level = [2, 4, 7, 9, 10][heat];
  const [hot, shine] = [[PANES[1], 0.55], [FIRE, 0.55], [FIRE, 0.8], [CLOTH_RED, 1], [MOONLIGHT, 0.6]][heat] as [typeof FIRE, number];
  e.fill(96, 74, 4, 12, IRON, (x, y) => {
    if (x === 96 || x === 99 || y === 74 || y === 85) return { of: SILVERY, tone: 0.95, nx: x === 96 ? -0.5 : 0.4 };
    if (heat === 3 && (y === 78 || (y === 79 && x === 98))) return { of: SILVERY, tone: 0.1 };
    return 85 - y <= level ? { of: hot, glow: shine + (x === 97 ? 0.15 : 0) } : { tone: 0.06 };
  });

  // What the moon sends in, and what the draft does with it.
  e.cast('cool', (x, y) => {
    if (y < 60) return 0;
    const [mid, half] = [84 + (y - 60) * 0.55, 12 + (y - 60) * 0.28];
    const k = 1 - Math.abs(x - mid) / half;
    return k <= 0 ? 0 : ease(0, 0.5, k) * (y >= FLOOR ? 0.6 : 0.12) * (Math.abs(x - mid) < 1.5 ? 0.3 : 1);
  });
  lamps.push({ x: 84, y: 34, z: 20, reach: 40, power: 0.5, hue: 'cool' });
  e.veil((_, y) => mix(0.55, 1, ease(-10, 30, y)));
  return e.light(lamps, { cool: 0.38 }, part);
}

export const image = paint({});
const cabinetOpen = paint({ cabinet: true }, [256, 48, 48, 56]);
export const canvases = { cabinetOpen: canvas(cabinetOpen) };
export const parts = {
  cabinetOpen,
  bowlFire: paint({ fire: true }, [48, 64, 40, 24]),
  gauges: [0, 1, 2, 3, 4].map((heat) => paint({ heat }, [88, 72, 24, 16])),
};
