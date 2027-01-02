/** The title card: an abbey across the water, and a road to it in seven colors, and three who have taken it. */
import { heads } from '../../../../../cast/heads.ts';
import type { Look } from '../../../roto/figure.ts';
import { type Paint, S, chance, cloud } from '../../paint.ts';
import { drift } from '../../live.ts';
import type { Art } from '../art.ts';
import { person } from '../lowtide/people.ts';
import { abbey, crag } from './abbey.ts';
import { BRONZE, CRYSTAL, PANES, bushes, flame, flicker, glitter, moonOn, silverSea, vesperSky } from './stone.ts';

const MOON = [44, 67] as const;
const SEA = 92;
const [PEAK, GLOW] = [238, 19];
/** Rose at one end, gold, and then the blue that it's all been about. */
const GILT = ['#4a1434', '#843048', '#c05c50', '#ec9858', '#fcd078', '#fff0b4', '#fffce8', '#ffffff'];
const AZURE = ['#14205c', '#24408c', '#3c6cb4', '#64a0cc', '#9cd0dc', '#d4f4ec', '#ffffff', '#ffffff'];

/** One whole crystal. This is what it ought to look like. */
function crystal(p: Paint, x: number, y: number, s: number): void {
  const at = (q: number[]) => q.map((v, i) => (i % 2 ? y : x) + v * s);
  p.fill(at([0, -14, 5, -8, 5, 7, 0, 14, -5, 7, -5, -8]), CRYSTAL, 4, { ink: true, glows: true }).fill(at([0, -14, -5, -8, -5, 7, 0, 14, -1, 6, -1, -7]), CRYSTAL, 6.6, { glows: true }).fill(at([0, -14, 5, -8, 2.4, -7]), CRYSTAL, 7, { glows: true }).fill(at([2.4, -7, 5, -8, 5, 7, 2.4, 6]), CRYSTAL, 3, { glows: true }).fill(at([-1, 6, 2.4, 6, 0, 14]), CRYSTAL, 4.8, { glows: true }).line(at([-1, -7, -1, 6]), CRYSTAL, 7, 1, { glows: true });
}
const walker = (id: string, skin: string, hair: string, wear: string): Look => ({ head: heads.find((h) => h.id === id)!, skin, hair, wear });
const EVENING = { tint: '#c8c4ec', shade: '#4c4696', rim: '#ffe6b0', from: 1 };

