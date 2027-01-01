/** The relics, painted small, each in the place where it waits: the lectern, the chest and the cabinet. */
import type { Image } from '../../../format/types.ts';
import type { Canvas } from '../../canvas.ts';
import { type Lamp, BRASS, CLOTH_RED, Easel, FIRE, IRON, LIVING, NIGHT, OAK, PANES, PAPER, chance } from '../easel.ts';
import { canvases as belfry } from '../rooms/belfry.ts';
import { canvases as nave } from '../rooms/nave.ts';
import { flame } from '../rooms/stone.ts';
import { canvases as scriptorium } from '../rooms/scriptorium.ts';

/** Paints something 24 pixels across that stands on row `foot`, and says what light it gives, if any. */
type Draw = (e: Easel, foot: number) => Lamp | void;
/** Each thing on its place, which is a whole number of tiles: `at` is where in it the thing's own 24 pixels begin, in the canvas's double-wide ones. */
const each = (place: () => Canvas, foot: number, draws: Record<string, Draw>, at = 0): Record<string, Image> =>
  Object.fromEntries(Object.entries(draws).map(([id, draw]) => {
    const all = place();
    const e = new Easel(24, all.h);
    const own = draw(e, foot);
    return [id, all.stamp(e.figure([{ x: 3, y: foot - 16, z: 18, reach: 26, power: 0.42 }, ...(own ? [own] : [])], { cool: 0.16, warm: 0.14 }), at, 0).toImage()];
  }));

/** On the Keeper's lectern. */
export const onLectern = each(() => nave.lecternClear.cut(0, 0, 16, 24), 21, {
  starKey: (e, y) => {
    // Holes all through the bow, so that it throws stars.
    e.fill(7, y - 18, 11, 11, BRASS, (i, j) => {
      const [dx, dy] = [i - 12, j - y + 13];
      const d = Math.hypot(dx, dy);
      const a = ((Math.atan2(dy, dx) + Math.PI / 2 + Math.PI * 4) % ((Math.PI * 2) / 7)) / ((Math.PI * 2) / 7);
      if (d > 2.6 + 2.8 * Math.abs(a - 0.5) * 2) return null;
      return d < 1.2 || (d > 2 && d < 3 && a > 0.4 && a < 0.6) ? { of: NIGHT, glow: 0.05 } : { tone: 1, nx: dx / 6, ny: dy / 6 };
    });
    e.stroke([[12, y - 9], [12, y]], 2, BRASS, 0.95).block(13, y - 2, 4, 2, BRASS, 1).block(13, y - 5, 3, 2, BRASS, 0.9);
  },
  waxSignet: (e, y) => {
    e.lathe(12, y - 15, 8, (t) => 3.4 - 2.2 * Math.sin(t * 2.8), OAK, 1);
    e.thing(() => e.lathe(12, y - 7, 7, (t) => 5 + 1.6 * Math.sin(t * 3), CLOTH_RED, (u, r) => (r === 3 && Math.floor((u + 1) * 4) % 2 ? 0.5 : 1)), { shadow: 1 });
  },
  sunCandle: (e, y) => {
    e.lathe(12, y - 2, 3, () => 6, BRASS, 0.9).lathe(12, y - 12, 10, () => 2.6, PAPER, (_, r) => (r % 4 === 1 ? 0.75 : 1));
    for (const [x, k] of [[9, 6], [15, 4]]) e.stroke([[x, y - 11], [x, y - 11 + k]], 1, PAPER, 1);
    flame(e, 12, y - 13, 8, 2, FIRE, 4);
    return { x: 12, y: y - 15, z: 8, reach: 12, power: 0.5 };
  },
  emberLamp: (e, y) => {
    e.stroke([[9, y - 14], [10, y - 18], [14, y - 18], [15, y - 14]], 1, BRASS, 0.9);
    e.lathe(12, y - 14, 3, (_, r) => [2, 4, 5.5][r], BRASS, 0.95).lathe(12, y - 2, 3, (_, r) => 5 + r * 0.7, BRASS, 0.9);
    e.fill(7, y - 11, 11, 9, BRASS, (i, j) => (i === 7 || i === 17 || i === 12 ? { tone: 0.8 } : { of: FIRE, glow: Math.max(0.12, 1 - Math.hypot((i - 12) / 5, (j - y + 4) / 6) * 0.75) }));
    return { x: 12, y: y - 5, z: 8, reach: 12, power: 0.35 };
  },
}, 2);

