/** The glass garden: 320 by 136. A still pool with the sky in it, a restless willow, a lantern the moths live on, and flowers made of glass. */
import { type Lamp, BARK, Easel, FIRE, LEAF, MOONLIGHT, NIGHT, PALE_STONE, PANES, PAPER, SKY, STONE, billow, chance, cloud, ease, mix } from '../easel.ts';
import { evening, grass, ivy, opening, passage, wall } from './stone.ts';

const e = new Easel(320);
const lamps: Lamp[] = [];
evening(e, 90, { salt: 8 });
// Hills, then cypresses, then a clipped hedge, each nearer and blacker than the last.
e.fill(0, 50, 320, 50, SKY, (x, y) => (y > 78 - 12 * billow(x / 50, 1, 31) - 8 * Math.exp(-(((x - 150) / 60) ** 2)) ? { glow: 0.17 } : null));
for (const [x, h, w] of [[62, 40, 5], [74, 52, 6], [88, 34, 5], [172, 46, 6], [186, 58, 7], [200, 38, 5], [212, 50, 6], [304, 50, 7], [316, 44, 6]]) {
  e.fill(x - w - 1, 92 - h, w * 2 + 3, h + 4, LEAF, (i, j) => {
    const t = (j - 92 + h) / h;
    const half = 0.4 + w * Math.min(1, Math.max(0, t) * 2.4) ** 0.8 * (0.8 + 0.35 * cloud(j / 2, x, 5));
    const u = (i - x) / half;
    return Math.abs(u) > 1 ? null : { tone: 0.34 + 0.3 * cloud(i / 1.5, j / 3, 6), nx: u * 0.9, ny: -0.2 };
  });
}
e.thing(() => e.fill(0, 74, 320, 26, LEAF, (x, y) => {
  const top = 80 + Math.round(2.5 * cloud(x / 5, 4, 7));
  if (y < top) return null;
  return { tone: 0.3 + 0.45 * billow(x / 3.5, y / 3, 9), ny: y < top + 2 ? -0.8 : -0.1, nx: (cloud(x / 2, y / 2, 8) - 0.5) * 0.9 };
}), { shadow: 1 });
grass(e, 95, { tone: 0.58, salt: 61, path: (x, y) => 1 - Math.abs(y - 124 + Math.max(0, x - 120) / 30) / 7 - Math.max(0, x - 230) / 50 });

// The wall on the left, and the way back.
e.thing(() => wall(e, 0, 12, 58, 89, { tone: 0.6, salt: 50 }), { dx: 7, dy: 2, shadow: 0.5 });
e.block(0, 9, 60, 5, STONE, 0.95, 2);
opening(e, { cx: 28, foot: 101, top: 40, half: 15, rise: 20, trim: 7 }, passage(28, 101, 15));
ivy(e, 0, 6, 62, 98, (x, y) => (Math.hypot((x - 28) / 1.1, (y - 78) / 2) < 19 ? 0 : 0.2 + 0.5 * (1 - ease(8, 46, y)) * ease(14, 50, x) + 0.3 * ease(88, 101, y)), 74);

// The pool: so still that it could be a hole in the ground, with stars at the bottom.
const shore = (x: number, y: number) => 1 - Math.hypot((x - 156) / 66, (y - 104) / 10.5) + (billow(x / 12, y / 5, 21) - 0.5) * 0.14;
e.fill(80, 86, 156, 40, NIGHT, (x, y) => {
  const d = shore(x, y);
  if (d < -0.02) return null;
  if (d < 0.07) return { of: LEAF, tone: 0.16, ny: 0.5 };
  // The sky from up there, seen from down here.
  const t = (y - 93) / 24;
  const ripple = Math.abs(Math.hypot((x - 124) / 2.6, y - 101) % 5) < 0.45 && Math.hypot((x - 124) / 2.6, y - 101) < 11;
  if (chance(x, y, 25) > 0.991) return { of: MOONLIGHT, glow: 0.9 };
  return { of: SKY, glow: 0.5 - t * 0.48 + (billow(x / 24, y / 2, 23) - 0.5) * 0.16 + (ripple ? 0.14 : 0) + 0.1 * Math.max(0, 1 - Math.abs(x - 80 - 14) / 10) };
});
// The lantern, upside down in the water.
for (let y = 94; y < 112; y++) for (let x = 90; x < 104; x++) if (shore(x, y) > 0.08 && Math.abs(x - 96 - Math.sin(y * 1.9) * 1.5) < 3 - (y - 94) / 9) e.dab(x, y, FIRE, { glow: 0.62 - (y - 94) * 0.024 });
for (let i = 0; i < 46; i++) {
  const a = (i / 46) * Math.PI * 2 + chance(i, 1, 22) * 0.06;
  const [x, y] = [156 + Math.cos(a) * 68, 104 + Math.sin(a) * 11.2];
  const r = 3 + chance(i, 2, 22) * 3;
  e.thing(() => e.round(x, y, r, r * 0.55, PALE_STONE, 0.5 + chance(i, 3, 22) * 0.3), { dx: 1, dy: 1, edge: 0.45 });
}
// Lily pads, and one white flower that opens at night.
for (const [x, y, r] of [[186, 108, 7], [200, 103, 5], [172, 111, 5], [134, 110, 5]]) e.fill(x - r, y - 2, r * 2 + 1, 5, LEAF, (i, j) => (Math.hypot((i - x) / r, (j - y) / 2.2) < 1 && !(i > x && Math.abs(j - y) < 0.6) ? { tone: j < y ? 0.95 : 0.7, ny: -0.7 } : null));
for (const [dx, dy] of [[-3, 0], [3, 0], [-2, -2], [2, -2], [0, -3], [0, -1]]) e.round(186 + dx, 105 + dy, 1.2, 1.4, PAPER, 1, () => 0.9);
e.dab(186, 104, FIRE, { glow: 0.8 });

