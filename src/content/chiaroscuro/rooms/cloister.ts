/** The cloister: 480 by 136. An open court with half its arcade standing, and the west front of the abbey. */
import { type Lamp, type Part, BRONZE, Easel, FIRE, IRON, LEAF, OAK, PALE_STONE, STONE, chance, cloud, ease, mix } from '../easel.ts';
import { type Mood, evening, grass, ivy, opening, passage, pier, planks, plinth, sconce, sea, wall, within } from './stone.ts';

const FLOOR = 100;

/** Under a moon that won't set, or with morning on its way, or here. */
function courtyard(mood: Mood, part?: Part) {
  const e = new Easel(480, 136, part);
  const lamps: Lamp[] = [];
  const night = mood === 'evening';
  evening(e, 92, night ? { moon: [64, 24, 13], mood } : { sun: mood === 'morning' ? [244, 62, 13] : undefined, mood });
  sea(e, 82, 94, night ? 64 : 244, mood === 'morning' ? 1.5 : 1);
  // A headland, and the road going down to town.
  e.fill(0, 66, 300, 30, LEAF, (x, y) => (y > 90 - 13 * Math.exp(-(((x - 4) / 46) ** 2)) - 9 * Math.exp(-(((x - 190) / 40) ** 2)) - cloud(x / 5, 2, 3) * 3 ? { tone: 0.22 } : null));
  for (const [x, y] of [[14, 84], [20, 86], [25, 83], [33, 87]]) e.dab(x, y, FIRE, { glow: 0.7 });

  grass(e, 96, { tone: 0.6, path: (x, y) => 1 - Math.abs(y - 117 - Math.sin(x / 60) * 3) / (10 + Math.max(0, x - 290) / 9) });

  // What's left of the arcade. It was whole once, and nobody can agree when.
  const arches = [-4, 40, 84, 128, 172, 216, 260, 304];
  const top = (x: number) => 47 + Math.round(4 * cloud(x / 7, 3, 12) + (x > 176 && x < 262 ? 30 * Math.sin(((x - 176) / 86) * Math.PI) ** 0.4 * (0.75 + 0.35 * cloud(x / 5, 9, 2)) : 0));
  e.thing(() => {
    e.fill(0, 40, 300, 58, STONE, (x, y) => {
      if (y < top(x) || y > 91) return null;
      const k = arches.findIndex((a, i) => x >= a && x < (arches[i + 1] ?? 999));
      const cx = arches[k] + 22;
      const d = within(cx, 72, 18, 20)(x, y);
      // Each arch holds two small ones and a round light.
      if (d > 2) {
        const small = Math.max(within(cx - 8, 76, 6.5, 9)(x, y), within(cx + 8, 76, 6.5, 9)(x, y), 4.2 - Math.hypot(x - cx, y - 62));
        if (small > 0) return null;
        return { tone: small > -1 ? 1.05 : 0.7, nx: small > -1 ? (x < cx ? -0.4 : 0.4) : 0, ny: -0.2 };
      }
      if (d > -3) return { tone: d > 0 ? 0.55 : 0.95, nx: (x < cx ? 1 : -1) * 0.5, ny: -0.3 };
      const r = Math.floor((y - 40) / 7);
      if ((y - 40) % 7 === 0 || (x + r * 9) % 17 === 0) return { tone: 0.25 };
      return { tone: 0.62 + 0.3 * chance(Math.floor((x + r * 9) / 17), r, 3), ny: y - top(x) < 2 ? -0.9 : 0, nx: (cloud(x / 3, y / 3, 4) - 0.5) * 0.6 };
    });
    // The low wall they stand on.
    e.fill(0, 90, 300, 9, STONE, (x, y) => ({ tone: y === 90 ? 1.1 : (x + (y > 94 ? 9 : 0)) % 22 === 0 || y === 94 ? 0.25 : 0.6 + 0.2 * cloud(x / 4, y / 2, 5), ny: y < 92 ? -0.8 : 0 }));
  }, { shadow: 1, edge: 0.55 });
  ivy(e, 0, 44, 300, 56, (x, y) => 0.24 + 0.34 * ease(150, 190, x) * (1 - ease(250, 300, x)) * ease(40, 90, y) + 0.3 * ease(88, 99, y) + 0.25 * (1 - ease(0, 30, x)));

  // The west front.
  e.thing(() => {
    wall(e, 292, 0, 188, FLOOR, { tone: 0.56, salt: 30 });
    plinth(e, 292, 188, FLOOR, 0.6);
    // A string course, and the sill of something much bigger above.
    e.block(292, 20, 138, 3, STONE, 0.9);
  }, { dx: -6, dy: 2, shadow: 0.6 });
  // Blind arcading over the door.
  for (let x = 302; x < 372; x += 12) opening(e, { cx: x + 1, foot: 18, top: 2, half: 3, rise: 5, trim: 2, tone: 0.75 }, () => ({ tone: 0.18 }));
  opening(e, { cx: 332, foot: FLOOR, top: 44, half: 20, rise: 28, trim: 11, tone: 0.9 }, (x, y, d) => {
    // Doors of old oak, strapped with iron. One stands open.
    if (x > 333) return passage(338, FLOOR, 13)(x, y, d);
    if (Math.abs(y - 66) < 2 || Math.abs(y - 88) < 2) return { of: IRON, tone: (x % 5 === 2 ? 1.2 : 0.8), ny: -0.3 };
    if (x === 333) return { of: OAK, tone: 1, nx: 0.5 };
    return { of: OAK, tone: planks(5, 0.72, 2)(x, y) * (d < 2 ? 0.5 : 1) };
  });
  // The garden is behind an iron gate, and something in there is alight.
  opening(e, { cx: 408, foot: FLOOR, top: 52, half: 15, rise: 19, trim: 6, tone: 0.75 }, (x, y, d) => {
    if ((x - 408 + 120) % 5 === 0 || (y > 68 && y < 71) || (y > 90 && y < 92)) return { of: IRON, tone: 0.95, nx: -0.4, ny: -0.3 };
    if (d < 1.5) return { of: IRON, tone: 0.7 };
    const deep = ease(56, 100, y);
    const leaves = billow2(x, y);
    return y > 92 ? { of: LEAF, tone: 0.9, ny: -0.3 } : { of: LEAF, glow: Math.min(0.7, 0.1 + leaves * 0.42 * deep + (Math.hypot(x - 411, (y - 82) * 1.2) < 4 ? 0.5 : 0)) };
  });
  // The foot of the bell tower, and its stair.
  e.thing(() => {
    wall(e, 432, 0, 48, FLOOR + 2, { tone: 0.64, salt: 44 });
    plinth(e, 430, 50, FLOOR + 3, 0.7);
  }, { dx: -6, dy: 0, shadow: 0.45 });
  opening(e, { cx: 456, foot: FLOOR + 2, top: 32, half: 13, rise: 18, trim: 6, tone: 0.8 }, passage(456, FLOOR + 2, 13, 'up'));
  e.thing(() => e.lathe(456, 11, 12, (t, r) => (r < 2 ? 3 + r * 2 : 5.4 - Math.abs(t - 0.5)), IRON, 0.8), { dx: 2, dy: 3 });
  e.round(456, 18, 3, 3, FIRE, 1, (d) => 1.05 - d * 0.4);
  lamps.push({ x: 456, y: 20, z: 12, reach: 28, power: night ? 0.75 : 0.4 });
  pier(e, 385, FLOOR + 2, 24, { half: 6, tone: 0.72 });
  pier(e, 299, FLOOR + 2, 24, { half: 7, tone: 0.8 });
  ivy(e, 292, 40, 188, 62, (x, y) => (within(408, 71, 18, 22)(x, y) > 0 ? 0 : 0.1 + 0.55 * ease(378, 394, x) * (1 - ease(424, 440, x)) * (1 - ease(20, 62, Math.abs(y - 42)))) + 0.25 * ease(90, 101, y));

  // ---- Things standing about in the grass ----

  // The milestone on the road, with a little sun scratched on it.
  e.shadow(27, 105, 17, 4, 0.35);
  e.thing(() => {
    e.fill(12, 81, 23, 24, PALE_STONE, (x, y) => {
      const d = within(23, 92, 10, 10)(x, y) - cloud(y / 3, 1, 9);
      if (d < 0) return null;
      const sun = Math.hypot(x - 23, y - 88);
      const ray = sun > 3.4 && sun < 5.6 && Math.floor((Math.atan2(y - 88, x - 23) * 8) / Math.PI + 16) % 2 === 0;
      const words = y > 94 && y < 102 && (y - 94) % 3 === 0 && Math.abs(x - 23) < 7 && chance(x, y, 3) > 0.25;
      return { tone: Math.abs(sun - 2.4) < 0.7 || ray || words ? 0.3 : 0.72 * mix(0.75, 1.15, cloud(x / 4, y / 4, 8)), nx: d < 2 ? (x < 23 ? -0.7 : 0.7) : 0, ny: d < 2 && y < 90 ? -0.6 : 0 };
    });
  }, { dx: 4, dy: 3 });
  ivy(e, 8, 92, 30, 14, (_, y) => 0.15 + 0.55 * ease(94, 105, y), 72);

  // The sundial. Moss has started on the numbers.
  e.shadow(112, 105, 22, 4, 0.35);
  e.thing(() => {
    e.lathe(108, 72, 31, (t, r) => (r < 2 ? 8 : r < 4 ? 6 : r > 28 ? 11 : r > 25 ? 9 : 4.5 + 1.6 * Math.sin(t * Math.PI)), PALE_STONE, (u, r) => 0.72 * (r === 3 || r === 25 ? 0.5 : 1) * mix(0.72, 1.12, cloud(u * 4, r / 4, 3)));
    e.fill(94, 66, 29, 8, PALE_STONE, (x, y) => {
      const d = Math.hypot((x - 108) / 13.5, (y - 69) / 3.3);
      if (d > 1) return y < 73 && y > 69 && Math.abs(x - 108) < 13 ? { tone: 0.5, ny: 0.3 } : null;
      const mark = d > 0.66 && d < 0.9 && Math.floor((Math.atan2((y - 69) * 4, x - 108) * 6) / Math.PI + 12) % 2 === 0;
      return mark ? { of: LEAF, tone: 0.75, ny: -0.6 } : { tone: 1, ny: -0.75 };
    });
    e.shape([[108, 70], [119, 61], [119, 69]], BRONZE, (x, y) => ({ tone: 0.9, nx: -0.5, ny: y < 65 + (119 - x) * 0.6 ? -0.5 : 0 }));
  }, { dx: 5, dy: 3 });

  // Two little bronze bells on a post.
  e.shadow(178, 105, 13, 3, 0.4);
  e.thing(() => {
    e.fill(173, 50, 5, 54, OAK, (x, y) => ({ tone: planks(6, 0.8, 5)(x - 172, y), nx: (x - 175) / 2.6 }));
    e.stroke([[162, 57], [168, 52], [175, 50], [183, 52], [189, 57]], 3, OAK, 0.85);
    e.stroke([[175, 66], [167, 54]], 2, OAK, 0.7).stroke([[176, 66], [184, 54]], 2, OAK, 0.7);
    e.lathe(175, 46, 5, (_, r) => [1, 2, 3, 3, 2][r], BRONZE, 0.9);
    e.block(170, 100, 11, 5, STONE, 0.7);
  }, { dx: 4, dy: 3 });
  for (const [x, y, s] of [[164, 58, 1], [187, 58, 0.85]] as const) e.thing(() => {
    e.stroke([[x, y - 3], [x, y]], 1, IRON, 0.7);
    e.lathe(x, y, Math.round(10 * s), (t) => (t < 0.15 ? 2 : 2.6 + 3.1 * t ** 2.4) * s, BRONZE, (_, r) => (r === Math.round(10 * s) - 2 ? 0.5 : 0.95));
    e.dab(x, y + 10 * s, IRON, { tone: 0.9 });
  }, { dx: 2, dy: 3, shadow: 0.7 });
  e.stroke([[164, 68], [165, 76], [163, 84]], 1, OAK, 0.9);

  // The fountain, dry since before anybody came here.
  e.shadow(246, 106, 46, 5, 0.35);
  e.thing(() => {
    e.fill(208, 84, 73, 21, PALE_STONE, (x, y) => {
      const u = (x - 244) / 36;
      if (Math.abs(u) > 1) return null;
      const lip = 90 + 5 * Math.sqrt(1 - u * u);
      const back = 90 - 4.5 * Math.sqrt(1 - u * u);
      if (y < back) return null;
      if (y <= lip) { const d = Math.hypot(u, (y - 90) / (y < 90 ? 4.5 : 5)); return d > 0.86 ? { tone: 1, ny: -0.8 } : { of: LEAF, tone: 0.1 + 0.4 * (d ** 3) * cloud(x / 3, y, 6), ny: -0.2 }; }
      const foot = 99 + 5 * Math.sqrt(1 - u * u);
      if (y > foot) return null;
      const a = Math.asin(u) * 5.1;
      const rib = Math.abs(a - Math.round(a));
      return { tone: (rib < 0.07 ? 0.3 : 0.72) * (y > foot - 2 ? 1.15 : y < lip + 2 ? 1.1 : mix(0.65, 1, cloud(x / 4, y / 4, 7))), nx: u * 0.9, ny: y < lip + 2 ? -0.4 : 0.1 };
    });
    e.lathe(244, 69, 22, (t, r) => (r > 18 ? 6 : 3 + Math.sin(t * 7) * 1.3), PALE_STONE, 0.75);
    e.lathe(244, 63, 7, (t) => 15 * (1 - t * t * 0.82), PALE_STONE, (u, r) => (r === 0 ? 1.1 : r === 1 ? 0.45 : 0.75 + 0.15 * cloud(u * 9, r, 2)));
    e.lathe(244, 52, 12, (t, r) => (r < 4 ? 2 + r * 0.5 : r < 6 ? 2 : 3 + t), PALE_STONE, 0.85);
  }, { dx: 6, dy: 2 });
  ivy(e, 206, 62, 78, 44, (x, y) => 0.14 + 0.4 * ease(94, 105, y) + 0.3 * (1 - ease(0, 9, Math.hypot(x - 252, y - 70))), 77);

  if (night) lamps.push(sconce(e, 306, 62), sconce(e, 362, 62));
  else { sconce(e, 306, 62); sconce(e, 362, 62); }
  lamps.push({ x: 411, y: 84, z: 16, reach: 20, power: night ? 0.45 : 0.1 });
  if (!night) lamps.push({ x: 244, y: 66, z: 60, reach: 130, power: mood === 'morning' ? 0.85 : 0.35 });
  e.cast('cool', (x, y) => (night ? 0.3 * Math.max(0, 1 - Math.hypot((x - 90) / 1.5, (y - 24) * 1.2) / 170) * (x < 292 ? 1 : 0) * (y > 44 ? 1 : 0) : 0));
  return e.light(lamps, { evening: { cool: 0.5 }, 'first light': { cool: 0.4, warm: 0.12 }, morning: { cool: 0.24, warm: 0.42 } }[mood], part);
}
const billow2 = (x: number, y: number): number => cloud(x / 3, y / 3, 90) * 0.6 + cloud(x / 1.4, y / 1.4, 91) * 0.4;

export const image = courtyard('evening');
/** As much of it as the camera sees from the left. */
export const parts = { daybreak: (['first light', 'morning'] as const).map((m) => courtyard(m, [0, 0, 320, 136])) };
