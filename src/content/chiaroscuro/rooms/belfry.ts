/** The belfry: 320 by 136. A cracked bell, a harp the wind plays, a chest somebody carried up all those stairs, and the whole sea. */
import { type Lamp, type Part, BRASS, BRONZE, Easel, IRON, OAK, PALE_STONE, PAPER, SILVERY, SLATE, STONE, canvas, chance, cloud, mix } from '../easel.ts';
import { evening, flags, flame, ivy, opening, passage, pier, planks, sea, wall } from './stone.ts';

const FLOOR = 100;

function paint(open: boolean, part?: Part) {
  const e = new Easel(320, 136, part);
  const lamps: Lamp[] = [];
  evening(e, 72, { moon: [203, 33, 11], salt: 3 });
  sea(e, 70, FLOOR, 203);
  flags(e, FLOOR, { vx: 160, shine: 0.25, salt: 33, tone: 0.72 });

  // The parapet: fat stone balusters under a worn rail.
  e.thing(() => {
    e.fill(40, 77, 280, 6, PALE_STONE, (x, y) => ({ tone: (x + 9) % 46 === 0 ? 0.35 : (y === 77 ? 1.1 : y === 82 ? 0.45 : 0.78) * mix(0.8, 1.12, cloud(x / 6, y / 2, 4)), ny: y < 79 ? -0.8 : 0.2 }));
    for (let x = 48; x < 320; x += 12) e.lathe(x, 83, 14, (t, r) => (r < 2 || r > 11 ? 4 : 1.8 + 2.1 * Math.sin(Math.min(1, t * 1.15) * Math.PI)), PALE_STONE, 0.72);
    e.block(40, 96, 280, 6, PALE_STONE, (x) => ((x + 4) % 31 === 0 ? 0.35 : 0.7));
  }, { edge: 0.4, dx: 3, dy: 1, shadow: 0.7 });

  // Two open arches stand on a pier apiece, and the roof goes up into the dark.
  e.thing(() => {
    wall(e, 0, 0, 44, FLOOR + 1, { tone: 0.6, salt: 52 });
  }, { dx: 5, dy: 2, shadow: 0.6 });
  pier(e, 306, FLOOR + 3, 16, { half: 9, tone: 0.8 });
  opening(e, { cx: 20, foot: FLOOR + 1, top: 46, half: 13, rise: 18, trim: 6 }, passage(20, FLOOR + 1, 13, 'steps'));
  ivy(e, 0, 60, 46, 44, (x, y) => (Math.abs(x - 20) < 18 && y > 46 ? 0 : 0.34), 73);

  // Roof timbers, pegged together by somebody who meant them to stay.
  e.thing(() => {
    e.fill(0, 0, 320, 6, OAK, (x, y) => ({ tone: planks(8, 0.5, 6, true)(x, y), ny: y > 4 ? 0.6 : 0 }));
    for (const [a, b] of [[52, 92], [292, 250]]) e.stroke([[a, 34], [b, 9]], 6, OAK, (t, u) => 0.66 * mix(0.7, 1.1, cloud(u * 2, t * 9, 4)));
    e.fill(44, 7, 252, 9, OAK, (x, y) => ({ tone: y === 7 ? 1.05 : y === 15 ? 0.4 : mix(0.5, 0.95, cloud(x / 18, y * 1.1, 7)) * ((x + 11) % 62 < 2 ? 0.5 : 1), ny: y < 9 ? -0.6 : y > 13 ? 0.6 : 0 }));
    for (const x of [56, 100, 220, 276]) e.round(x, 11, 1.5, 1.5, IRON, 0.9);
  }, { dx: 0, dy: 6, shadow: 0.6 });

  // The great bell, and the crack the storm left down its side.
  e.thing(() => {
    e.block(146, 13, 28, 7, OAK, 0.75, 2);
    for (const x of [150, 168]) e.fill(x, 12, 3, 9, IRON, (i) => ({ tone: 0.9, nx: (i - x - 1) * 0.6 }));
    e.lathe(160, 18, 4, (_, r) => 3 + r, BRONZE, 0.8);
    const half = (t: number) => 9 + 5 * t + 9 * Math.max(0, t - 0.6) ** 1.6 * 2.2 + (t < 0.1 ? -4 + t * 40 : 0);
    e.lathe(160, 21, 32, half, BRONZE, (u, r) => {
      const crack = Math.abs(u - 0.18 - (cloud(r / 2.5, 3, 5) - 0.5) * 0.3 - (r - 16) * 0.006) < (r > 11 ? 0.03 + (r - 11) * 0.0022 : 0);
      if (crack) return 0.02;
      const band = r === 6 || r === 9 || r === 24 || r === 27;
      // Letters in a ring, worn nearly flat.
      const words = r === 7 || r === 8 ? (chance(Math.floor(Math.asin(u) * 12), r, 3) > 0.45 ? 0.55 : 1) : 1;
      return (band ? 1.15 : 0.78) * words * mix(0.72, 1.1, cloud(u * 5, r / 9, 8));
    });
    e.fill(139, 53, 43, 2, BRONZE, (x) => (Math.abs(x - 160) < 20 ? { tone: 0.18, ny: 0.8 } : null));
    e.stroke([[160, 53], [160, 57]], 2, IRON, 0.6).round(160, 58, 3, 2.6, IRON, 0.9);
  }, { dx: 6, dy: 4, shadow: 0.7 });
  e.stroke([[176, 16], [181, 40], [179, 66], [182, 92]], 1, PAPER, (t) => 0.5 + 0.35 * (Math.floor(t * 40) % 2));

  // Bronze chimes.
  e.stroke([[78, 24], [108, 24]], 2, OAK, 0.8);
  for (const [x, h] of [[82, 18], [88, 25], [94, 32], [100, 22], [105, 14]]) {
    e.stroke([[x, 16], [x, 29]], 1, IRON, 0.5);
    e.thing(() => e.lathe(x, 29, h, () => 1.6, BRONZE, (_, r) => (r === 2 || r === h - 2 ? 0.5 : 0.95)), { dx: 2, dy: 1, shadow: 1 });
  }

  // The bench: a slab of slate, smooth as a plate.
  e.shadow(86, 105, 34, 4, 0.4);
  e.thing(() => {
    for (const x of [60, 99]) e.fill(x, 95, 11, 12, STONE, (i, j) => ({ tone: 0.62 * (j > 104 ? 1.1 : 1), nx: i < x + 2 ? -0.6 : i > x + 8 ? 0.6 : 0 }));
    e.shape([[61, 88], [111, 88], [115, 93], [56, 93]], SLATE, (x, y) => ({ tone: Math.abs(x - 82 - (y - 88) * 1.5) < 0.8 ? 0.25 : 0.95 * mix(0.85, 1.1, cloud(x / 9, y, 3)), ny: -0.75 }));
    e.fill(56, 93, 60, 3, SLATE, (x, y) => ({ tone: Math.abs(x - 89) < 1 ? 0.2 : y === 93 ? 1.05 : 0.55, ny: y === 93 ? -0.3 : 0.1 }));
  });

  // The wind-harp, taller than anybody here, with a curved neck. One string isn't like the rest.
  e.shadow(234, 105, 20, 4, 0.35);
  e.thing(() => {
    e.stroke([[220, 103], [219, 80], [221, 60], [219, 45]], 4, OAK, (t) => 0.85 * (Math.abs((t * 9) % 1 - 0.5) < 0.1 ? 1.2 : 0.9));
    e.stroke([[219, 46], [226, 41], [234, 45], [241, 42], [246, 46]], 4, BRASS, 0.8);
    e.stroke([[246, 47], [244, 64], [239, 84], [229, 102]], (t) => 3 + t * 4, OAK, (t, u) => 0.8 * mix(0.75, 1.1, cloud(u * 2, t * 12, 9)));
    e.block(215, 101, 21, 4, OAK, 0.8);
    e.round(219, 43, 2.5, 2.5, BRASS, 1);
  }, { dx: 4, dy: 2 });
  [224, 227, 230, 233, 236, 239, 242].forEach((x, i) => e.stroke([[x, 46], [x, 101 - Math.max(0, x - 227) * 2.9]], 1, i === 3 ? BRASS : SILVERY, 1, i === 3 ? () => 0.72 : undefined));

  // The cedar chest, up on a step out of the wet.
  e.shadow(144, 104, 34, 4, 0.4);
  e.thing(() => e.fill(115, 96, 50, 9, PALE_STONE, (x, y) => ({ tone: y < 99 ? 0.95 : 0.55 * ((x + 3) % 24 === 0 ? 0.4 : 1), ny: y < 99 ? -0.75 : 0 })));
  const front = (top: number) => {
    e.fill(120, top, 40, 96 - top, OAK, (x, y) => {
      const strap = Math.abs(x - 126) < 2 || Math.abs(x - 153) < 2;
      const edge = y === top || y === 95 || x === 120 || x === 159;
      if (strap || edge) return { of: BRASS, tone: (strap && y % 5 === 2 && (x === 126 || x === 153) ? 1.15 : 0.62), nx: x < 126 || (x > 140 && x < 153) ? -0.4 : 0.3, ny: y === top ? -0.7 : 0 };
      return { tone: planks(6, 0.82, 12, true)(x, y) };
    });
    e.fill(120, 94, 40, 2, OAK, () => ({ tone: 0.5 }));
  };
  e.thing(() => {
    if (open) {
      // The lid stands back against the parapet, and the inside is lined with somebody's best blue cloth.
      e.fill(121, 66, 38, 13, OAK, (x, y) => (y < 70 - 4 * Math.sqrt(Math.max(0, 1 - ((x - 140) / 20) ** 2)) ? null : { tone: y > 76 ? 0.35 : Math.abs(x - 126) < 2 || Math.abs(x - 153) < 2 ? 0.9 : planks(4, 0.55, 3, true)(x, y) }));
      e.fill(121, 78, 38, 18, SLATE, (x, y) => ({ tone: 0.2 + 0.16 * cloud(x / 4, y / 5, 5) + (y > 90 ? 0.12 : 0), ny: y > 90 ? -0.5 : 0.3 }));
      e.fill(120, 78, 2, 18, BRASS, () => ({ tone: 0.7 })).fill(158, 78, 2, 18, BRASS, () => ({ tone: 0.6 }));
      e.fill(120, 94, 40, 2, BRASS, (_, y) => ({ tone: y === 94 ? 0.9 : 0.5, ny: y === 94 ? -0.6 : 0 }));
    } else {
      e.fill(120, 74, 40, 8, OAK, (x, y) => (y < 77 - 3 * Math.sqrt(Math.max(0, 1 - ((x - 140) / 20) ** 2)) ? null : Math.abs(x - 126) < 2 || Math.abs(x - 153) < 2 || y === 81 ? { of: BRASS, tone: 0.7, ny: (y - 79) / 4 } : { tone: planks(5, 0.9, 3, true)(x, y), ny: (y - 79) / 5 - 0.1 }));
      front(82);
      e.block(137, 80, 7, 8, BRASS, 0.95);
      e.fill(140, 83, 1, 3, IRON, () => ({ tone: 0.05 }));
    }
  });

  // A lamp on the wall by the stair, for the Ringer.
  e.thing(() => { e.stroke([[43, 58], [50, 56], [50, 60]], 1, IRON, 0.9); e.lathe(50, 60, 3, (_, r) => 2 + r, IRON, 0.9); e.lathe(50, 72, 3, (_, r) => 4 - r, IRON, 0.9); }, { shadow: 1 });
  e.fill(47, 63, 7, 9, BRASS, (x, y) => (x === 47 || x === 53 ? { of: IRON, tone: 0.8 } : { of: BRASS, glow: 0.5 + 0.12 * (4 - Math.abs(y - 67)) }));
  flame(e, 50, 71, 7, 1.6, undefined, 5);
  lamps.push({ x: 51, y: 68, z: 26, reach: 54, power: 0.95 });
  e.cast('cool', (x, y) => (y > 76 ? 0.35 * Math.max(0, 1 - Math.hypot(x - 203, (y - 84) * 1.6) / 130) : 0));
  return e.light(lamps, { cool: 0.42 }, part);
}

export const image = paint(false);
const chestOpen = paint(true, [120, 64, 40, 32]);
export const canvases = { chestOpen: canvas(chestOpen) };
export const parts = { chestOpen };