// The stone lantern. All the moths have come to live on it.
e.shadow(82, 104, 18, 4, 0.35);
e.thing(() => {
  e.lathe(80, 90, 14, (_, r) => (r > 11 ? 12 : r > 9 ? 9 : 5 + (r < 2 ? 2 : 0)), PALE_STONE, (u, r) => 0.72 * mix(0.75, 1.1, cloud(u * 4, r / 3, 2)));
  e.lathe(80, 86, 4, (_, r) => [11, 12, 10, 7][r], PALE_STONE, 0.8);
  e.block(71, 72, 19, 14, PALE_STONE, 0.72);
  e.lathe(80, 60, 12, (t, r) => (r < 3 ? 2 : r < 4 ? 3 : 4 + t ** 2 * 12), PALE_STONE, (u, r) => 0.82 * (r > 9 ? 1.1 : 1) * mix(0.8, 1.1, cloud(u * 6, r, 3)));
});
e.fill(73, 74, 15, 10, FIRE, (x, y) => (x === 80 || x === 73 || x === 87 || y === 79 ? null : { glow: 1.02 - Math.hypot((x - 80) / 12, (y - 80) / 8) * 0.55 }));
ivy(e, 66, 92, 30, 14, (_, y) => 0.1 + 0.5 * ease(96, 104, y), 75);
lamps.push({ x: 80, y: 80, z: 22, reach: 44, power: 0.95 });
for (const [x, y] of [[68, 66], [92, 70], [64, 78], [95, 58], [74, 55], [86, 52], [98, 82], [89, 61]]) {
  e.dab(x, y, PAPER, { tone: 1, glow: 0.85 });
  e.dab(x - 1, y - 1, PAPER, { glow: 0.55 });
  e.dab(x + 1, y - 1, PAPER, { glow: 0.55 });
}

// Reeds with little yellow lights on them, out of the rock at the water's edge.
const reed = (x: number, foot: number, h: number, lean: number) => {
  e.stroke([[x, foot], [x + lean * 0.3, foot - h * 0.6], [x + lean, foot - h]], 1, LEAF, (t) => 0.7 + t * 0.4);
  e.stroke([[x + 1, foot], [x + 1 - lean * 0.4, foot - h * 0.5]], 1, LEAF, 0.6);
  e.round(x + lean, foot - h - 1, 0.8, 1.6, FIRE, 1, (d) => 0.98 - d * 0.35);
  lamps.push({ x: x + lean, y: foot - h, z: 6, reach: 8, power: 0.24 });
};
for (const [x, y, h, l] of [[99, 97, 19, -2], [103, 95, 15, 1], [107, 96, 23, -1], [111, 94, 17, 2], [115, 95, 21, 3], [217, 104, 18, 3], [222, 107, 14, 2], [213, 101, 13, -2]]) reed(x, y, h, l);

