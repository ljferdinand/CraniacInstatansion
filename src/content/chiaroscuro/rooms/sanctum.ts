/** The sanctum: 320 by 136. A vault under the nave, a mirror as tall as the wall, and the morning in front of it, in two pieces. */
import type { Image } from '../../../format/types.ts';
import { type Lamp, type Part, BRASS, Easel, FIRE, LIVING, PALE_STONE, PANES, SEA, SILVERY, chance, cloud, crop, ease, mix } from '../easel.ts';
import { arcade, flags, flame, opening, passage, pier, plinth, wall } from './stone.ts';

const FLOOR = 100;
const [CX, CY] = [176, 54];

/** One half of a tall six-sided crystal: `side` is which, `dx` and `tilt` how far it has drifted from the other. */
function half(e: Easel, side: -1 | 1, dx: number, dy: number, tilt: number, seam = 1.6): void {
  e.fill(CX - 32, CY - 29, 65, 59, LIVING, (px, py) => {
    const [x0, y0] = [px - CX - dx, py - CY - dy];
    const [x, y] = [x0 * Math.cos(tilt) + y0 * Math.sin(tilt), y0 * Math.cos(tilt) - x0 * Math.sin(tilt)];
    const wide = Math.abs(y) > 13 ? (26 - Math.abs(y)) * 0.92 : 12;
    const split = Math.sin(y * 0.9) * 1.3 + Math.sin(y * 0.37 + 1) * 1.6;
    if (Math.abs(y) > 26 || Math.abs(x) > wide || (x - split) * side < 0) return null;
    // Facets, and along the break, something much brighter.
    const u = x / wide;
    const facet = u < -0.42 ? 0.7 : u < 0.36 ? 0.9 : 0.54;
    const broken = Math.abs(x - split) < seam ? 1 : 0;
    const top = y < -13 ? 0.1 : y > 13 ? -0.16 : 0;
    return { glow: Math.min(1, Math.max(broken, facet + top - 0.14 * cloud(x / 3, y / 4, 6))) };
  });
}