const relics: Record<string, Draw> = {
  amberDrop: (e, y) => {
    e.fill(7, y - 13, 11, 13, FIRE, (i, j) => {
      const v = (j - y + 13) / 12;
      const half = 4.8 * Math.sin(Math.min(1, v * 0.86 + 0.06) * Math.PI) ** 0.75 * (0.55 + v * 0.5);
      if (Math.abs(i - 12) > half) return null;
      const gnat = Math.hypot(i - 13, j - y + 5) < 1.3;
      return { glow: gnat ? 0.05 : Math.hypot(i - 10, j - y + 7) < 1.3 ? 0.98 : 0.46 + v * 0.3 - Math.abs(i - 11) * 0.03 };
    });
  },
  incense: (e, y) => {
    e.lathe(12, y - 5, 5, (t) => 6 - t * 2, BRASS, 0.9);
    for (const [x, t] of [[10, 8], [12, 11], [14, 10]]) e.stroke([[12, y - 5], [x + (x - 12), y - 2 - t]], 1, OAK, 1.1).dab(x + (x - 12), y - 2 - t, FIRE, { glow: 0.7 });
  },
  petal: (e, y) => {
    e.fill(5, y - 9, 15, 9, PAPER, (i, j) => {
      const [u, v] = [(i - 12) / 7, (j - y + 4.5) / 4.5];
      if (Math.hypot(u, v + u * 0.4) > 1) return null;
      return { of: LIVING, glow: 0.98 - Math.abs(v) * 0.25 - (Math.abs(v + u * 0.3) < 0.12 ? 0.3 : 0) - Math.max(0, u) * 0.25 };
    });
  },
  songLeaf: (e, y) => {
    e.shape([[6, y - 13], [17, y - 14], [18, y], [7, y]], PAPER, (i, j) => {
      const staff = (j - y + 20) % 5 === 0;
      const note = [[9, 11], [11, 9], [13, 10], [15, 8]].some(([a, b]) => i === a && (j === y - b || j === y - b - 1));
      const bird = (j === y - 2 && (i === 14 || i === 16)) || (j === y - 1 && i === 15);
      return { tone: note || bird ? 0.05 : staff && i > 7 && i < 17 ? 0.5 : 0.95 };
    });
  },
  dewJar: (e, y) => {
    e.fill(7, y - 11, 11, 11, LIVING, (i, j) => {
      const half = j < y - 9 ? 3.5 : 5;
      if (Math.abs(i - 12) > half) return null;
      const dew = j > y - 5;
      return { glow: Math.abs(i - 12) > half - 1 || j === y - 1 ? 0.45 : i === 9 ? 1 : dew ? 0.72 + chance(i, j, 2) * 0.2 : 0.3 };
    });
    e.lathe(12, y - 13, 3, () => 3.4, OAK, 1.1).fill(10, y - 8, 5, 3, PAPER, () => ({ tone: 1 }));
  },
  foldLantern: (e, y) => {
    e.lathe(12, y - 10, 9, (_, r) => (r % 2 ? 5 : 6.2), PAPER, (_, r) => (r % 2 ? 0.55 : 1.05));
    e.lathe(12, y - 12, 2, () => 3.5, OAK, 1).lathe(12, y - 1, 1, () => 3.5, OAK, 1);
    e.stroke([[10, y - 13], [12, y - 15], [14, y - 13]], 1, IRON, 1);
  },
  whorlShell: (e, y) => {
    e.fill(5, y - 11, 15, 11, PANES[3], (i, j) => {
      const [dx, dy] = [i - 11, j - y + 5.5];
      const d = Math.hypot(dx / 1.15, dy);
      const lip = i > 14 && j > y - 6 && i < 19 && j < y - 0.5 + (i - 19) * 0.2;
      if (d > 5.2 && !lip) return null;
      const spiral = (d / 1.9 - Math.atan2(dy, dx) / (Math.PI * 2) + 4) % 1;
      return { glow: lip && d > 4 ? 0.95 : spiral < 0.22 ? 0.28 : 0.68 + spiral * 0.25 - dx * 0.02 };
    });
  },
  musicBox: (e, y) => {
    e.block(6, y - 8, 12, 8, OAK, (i, j) => (j === 3 || i % 5 === 1 ? 0.7 : 1.1)).block(5, y - 10, 14, 3, OAK, 1.2);
    e.fill(8, y - 5, 8, 3, BRASS, (i, j) => ({ tone: (i + j) % 2 ? 1.1 : 0.4 }));
    e.stroke([[18, y - 4], [20, y - 4], [20, y - 8]], 1, BRASS, 1.1);
  },
  glassDrop: (e, y) => {
    e.stroke([[12, y - 15], [12, y - 11]], 1, PAPER, 1);
    e.fill(7, y - 11, 11, 11, LIVING, (i, j) => {
      const v = (j - y + 11) / 10;
      const half = 4.4 * Math.sin(Math.min(1, v * 0.8 + 0.06) * Math.PI) ** 0.7 * (0.45 + v * 0.6);
      return Math.abs(i - 12) > half ? null : { glow: i < 11 && v > 0.4 && v < 0.75 ? 1 : 0.5 + (i - 12) * 0.05 + v * 0.1 };
    });
  },
};

/** Down inside the belfry chest. */
export const inChest = each(() => belfry.chestOpen.cut(4, 16, 12, 16), 14, relics);
/** On the cabinet's top shelf. */
export const inCabinet = each(() => scriptorium.cabinetOpen.cut(4, 8, 12, 16), 15, relics);