// The willow.
e.shadow(268, 106, 46, 6, 0.3);
const strands = (n: number, salt: number, tone: number) => {
  for (let i = 0; i < n; i++) {
    const a = chance(i, 1, salt) * 2 - 1;
    const x0 = 268 + a * 41;
    const y0 = 30 - 17 * Math.sqrt(1 - a * a) + chance(i, 2, salt) * 18;
    const len = 34 + chance(i, 3, salt) * 30 + 8 * Math.abs(a);
    const sway = -5 - chance(i, 4, salt) * 7;
    const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => [x0 + a * 9 * Math.sin(t * 1.6) + sway * t * t, Math.min(97, y0 + len * t)] as const);
    e.stroke(pts, 1, LEAF, (t) => tone * (0.55 + 0.5 * chance(Math.floor(t * 12), i, salt + 3)) * (1 - t * 0.2));
    for (let k = 1; k < 13; k++) {
      const t = k / 13;
      const p = pts[Math.floor(t * 4)];
      const q = pts[Math.min(4, Math.floor(t * 4) + 1)];
      const f = t * 4 - Math.floor(t * 4);
      e.dab(mix(p[0], q[0], f) + (k % 2 ? 1 : -1), mix(p[1], q[1], f), LEAF, { tone: tone * (0.6 + chance(k, i, salt + 4) * 0.6), nx: a * 0.6 - 0.1, ny: -0.35 });
    }
  }
};
strands(40, 81, 0.5);
e.thing(() => {
  e.stroke([[262, 105], [266, 92], [264, 76], [270, 58], [268, 40], [272, 26]], (t) => 13 - t * 7 + (t < 0.08 ? 5 : 0), BARK, (t, u) => 1.1 * mix(0.55, 1.1, cloud(u * 3 + t * 2, t * 22, 3)));
  e.stroke([[268, 62], [256, 46], [244, 34]], (t) => 5 - t * 3, BARK, 0.75);
  e.stroke([[270, 54], [284, 42], [296, 30]], (t) => 6 - t * 4, BARK, 0.7);
  for (const [x, y] of [[252, 106], [276, 107], [284, 104]]) e.stroke([[266, 98], [(266 + x) / 2, 102], [x, y]], (t) => 5 - t * 3, BARK, 0.7);
  // A hollow you could put your arm into.
  e.fill(261, 74, 8, 13, BARK, (x, y) => (Math.hypot((x - 265) / 3.2, (y - 80) / 5.8) < 1 ? { tone: 0.04 } : null));
}, { dx: 5, dy: 2 });
// The crown, in clumps.
for (let i = 0; i < 26; i++) {
  const a = (chance(i, 1, 85) * 2 - 1) * 0.95;
  const [cx, cy] = [268 + a * 38, 24 - 13 * Math.sqrt(1 - a * a) + chance(i, 2, 85) * 16];
  e.thing(() => e.fill(cx - 12, cy - 8, 25, 17, LEAF, (x, y) => {
    const [u, v] = [(x - cx) / 11, (y - cy) / 7];
    return Math.hypot(u, v) + (chance(x >> 1, y, 86) - 0.5) * 0.55 > 0.9 ? null : { tone: 0.62 + 0.55 * chance(x, y >> 1, 87), nx: u * 0.8, ny: v * 0.8 - 0.1 };
  }), { edge: 0.6, dx: 1, dy: 3, shadow: 0.6 });
}
strands(52, 83, 1.05);

// Flowers of blown glass, each holding a little of the color the rose window lost.
const flower = ([x, y, h, pane]: readonly number[]) => {
  e.stroke([[x, y], [x + 1, y - h * 0.5], [x, y - h]], 1, LEAF, 0.85);
  e.stroke([[x, y - 2], [x + 3, y - 4]], 1, LEAF, 0.75);
  for (const [dx, dy, g] of [[0, -3, 0.9], [-1, -2, 0.85], [1, -2, 0.6], [-2, -1, 0.7], [2, -1, 0.45], [0, -1, 0.55], [-1, 0, 0.5], [1, 0, 0.35], [0, -2, 1], [-2, -3, 0.5], [2, -3, 0.4]]) e.dab(x + dx, y - h + dy, PANES[pane], { glow: g });
};
([[10, 130, 9, 0], [20, 133, 7, 3], [52, 110, 8, 1], [60, 112, 6, 2], [72, 131, 8, 6], [92, 133, 10, 4], [104, 131, 7, 0], [150, 134, 8, 3], [160, 132, 6, 1], [228, 116, 8, 5], [237, 119, 9, 0], [246, 114, 7, 2], [292, 116, 8, 3], [302, 119, 9, 1], [312, 115, 7, 4], [276, 131, 8, 0], [286, 133, 9, 6], [200, 133, 7, 2]]).forEach(flower);

e.cast('cool', (x, y) => 0.1 + 0.2 * Math.max(0, 1 - Math.hypot(x - 156, (y - 100) * 2) / 110));
export const image = e.light(lamps, { cool: 0.4 });