export const title: Art = {
  air: 'cloister',
  light: { tint: '#ffffff', rim: '#ffffff', from: 1 },
  layers: [{ depth: 1, paint: (p) => {
    vesperSky(p, 320, SEA, { stars: 1.5, moon: MOON, seed: 41, glow: 0.8 }); moonOn(p, MOON[0], MOON[1], 17);
    // Light from the top of the front, in rays, as far as it will go.
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * 6.2832 + 0.27; const w = 0.05 + chance(i, 1, 5) * 0.04; const far = 26 + chance(i, 2, 5) * 34;
      p.fill([PEAK, GLOW, PEAK + Math.cos(a - w) * far, GLOW + Math.sin(a - w) * far, PEAK + Math.cos(a + w) * far, GLOW + Math.sin(a + w) * far], ['#3c4c94', '#4c68a8', '#6890c0', '#90c0d4', '#c4ece4', '#f0fff4'], (x, y) => 5 - (Math.hypot(x / S - PEAK, y / S - GLOW) / far) * 5.4, { glows: true, holes: (x, y) => { const d = Math.hypot(x / S - PEAK, y / S - GLOW) / far; return ((x + y) & 1) === 0 && d > 0.3 || (d > 0.66 && (x & 1) === 1); } });
    }
    silverSea(p, 320, SEA, 136, { moon: MOON[0], end: 142, lit: 1.3 });
    p.air('#dcd8f4', '#5650a4');
    crag(p, 188, 109, 150, 30, false, 8);
    abbey(p, 200, 110, 1.06, 1);
    bushes(p, 196, 20, 111, 3, 4); bushes(p, 262, 58, 111, 2.6, 9);
    // Seven colors, laid down on the water one beside another, from the door to wherever you are.
    const across = (x: number, y: number): number => { const v = Math.max(0, (y / S - 109) / 27); return (x / S - (229 - 104 * v ** 0.8) + Math.sin(y / 5) * 0.8) / (7 + 74 * v) + 0.5; };
    for (let k = 0; k < 7; k++) p.box(0, 109, 250, 27, PANES[[5, 3, 2, 1, 0, 6, 4][k]], (x, y) => { const d = (y / S - 109) / 27; return 4.9 - d * 1.5 + Math.sin(y / (1 + d * 1.2) + cloud(x / 18, y / 4, 4) * 9) * 0.8 + (cloud(x / 14, y / 1.6, 8) > 0.62 ? 1.5 : 0); }, { glows: true, holes: (x, y) => { const u = across(x, y) * 7; const f = Math.floor(u + (cloud(x / 9, y / 1.5, 31) - 0.5) * 0.5); return f !== k || cloud(x / 16, y / 1.5, 12) < 0.18 + ((y / S - 109) / 27) * 0.14; } });
    crystal(p, PEAK - 5, GLOW + 3, 1.05);
    p.lamp(PEAK - 5, GLOW, 62, '#b8e4ff', 0.6, 1, 1.4);
    // Three of them, from behind, with the lantern in the middle.
    for (const [x, y] of [[100, 133], [126, 130], [152, 134]]) p.shadow(x + 1, y, 11, 2, 2.6);
    person(p, walker('snacker', 'tan', 'bowl', 'starcloak'), 100, 133, { yaw: 2.55, light: EVENING });
    person(p, walker('cateye', 'pale', 'feathered', 'candlekeeper'), 126, 130, { yaw: 2.3, light: EVENING, at: 22 });
    person(p, walker('fixer', 'brown', 'buns', 'pilgrim'), 152, 134, { yaw: 2.75, light: EVENING, at: 40 });
    p.line([136, 110, 142, 103, 142, 107], BRONZE, 4, 2).box(139, 107, 6, 1.4, BRONZE, 5.4, { ink: true }).box(139.5, 108.4, 5, 7, ['#8c4030', '#e08c3c', '#ffd070', '#fff4c4', '#ffffff'], (_, __, u, v) => 4 - Math.hypot(u - 0.5, v - 0.5) * 3, { ink: true, glows: true }).box(139, 115.4, 6, 1.4, BRONZE, 4.6, { ink: true });
    flame(p, 142, 114.4, 0.7); p.lamp(142, 112, 34, '#ffb860', 0.75, 1, 1.6);
    // The name of it: gilded, and then silvered, and a shadow under each, since that's the other half of what it means.
    const DARK = '#080518';
    for (const [name, x, y, ramp] of [['chiaroscuro', 104, 29, GILT], ['livingLight', 128, 59, AZURE]] as const) {
      const big = name === 'chiaroscuro';
      p.sign(name, x, y, DARK, 0, { fat: big ? 3 : 2 }).sign(name, x, y, DARK, 0, { dx: big ? 4 : 2, dy: big ? 6 : 3, fat: 1 });
      if (big) p.sign(name, x, y, ramp, 1.6, { dx: 2, dy: 3, glows: true }).sign(name, x, y, ramp, 7, { dx: -1, dy: -1, glows: true });
      // Lit from the right, where the light is. The far side of every letter is going over to night.
      p.sign(name, x, y, ramp, (v, a, b) => (big ? 6.6 - v * 3.4 : 6.8 - v * 2.6) + (cloud(a / 12, b / 4, 4) - 0.5) * 1.2, { glows: true });
      if (big) p.sign(name, x, y, AZURE, (v, a, b) => { const k = (a / S - 8) / 196 + (cloud(a / 7, b / 7, 9) - 0.5) * 0.16 - v * 0.1; return k > 0.56 ? 6.8 - v * 3.2 + (cloud(a / 12, b / 4, 4) - 0.5) * 1.2 : NaN; }, { glows: true });
    }
    for (const d of [-1, 1]) p.fill([54 + d * 39, 124.5, 54 + d * 52, 124.5, 54 + d * 48.5, 129, 54 + d * 52, 133.5, 54 + d * 39, 133.5], ['#140c34', '#241650', '#3a2670', '#543a92', '#7454ac', '#9c7cc8', '#ccb0e4', '#fff4ff'], (_, __, u) => 2.6 - Math.abs(u - 0.5), { ink: true });
    p.box(10, 122, 88, 10, ['#140c34', '#241650', '#3a2670', '#543a92', '#7454ac', '#9c7cc8', '#ccb0e4', '#fff4ff'], (_, __, ___, v) => 4 - v * 1.6, { ink: true, edge: 1, glows: true }).text('R E M A S T E R E D', 54, 127, ['#c0a4ec', '#efe0ff', '#fffaff'], 7, { glows: true, shade: 3 });
  } }],
  live: (l, t) => {
    glitter(l, t, 0, 190, SEA + 2, 122, 30, MOON[0]);
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.1);
    l.glow(PEAK - 5, GLOW + 3, 24 + pulse * 5, '#a8dcff', 0.34 + pulse * 0.14);
    for (let i = 0; i < 9; i++) { const u = (t * 0.12 + chance(i, 1, 3)) % 1; const a = chance(i, 2, 3) * 6.28; l.dot(PEAK - 5 + Math.cos(a) * u * 40, GLOW + 3 + Math.sin(a) * u * 26, '#f4ffff', Math.sin(u * 3.14), i % 3 ? 1 : 2); }
    flicker(l, t, 142, 114, 0.7);
    for (let i = 0; i < 6; i++) { const q = drift(t * 1.6, i * 7); l.glow(209 + [0, 25, 45, 58, 71, 84][i], [60, 106, 89, 89, 89, 89][i], 5, '#ffb050', 0.1 + 0.16 * q); }
  },
};