function paint({ light = false, hung = false, mended = false }, part?: Part) {
  const e = new Easel(320, 136, part);
  const lamps: Lamp[] = [];
  wall(e, 0, 0, 320, FLOOR, { tone: 0.56, salt: 110 });
  plinth(e, 0, 320, FLOOR);
  flags(e, FLOOR, { vx: 176, shine: 0.6, salt: 111, tone: 0.6 });
  arcade(e, [58, 294], 46, 66, 0.7);
  arcade(e, [-30, 58], 46, 40);
  opening(e, { cx: 22, foot: FLOOR, top: 40, half: 15, rise: 20, trim: 7 }, passage(22, FLOOR, 15, 'up'));

  // The mirror, in a frame of seven little panes and a great deal of tarnished silver.
  e.thing(() => e.fill(108, 2, 138, 98, SILVERY, (x, y) => {
    const d = Math.hypot((x - CX) / 62, (y - CY + 3) / 47);
    if (d > 1.06) return null;
    const a = Math.atan2(y - CY + 3, x - CX);
    if (d > 0.9) {
      const k = ((a + Math.PI / 2) / (Math.PI * 2)) * 7 + 14;
      const at = Math.abs(k - Math.round(k)) * (Math.PI * 2 / 7) * 54;
      if (at < 4 && Math.abs(d - 0.98) < 0.052) return light ? { of: PANES[Math.round(k) % 7], glow: 0.45 + 0.3 * cloud(x / 2, y / 2, 3) } : { tone: 0.1 };
      if (at < 6) return { tone: 0.9, ny: -0.3 };
      const ring = ((d - 0.9) / 0.16) * 2 - 1;
      const leaf = Math.sin(a * 60 + ring * 3) > 0.2;
      return { tone: (leaf ? 0.9 : 0.5) * (Math.abs(ring) > 0.8 ? 1.1 : 1), nx: Math.cos(a) * ring * 0.8, ny: Math.sin(a) * ring * 0.8 };
    }
    if (!light) return { tone: 0.05 };
    // The glass: the light again and again, smaller and bluer, and the piers going back into the dark.
    const far = Math.hypot((x - CX) / 30, (y - CY) / 30);
    const echo = Math.abs(Math.sin(far * 5.5)) ** 6 * 0.09;
    const pier = (Math.abs(Math.abs(x - CX) - 44) < 3 || Math.abs(Math.abs(x - CX) - 33) < 1.6) && y > 26 ? -0.1 : 0;
    // A floor in there too, and a long way back, somebody's candle.
    const floor = y > 82 ? 0.08 * (1 - Math.abs(x - CX) / 50) + ((y - 82) % 5 === 0 ? -0.05 : 0) : 0;
    if (Math.hypot(x - 222, y - 66) < 1.2) return { of: FIRE, glow: 0.7 };
    return { of: LIVING, glow: floor + Math.max(0.03, 0.34 * Math.exp(-far * 1.1) + 0.07 + echo + pier + 0.05 * (cloud(x / 9, y / 9, 7) - 0.5)) };
  }), { dx: 5, dy: 4 });
  for (const x of [58, 294]) pier(e, x, FLOOR + 3, 40, { half: 10, tone: 0.8 });

  // The pedestal. The hollow in the top is black from old fires.
  e.shadow(118, 105, 20, 4, 0.35);
  e.thing(() => {
    e.lathe(116, 78, 26, (t, r) => (r < 2 ? 9 : r < 4 ? 7 : r > 22 ? 11 : r > 20 ? 9 : 5.5 + Math.sin(t * 3.1)), PALE_STONE, (u, r) => 0.74 * (r === 3 || r === 21 ? 0.5 : Math.abs(Math.sin(Math.asin(u) * 4)) < 0.25 ? 0.6 : 1));
    e.fill(104, 72, 25, 7, PALE_STONE, (x, y) => { const d = Math.hypot((x - 116) / 12, (y - 75) / 3); return d > 1 ? (y > 75 && y < 78 && Math.abs(x - 116) < 12 ? { tone: 0.55 } : null) : d < 0.6 ? { tone: 0.08 } : { tone: 1, ny: -0.7 }; });
  }, { dx: 4, dy: 2 });
  if (hung) {
    flame(e, 116, 77, 20, 5.5, undefined, 21);
    lamps.push({ x: 116, y: 64, z: 16, reach: 20, power: 0.26 });
  }

  // The well. You can hear things in it.
  e.fill(252, 86, 64, 24, PALE_STONE, (x, y) => {
    const d = Math.hypot((x - 284) / 30, (y - 97) / 9);
    if (d > 1) return d < 1.1 ? { tone: 0.3, ny: -0.5 } : null;
    const a = (Math.atan2((y - 97) * 3.3, x - 284) * 9) / Math.PI;
    if (d > 0.72) return { tone: Math.abs(a - Math.round(a)) < 0.06 ? 0.3 : 0.85 * (0.85 + 0.25 * chance(Math.round(a + 0.5), 1, 3)), ny: -0.7 };
    if (y < 97 && d > 0.45) return { tone: 0.34 * ((x + y * 3) % 9 === 0 ? 0.5 : 1), ny: 0.3 };
    const ring = Math.abs((d * 9) % 3 - 1.5) < 0.3;
    return { of: SEA, glow: light ? (ring ? 0.42 : 0.14) : 0.04 };
  });

  if (light) {
    if (mended) {
      // Whole again. You can see the stitches, if you know where to look.
      half(e, -1, 0, 0, 0, 0.6);
      half(e, 1, 0, 0, 0, 0.6);
      for (let y = -20; y <= 20; y += 4) e.stroke([[CX - 3 + Math.sin(y * 0.9) * 1.3, CY + y], [CX + 3 + Math.sin(y * 0.9) * 1.3, CY + y + 1]], 1, BRASS, 1, () => 0.66);
    } else {
      half(e, -1, -5, 1, -0.15);
      half(e, 1, 5, -1, 0.12);
      for (const [x, y] of [[-1, -24], [2, -14], [0, -3], [-2, 9], [1, 19], [14, 22], [-17, -20], [19, -15], [-15, 24]]) e.dab(CX + x, CY + y, LIVING, { glow: 0.95 });
    }
    lamps.push({ x: CX, y: CY + 6, z: 34, reach: mended ? 90 : 84, power: mended ? 0.8 : 1, hue: mended ? 'warm' : 'cool' });
    e.cast('cool', (x, y) => (y >= FLOOR ? 0.34 * Math.max(0, 1 - Math.abs(x - CX) / (34 + (y - FLOOR) * 1.6)) : 0));
  }
  // The last of the light from the stair.
  lamps.push({ x: 24, y: 66, z: 26, reach: 26, power: 0.55, hue: 'cool' });
  e.veil((_, y) => mix(0.6, 1, ease(-10, 34, y)));
  return e.light(lamps, { cool: light ? 0.27 : 0.035 }, part);
}

const dark = paint({});
// Light spreads from the middle of the room, and hasn't much to say by the time it gets to the stair.
const lit: Image = paint({ light: true }).map((row, y) => [...row].map((c, x) => (chance(x, y, 1) * 0.5 + (((x ^ y) & 1) + 0.5) / 4 < (x - 46) / 26 ? c : dark[y][x])).join(''));
/** What's in there before there's a flame: nothing much, and a feeling about it. */
export const image = dark;
export const parts = {
  dark: crop(dark, 48, 0, 272, 136),
  lit: crop(lit, 48, 0, 272, 136),
  hung: paint({ light: true, hung: true }, [96, 56, 40, 24]),
  mended: paint({ light: true, mended: true }, [136, 24, 80, 56]),
};
