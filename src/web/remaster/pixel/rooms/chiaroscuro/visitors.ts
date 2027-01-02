/** The three who come when a light goes out for good: a moth, a choir, and an eclipse. None of them is angry. */
import { drift } from '../../live.ts';
import { S, chance } from '../../paint.ts';
import type { Creature } from '../../creatures.ts';
import { corona, mask, moth as mothAt, veil } from './abbey.ts';
import { DEEP } from './deep.ts';

const level = (open: number | null, n: number): number => (open === null ? 0 : Math.round(Math.min(1, open) * n));

/** It doesn't stand. It stays where it is, and the air goes past. */
const moth: Creature = (l, x, y, { t, open, to }) => {
  const beat = Math.round((0.5 + 0.5 * Math.sin(t * (open === null ? 2.2 : 5))) * 4);
  const up = Math.round(Math.sin(t * (open === null ? 2.2 : 5) + 0.9) * 3) / 2 + Math.round(Math.sin(t * 0.7) * 3) / 2;
  const [cx, cy] = [x + Math.round(to) / 2, y - 31 + up];
  l.put(`ch moth ${beat}`, -28, -24, 56, 42, (p) => mothAt(p, 0, 0, 0.175, beat / 4 * 0.5), { dx: cx, dy: cy });
  // What falls off it when it moves: dust, and a little of the light it has had.
  for (let i = 0; i < 9; i++) { const u = (t * 0.3 + chance(i, 1, 4)) % 1; l.dot(x + (chance(i, 2, 4) - 0.5) * 44 + Math.sin(u * 9 + i) * 2, y - 26 + u * 26, i % 3 ? '#a078d0' : '#f0d8a0', Math.sin(u * 3.14) * 0.9); }
  l.glow(cx, cy, 24, '#6040c0', 0.16);
  return { mouth: [cx, cy - 2], top: cy - 16 };
};

const choir: Creature = (l, x, y, { t, open }) => {
  const at = [[-13, -33, 0], [13, -31, 2], [0, -47, 4]] as const;
  for (const [i, [a, b, seed]] of at.entries()) {
    const bob = Math.round(Math.sin(t * 0.9 + seed) * 2) / 2;
    const sway = Math.round(Math.sin(t * 0.6 + seed) * 2);
    l.put(`ch veil ${i} ${sway}`, -18, 0, 36, 52, (p) => veil(p, 0, 2, 0.52, -b - 5, sway * 0.5), { dx: x + a, dy: y + b + bob });
    // One chord, and they take turns breathing.
    const n = open === null ? 0 : Math.max(1, level(open, 3) - (Math.sin(t * 3 + seed * 2) > 0.3 ? 1 : 0));
    l.put(`ch mask ${n}`, -10, -13, 20, 26, (p) => mask(p, 0, 0, 0.52, n / 3), { dx: x + a, dy: y + b + bob });
  }
  l.glow(x, y - 38, 30, '#a8c8f0', 0.12 + 0.08 * drift(t * 2, 3));
  return { mouth: [x, y - 41], top: y - 60 };
};

const eclipse: Creature = (l, x, y, { t, open, to }) => {
  const cy = y - 32 + Math.round(Math.sin(t * 0.8) * 2) / 2;
  const n = Math.floor(t * (open === null ? 5 : 11)) % 5;
  const big = level(open, 2);
  l.glow(x, cy, 34, '#b8a8ff', 0.22 + big * 0.08);
  l.put(`ch corona ${n} ${big}`, -32, -32, 64, 64, (p) => corona(p, 0, 0, 14, 7 + big * 2.4, n), { dx: x, dy: cy });
  // In the glass there is somebody with a lantern, going the other way.
  l.put(`ch pane ${Math.round(to)}`, -15, -15, 30, 30, (p) => {
    p.oval(0, 0, 14.4, 14.4, DEEP, (a, b, _u, v) => 0.6 + v * 1.4 + (Math.abs(a / S + b / S * 1.3 + 7) < 1 ? 1.6 : 0) + (Math.abs(a / S + b / S * 1.3 + 4) < 0.5 ? 1 : 0), { glows: true });
    const f = Math.round(to) * 1.5;
    p.oval(f, -1, 2.2, 2.6, DEEP, 4, { glows: true }).fill([f - 1.4, 1, f + 1.4, 1, f + 4, 12, f - 4, 12], DEEP, (_, __, u, v) => 4 - v * 2.4 - u, { glows: true }).line([f + 1, 3, f + 5, 1.6], DEEP, 4, 2, { glows: true });
  }, { dx: x, dy: cy });
  const s = Math.round(to) * 1.5;
  l.box(x + s + 4.5, cy + 1.5, 2, 2.5, '#ffe090', 0.6 + 0.4 * drift(t * 4, 2)).glow(x + s + 5.5, cy + 2.5, 7, '#ffc060', 0.4);
  if (open !== null) for (let k = 0; k < 2; k++) { const u = (t * 1.3 + k / 2) % 1; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832; l.dot(x + Math.cos(a) * 14 * u, cy + Math.sin(a) * 14 * u, '#c8d0ff', (1 - u) * 0.6); } }
  return { mouth: [x, cy], top: cy - 25 };
};
export const visitors: Record<string, Creature> = { moth, choir, eclipse };
