/**
 * Sixteen faces and as many haircuts, drawn as people. Any hair sits on any head in any skin, so nothing here may depend on another part.
 * A head stands on its chin at 0, 0 and is about 12.7 tall. From the side it looks right.
 */
import type { Head } from '../../../cast/heads.ts';
import { INK, darker, lighter } from '../brush.ts';
import { CLOTH } from './body.ts';
import type { Kit } from './body.ts';

/** What a face is doing at the moment. */
export interface Mood {
  /** From 0, shut, to 1. */
  open: number;
  /** Lips pulled wide, from -1 for "oo" to 1 for "ee". */
  wide: number;
  blink: number;
  /** Where the eyes go, from -1 to 1. */
  lookX: number;
  lookY: number;
  /** Brows up, or down. */
  brow: number;
  /** How far loose hair trails behind the head. */
  drag: number;
}
export const CALM: Mood = { open: 0, wide: 0, blink: 0, lookX: 0, lookY: 0, brow: 0, drag: 0 };

type Shape = Head['shape'];
/** The right half of the outline from the crown to the chin. */
const HALF: Record<Shape, number[]> = {
  round: [0, -12.8, 3, -12.3, 4.7, -10.2, 5, -7.2, 4.95, -4.6, 3.9, -1.8, 1.9, -0.1],
  square: [0, -12.8, 3.1, -12.2, 4.6, -10.2, 4.8, -7.2, 4.75, -4, 4.3, -1.5, 2.5, 0],
  long: [0, -13, 2.8, -12.4, 4.2, -10.4, 4.5, -7.2, 4.3, -4, 3.2, -1.2, 1.5, 0.4],
  heart: [0, -12.8, 3.2, -12.3, 4.9, -10.2, 5, -7.4, 4.5, -4.4, 2.8, -1.4, 1.1, 0.1],
  pear: [0, -12.6, 2.8, -12, 4.3, -10, 4.7, -7.4, 5, -4.2, 4.3, -1.4, 2.1, 0.1],
};
const EYE = -6.1;
const MOUTH = -2.2;

const both = (pts: number[], d: number) => pts.map((n, i) => (i % 2 ? n : n * d));

export function skull(k: Kit, head: Head): void {
  const half = HALF[head.shape];
  if (k.view === 'side') return profile(k, head);
  const left: number[] = [];
  for (let i = half.length - 2; i > 0; i -= 2) left.push(-half[i], half[i + 1]);
  const ear = half[6] + 0.1;
  const big = head.extra === 'big ears' ? 1.7 : 1;
  for (const d of [-1, 1]) {
    k.flesh(both([ear - 0.7, -7.4, ear + 0.7 * big, -8 - 0.4 * (big - 1), ear + 1.25 * big, -6.6, ear + 0.8 * big, -4.9, ear - 0.6, -4.2], d), { w: 0.5 });
    if (k.view === 'front') k.p.line(both([ear + 0.1, -6.9, ear + 0.75 * big, -6.7, ear + 0.4, -5.4], d), k.c(k.skin.shade), 0.35, { wob: 0 });
    if (head.extra === 'earrings') k.p.oval(d * (ear + 0.45), -3.9, 0.55, 0.75, { fill: k.c(CLOTH.gold), w: 0.3 });
  }
  k.flesh([...half, ...left], { w: 0.62, by: [-k.from * 1.5, 0.35] });
}

const NOSE = { button: 0, long: 1.1, wide: 0.45 };
function profile(k: Kit, head: Head): void {
  const n = NOSE[head.nose];
  const jaw = { round: 0.1, square: 0.5, long: 0.1, heart: -0.3, pear: 0.35 }[head.shape];
  const low = { round: 0, square: 0.1, long: 0.4, heart: 0, pear: 0 }[head.shape];
  const lip = head.mouth === 'lips' ? 0.2 : 0;
  k.flesh([
    0.4, -12.8, 2.9, -11.9, 4.05, -9.9, 4.15, -8, 3.85, -6.8, 4.25, -5.7, 5.25 + n, -4.25, 5.1 + n, -3.6, 4.15, -3.35, 4.5 + lip, -2.75, 4.15, -2.25, 4.35 + lip, -1.7, 3.85, -1.15, 3.95 + jaw, -0.3 + low,
    2.9, 0.35 + low, 0.6, -0.5, -1.3 - jaw * 0.5, -2.4, -2, -4.2, -4.2, -4, -5.5, -6.6, -5.5, -9.6, -3.4, -12.1,
  ], { w: 0.62, by: [-k.from * 1.2, 0.5] });
  ear(k, head);
}
function ear(k: Kit, head: Head): void {
  const big = head.extra === 'big ears' ? 1.5 : 1;
  k.flesh([-0.6, -6.9, 0.2, -7.6 * (1 + 0.04 * (big - 1)), -0.9 * big, -8 - 0.6 * (big - 1), -1.9 * big, -7, -1.6, -5, -0.6, -4.5], { w: 0.45 });
  k.p.line([-0.5, -7, -1.2 * big, -6.9, -0.9, -5.4], k.c(k.skin.shade), 0.35, { wob: 0 });
  if (head.extra === 'earrings') k.p.oval(-0.7, -3.9, 0.5, 0.75, { fill: k.c(CLOTH.gold), w: 0.3 });
}

// ---- Eyes, brows, nose and mouth ----

const IRIS = ['#5a3a28', '#3f5a48', '#4a3222', '#40506e'];

function eye(k: Kit, x: number, wide: number, head: Head, m: Mood, d: number): void {
  const { p } = k;
  const tall = (head.eyes === 'sleepy' ? 0.62 : head.eyes === 'lashes' ? 1.02 : 0.95) * (1 + m.brow * 0.12);
  const shut = Math.max(m.blink, head.eyes === 'sleepy' ? 0.35 : 0);
  if (shut > 0.75) {
    p.line([x - wide, EYE + 0.15, x, EYE + 0.55, x + wide, EYE + 0.15], INK, 0.5, { wob: 0 });
  } else {
    const top = EYE - tall * (1 - shut * 1.1);
    const outline = [x - wide, EYE + 0.15, x - wide * 0.45, top + 0.1, x + wide * 0.4, top, x + wide, EYE + 0.05, x + wide * 0.4, EYE + tall * 0.72, x - wide * 0.45, EYE + tall * 0.72];
    const white = p.path(outline, { soft: true, wob: 0 });
    p.g.fillStyle = k.c('#fbf6ec');
    p.g.fill(white);
    p.g.save();
    p.g.clip(white);
    const [ix, iy] = [x + m.lookX * wide * 0.42, EYE - 0.1 + m.lookY * 0.35];
    p.oval(ix, iy, 0.74, 0.84, { fill: k.c(IRIS[head.id.length % 4]), ink: null, wob: 0 }).oval(ix, iy, 0.42, 0.5, { fill: '#120d1d', ink: null, wob: 0 });
    p.g.restore();
    p.oval(ix - 0.22, iy - 0.3, 0.17, 0.17, { fill: '#ffffff', ink: null, wob: 0 });
    // The upper lid carries the ink. The lower one is only a hint.
    p.line([x - wide * 1.06, EYE + 0.15, x - wide * 0.45, top, x + wide * 0.4, top - 0.1, x + wide * 1.06, EYE + 0.05], INK, 0.55, { wob: 0 });
    p.line([x - wide * 0.5, EYE + tall * 0.78, x + wide * 0.5, EYE + tall * 0.78], k.c(k.skin.shade), 0.3, { wob: 0 });
    if (head.eyes === 'sleepy') p.line([x - wide, top - 0.6, x, top - 0.95, x + wide, top - 0.6], k.c(k.skin.shade), 0.4, { wob: 0 });
  }
  if (head.eyes === 'lashes') p.line([x + d * wide * 0.95, EYE - 0.1, x + d * wide * 1.45, EYE - 0.85], INK, 0.4, { wob: 0 }).line([x + d * wide * 0.7, EYE - 0.65, x + d * wide * 1.05, EYE - 1.35], INK, 0.35, { wob: 0 });
}

function brow(k: Kit, x: number, wide: number, head: Head, m: Mood, d: number): void {
  const c = '#2a1d26';
  const y = EYE - 2 - m.brow * 0.55;
  if (head.brows === 'worried') k.p.stroke([x - d * wide * 0.9, y - 0.75, x, y - 0.25, x + d * wide * 1.1, y + 0.45], c, 0.75);
  else if (head.brows === 'thick') k.p.stroke([x - d * wide * 1.15, y + 0.2, x, y - 0.25, x + d * wide * 1.2, y + 0.25], c, 1.15);
  else if (head.brows === 'one') k.p.stroke([x - d * wide * 2.1, y + 0.3, x, y - 0.2, x + d * wide * 1.2, y + 0.3], c, 1.05);
  else k.p.stroke([x - d * wide * 0.95, y + 0.1, x, y - 0.4, x + d * wide * 1.15, y + 0.15], c, head.brows === 'thin' ? 0.5 : 0.62);
}

function glasses(k: Kit, head: Head): void {
  const { p } = k;
  const side = k.view === 'side';
  const frame = head.eyes === 'round glasses' ? '#5c3a2c' : head.eyes === 'shades' ? '#17131f' : '#b83a56';
  const glint = (x: number, w: number) => p.shape([x - w * 0.5, EYE - 1.1, x - w * 0.1, EYE - 1.2, x - w * 0.55, EYE + 0.9, x - w * 0.85, EYE + 0.7], { fill: 'rgba(255,255,255,0.45)', ink: null, wob: 0 });
  const lens = (x: number, d: number, squeeze = 1) => {
    if (head.eyes === 'round glasses') { p.oval(x, EYE, 2 * squeeze, 2, { fill: 'rgba(215,235,255,0.22)', ink: k.c(frame), w: 0.65, wob: 0 }); glint(x, 1.6 * squeeze); }
    if (head.eyes === 'square glasses') {
      const pts = [x - 1.85 * squeeze, EYE - 1.2, x + 1.85 * squeeze, EYE - 1.2, x + 1.5 * squeeze, EYE + 1.45, x - 1.5 * squeeze, EYE + 1.45];
      pts[d > 0 ? 2 : 0] += d * 0.65;
      pts[d > 0 ? 3 : 1] -= 0.75;
      p.shape(pts, { fill: 'rgba(215,235,255,0.22)', ink: k.c(frame), w: 0.85, wob: 0 });
      glint(x, 1.5 * squeeze);
    }
    if (head.eyes === 'shades') p.shape([x - 2.05 * squeeze, EYE - 1.35, x + 2.05 * squeeze, EYE - 1.35, x + 1.6 * squeeze, EYE + 1.25, x - 1.3 * squeeze, EYE + 1.3], { fill: p.ramp(x, EYE - 1.4, x, EYE + 1.4, '#17131f', '#4a3f78'), ink: INK, w: 0.5, wob: 0 }).line([x - 1.1 * squeeze, EYE - 0.7, x - 0.4 * squeeze, EYE - 0.8], '#ffffff', 0.45, { wob: 0 });
  };
  if (!['round glasses', 'square glasses', 'shades'].includes(head.eyes)) return;
  if (side) {
    p.line([2.2, EYE - 0.6, -0.9, EYE - 0.9], k.c(frame), 0.75, { wob: 0 });
    lens(3.2, 1, 0.55);
  } else {
    for (const d of [-1, 1]) lens(d * 2.15, d);
    p.line([-0.4, EYE - 0.6, 0, EYE - 0.85, 0.4, EYE - 0.6], k.c(frame), 0.7, { wob: 0 });
  }
}

function mouth(k: Kit, head: Head, m: Mood, x: number, half: number, side: boolean): void {
  const { p } = k;
  const y = MOUTH;
  const lip = k.c(k.skin.lip);
  if (m.open > 0.06) {
    const w = half * (1 + m.wide * 0.3) * (0.82 + 0.18 * (1 - m.open));
    const h = 0.35 + m.open * 1.75;
    const pts = side
      ? [x + half * 0.2, y - 0.4, x + half * 0.28, y + 0.1, x + half * 0.05, y + h, x - w * 0.6, y + h * 0.6, x - w, y + 0.1]
      : [x - w, y - 0.05, x - w * 0.45, y - 0.4, x + w * 0.45, y - 0.4, x + w, y - 0.05, x + w * 0.6, y + h * 0.75, x, y + h, x - w * 0.6, y + h * 0.75];
    const hole = p.path(pts, { soft: true, wob: 0 });
    p.g.fillStyle = '#3a1322';
    p.g.fill(hole);
    p.g.save();
    p.g.clip(hole);
    p.oval(x, y + h + 0.1, w * 0.7, h * 0.5, { fill: k.c('#c85a60'), ink: null, wob: 0 });
    const teeth = head.mouth === 'grin' || head.mouth === 'braces' || head.mouth === 'gap' ? 0.62 : 0.45;
    p.g.fillStyle = k.c('#fbf6ec');
    p.g.fillRect(x - w, y - 0.6, w * 2, 0.35 + teeth);
    if (head.mouth === 'braces') p.line([x - w, y - 0.1, x + w, y - 0.1], k.c('#8f97b4'), 0.3, { wob: 0 });
    if (head.mouth === 'gap' && !side) { p.g.fillStyle = '#3a1322'; p.g.fillRect(x - 0.14, y - 0.6, 0.28, 0.4 + teeth); }
    p.g.restore();
    p.g.strokeStyle = head.mouth === 'lips' ? lip : INK;
    p.g.lineWidth = head.mouth === 'lips' ? 0.55 : 0.42;
    p.g.stroke(hole);
    return;
  }
  const line = (pts: number[], w = 0.5) => p.line(pts, INK, w, { wob: 0 });
  const h = half;
  if (side) {
    const back = x - h;
    if (head.mouth === 'lips') p.shape([back, y - 0.05, x + 0.1, y - 0.7, x + 0.55, y - 0.1, x + 0.3, y + 0.65, back + 0.5, y + 0.4], { fill: lip, ink: null, soft: true, wob: 0 });
    if (head.mouth === 'grin' || head.mouth === 'braces') p.shape([back - 0.2, y - 0.65, x + 0.3, y - 0.3, x + 0.1, y + 0.55, back + 0.5, y + 0.3], { fill: k.c('#fbf6ec'), w: 0.4, soft: true, wob: 0 });
    else line(head.mouth === 'smile' || head.mouth === 'smirk' || head.mouth === 'gap' ? [back - 0.1, y - 0.65, back + 0.5, y, x + 0.35, y] : head.mouth === 'frown' ? [back - 0.1, y + 0.55, back + 0.5, y + 0.05, x + 0.35, y] : [back + 0.1, y, x + 0.35, y]);
    return;
  }
  if (head.mouth === 'smile') line([-h, y - 0.45, -h * 0.4, y + 0.25, h * 0.4, y + 0.25, h, y - 0.45]);
  if (head.mouth === 'flat') line([-h * 0.85, y, 0, y + 0.08, h * 0.85, y - 0.05]);
  if (head.mouth === 'smirk') line([-h * 0.75, y + 0.15, h * 0.3, y + 0.2, h * 1.05, y - 0.6]).line([h * 1.05, y - 0.95, h * 1.25, y - 0.4], k.c(k.skin.shade), 0.35, { wob: 0 });
  if (head.mouth === 'frown') line([-h * 0.9, y + 0.5, 0, y - 0.1, h * 0.9, y + 0.5]);
  if (head.mouth === 'wobble') line([-h, y + 0.1, -h * 0.5, y - 0.25, 0, y + 0.15, h * 0.5, y - 0.2, h, y + 0.2]);
  if (head.mouth === 'gap') { line([-h, y - 0.45, -h * 0.4, y + 0.2, h * 0.4, y + 0.2, h, y - 0.45]); p.shape([-0.85, y + 0.15, 0.85, y + 0.15, 0.7, y + 0.95, -0.7, y + 0.95], { fill: k.c('#fbf6ec'), w: 0.35, wob: 0 }).line([0, y + 0.2, 0, y + 0.95], INK, 0.42, { wob: 0 }); }
  if (head.mouth === 'grin' || head.mouth === 'braces') {
    const w = head.mouth === 'grin' ? h * 1.25 : h;
    p.shape([-w, y - 0.7, -w * 0.4, y - 0.35, w * 0.4, y - 0.35, w, y - 0.7, w * 0.6, y + 0.65, 0, y + 0.95, -w * 0.6, y + 0.65], { fill: k.c('#fbf6ec'), w: 0.45, soft: true, wob: 0 });
    if (head.mouth === 'braces') { p.line([-w * 0.8, y + 0.02, 0, y + 0.3, w * 0.8, y + 0.02], k.c('#7f88a8'), 0.28, { wob: 0 }); for (const u of [-1.1, -0.4, 0.4, 1.1]) p.oval(u, y + 0.24 - Math.abs(u) * 0.1, 0.24, 0.26, { fill: k.c('#aab2cc'), ink: null, wob: 0 }); }
    else for (const u of [-0.8, 0, 0.8]) p.line([u, y - 0.3, u, y + 0.75 - Math.abs(u) * 0.15], k.c('#c9c0c8'), 0.22, { wob: 0 });
  }
  if (head.mouth === 'lips') p.shape([-h * 0.85, y, -h * 0.3, y - 0.6, 0, y - 0.42, h * 0.3, y - 0.6, h * 0.85, y, h * 0.35, y + 0.72, -h * 0.35, y + 0.72], { fill: lip, ink: null, soft: true, wob: 0 }).line([-h * 0.85, y, 0, y + 0.08, h * 0.85, y], darker(k.skin.lip, 0.5), 0.35, { wob: 0 });
}

export function face(k: Kit, head: Head, m: Mood): void {
  if (k.view === 'back') return;
  const { p } = k;
  const shade = k.c(darker(k.skin.shade, 0.12));
  const side = k.view === 'side';
  const x = head.extra;
  if (side) {
    if (head.eyes !== 'shades') eye(k, 2.75, 0.85, head, m, 1);
    brow(k, 2.75, 0.95, head, m, 1);
    p.line([4.1 + NOSE[head.nose] * 0.7, -3.75, 3.75 + NOSE[head.nose] * 0.4, -4.35], shade, 0.4, { wob: 0 });
    if (x === 'freckles') for (const [i, j] of [[1.7, -4.4], [2.6, -4], [2.2, -3.4], [3.2, -4.5]]) p.oval(i, j, 0.25, 0.22, { fill: shade, ink: null, wob: 0 });
    if (x === 'blush') p.glow(1.9, -3.9, 1.8, '#ff6a5a', 0.3);
    if (x === 'mustache') p.stroke([4.7, -3.05, 3.8, -3.1, 2.7, -2.7], '#2a1d26', 0.95);
    if (x === 'bandage') p.shape([0.3, -4.6, 2.4, -4.2, 2.2, -3.1, 0.1, -3.5], { fill: k.c('#f0d4b0'), w: 0.4 }).box(0.85, -4.2, 0.8, 0.75, k.c('#d8b48c'));
    if (x === 'mole') p.oval(2.6, -2.7, 0.28, 0.28, { fill: INK, ink: null, wob: 0 });
    if (x === 'chin') p.line([3.3, -0.6, 3.6, -0.4], shade, 0.4, { wob: 0 });
    mouth(k, head, m, 4, 1.7, true);
    if (head.eyes === 'patch') p.line([4, -7.6, -5.4, -8.6], INK, 0.6, { wob: 0 });
    glasses(k, head);
    return;
  }
  for (const d of [-1, 1]) {
    if (head.eyes === 'patch' && d > 0) p.line([-4.9, -9.4, 0.6, -7.6, 4.9, -6.4], INK, 0.6, { wob: 0 }).shape([0.7, -7.7, 3.7, -7, 3.3, -4.7, 1.9, -4.2, 0.8, -5.2], { fill: '#1b1626', w: 0.45, soft: true });
    else if (head.eyes !== 'shades') eye(k, d * 2.1, 1.28, head, m, d);
    brow(k, d * 2.15, 1.3, head, m, d);
  }
  // A nose from the front is mostly its own shadow.
  const n = head.nose;
  const out = -k.from;
  if (n === 'button') p.line([-0.65, -3.85, 0, -3.5, 0.65, -3.85], shade, 0.5, { wob: 0 }).line([out * 0.75, -5, out * 0.95, -4.1], shade, 0.4, { wob: 0 });
  if (n === 'long') p.line([out * 0.5, -6.4, out * 0.85, -4.4, out * 1, -3.6, 0, -3.15, -out * 0.7, -3.5], shade, 0.5, { wob: 0 });
  if (n === 'wide') p.line([-1.2, -3.9, -0.9, -3.45, 0, -3.35, 0.9, -3.45, 1.2, -3.9], shade, 0.55, { wob: 0 }).line([out * 0.7, -5.2, out * 1.05, -4.4], shade, 0.4, { wob: 0 });

  if (x === 'freckles') for (const [i, j] of [[2.2, -4.3], [3.1, -4.5], [2.7, -3.7], [3.5, -3.9]]) for (const d of [-1, 1]) p.oval(d * i, j, 0.25, 0.22, { fill: shade, ink: null, wob: 0 });
  if (x === 'blush') for (const d of [-1, 1]) p.glow(d * 3.2, -3.9, 1.8, '#ff6a5a', 0.3);
  mouth(k, head, m, 0, 1.9, false);
  if (x === 'mustache') for (const d of [-1, 1]) p.stroke([0, -3.05, d * 1.1, -3.15, d * 2.2, -2.45], '#2a1d26', 0.95);
  if (x === 'bandage') p.shape([1.9, -4.5, 4.1, -4, 3.8, -2.9, 1.7, -3.4], { fill: k.c('#f0d4b0'), w: 0.4 }).box(2.5, -4.1, 0.85, 0.75, k.c('#d8b48c'));
  if (x === 'mole') p.oval(1.9, -3, 0.28, 0.28, { fill: INK, ink: null, wob: 0 });
  if (x === 'chin') p.line([0, -0.85, 0.05, -0.3], shade, 0.45, { wob: 0 });
  glasses(k, head);
}

// ---- Hair ----

const H = { orange: '#d9773a', brown: '#6a4632', black: '#2c2539', pink: '#f05c9c', chestnut: '#8e4e35', blond: '#eec568', white: '#f1ecdd', red: '#b5452e' } as const;

/** Hair over the top of a head, down to a hairline. */
function cap(k: Kit, hex: string, { puff = 0, fringe = -9.3, sides = -7, nape = -2.4, w = 0.62, part }: { puff?: number; fringe?: number; sides?: number; nape?: number; w?: number; part?: number } = {}): void {
  const f = puff;
  const lift = 0.7 + f;
  if (k.view === 'front') {
    const x = part ?? 0;
    k.cloth([
      -4.6, sides, -5.35 - f * 0.9, sides - 0.4, -5.55 - f, -9.4, -4 - f * 0.8, -12.6 - f * 0.7, 0, -12.9 - lift, 4 + f * 0.8, -12.6 - f * 0.7, 5.55 + f, -9.4, 5.35 + f * 0.9, sides - 0.4, 4.6, sides,
      4.45, -8.6, 3, fringe + 0.2, x + 0.4, fringe - 0.5, x - 0.3, fringe - 0.6, -3, fringe + 0.3, -4.45, -8.6,
    ], hex, { w });
  } else if (k.view === 'side') {
    k.cloth([
      3.5, fringe - 0.1, 4 + f * 0.3, fringe - 1.2, 3.4 + f * 0.3, -12.1 - f * 0.7, 0.4, -12.9 - lift, -3.5 - f * 0.5, -12.4 - f * 0.8, -6 - f, -9.4, -5.8 - f, -6, -4.7 - f * 0.6, nape, -2.6, nape + 0.2,
      -2.1, -4.6, -1.9, -8, -0.6, -8.5, 0.2, sides, 0.9, sides, 1.2, -8.8, 2.2, fringe,
    ], hex, { w });
  } else {
    k.cloth([
      0, -12.9 - lift, 4 + f * 0.8, -12.6 - f * 0.7, 5.55 + f, -9.4, 5.3 + f, -5.4, 4 + f * 0.6, nape + 0.2, 1.6, nape + 0.7, -1.6, nape + 0.7, -4 - f * 0.6, nape + 0.2, -5.3 - f, -5.4, -5.55 - f, -9.4, -4 - f * 0.8, -12.6 - f * 0.7,
    ], hex, { w });
  }
}
/** A few hairs that catch the light, or don't. */
const strands = (k: Kit, hex: string, list: number[][], w = 0.4) => { for (const pts of list) k.p.stroke(pts, k.c(hex), w); };

export interface Do {
  /** Hangs behind the head and shoulders. */
  behind?: (k: Kit, m: Mood) => void;
  top: (k: Kit, m: Mood) => void;
}
export const cuts: Record<string, Do> = {
  perm: {
    behind: (k, m) => {
      if (k.view === 'side') return;
      curls(k, H.orange, [[-6.4, -8.4, 2.6], [6.4, -8.4, 2.6], [-6.8, -4.8, 2.7], [6.8, -4.8, 2.7], [-5.6 + m.drag * 0.3, -1.4, 2.6], [5.6 + m.drag * 0.3, -1.4, 2.6]]);
    },
    top: (k, m) => {
      if (k.view === 'front') curls(k, H.orange, [[-5.7, -10.8, 2.3], [5.7, -10.8, 2.3], [-3.7, -13.2, 2.4], [3.7, -13.2, 2.4], [0, -14.2, 2.6], [-1.9, -11.2, 1.8], [1.9, -11.2, 1.8], [-4.3, -10.1, 1.5], [4.3, -10.1, 1.5]]);
      else if (k.view === 'back') curls(k, H.orange, [[-6, -3.6, 2.6], [6, -3.6, 2.6], [-6.6, -7.4, 2.7], [6.6, -7.4, 2.7], [-5.2, -11, 2.6], [5.2, -11, 2.6], [-3, -13.4, 2.4], [3, -13.4, 2.4], [0, -14, 2.4], [0, -10, 3.4], [-3, -6.6, 3], [3, -6.6, 3], [0, -4, 3.2], [-3.2, -1.9, 2.4], [3.2, -1.9, 2.4], [0, -1.2, 2.4]]);
      else curls(k, H.orange, [[-6 + m.drag * 0.2, -2.6, 2.7], [-7 + m.drag * 0.2, -6.4, 2.8], [-6.4, -10.2, 2.7], [-4, -13, 2.6], [-0.6, -14, 2.6], [2.4, -12.8, 2.2], [-3.2, -4.2, 2.4], [-3.4, -8, 2.8], [-0.6, -10.8, 2.6], [1.9, -10.6, 1.6], [-3 + m.drag * 0.2, -1.2, 2]]);
    },
  },
  ballcap: {
    top: (k) => {
      cap(k, H.brown, { fringe: -8.9, sides: -6, nape: -2.8 });
      const red = CLOTH.red;
      if (k.view === 'front') {
        k.cloth([-5.4, -9, -5.3, -11.4, -3.4, -14, 0, -14.6, 3.4, -14, 5.3, -11.4, 5.4, -9, 0, -10], red);
        k.p.shape([-2.3, -13.6, 2.3, -13.6, 2.5, -10, -2.5, -10], { fill: k.c(CLOTH.white), w: 0.4, soft: true }).text('7', 0, -11.7, 3.4, k.c(CLOTH.blue));
        k.cloth([-5.7, -9.1, 0, -10.5, 5.7, -9.1, 5.1, -7.9, 0, -8.8, -5.1, -7.9], darker(red, 0.25));
      } else if (k.view === 'side') {
        k.cloth([-6, -8.4, -6, -11, -3.6, -14, 0, -14.7, 3, -13.6, 4.6, -11, 4.7, -8.9], red);
        k.cloth([4, -9.6, 7.6, -9.3, 9.3, -8.3, 8.6, -7.7, 4.2, -8.4], darker(red, 0.25));
        k.p.oval(-0.2, -14.7, 0.7, 0.5, { fill: k.c(red), w: 0.4 }).line([-0.2, -14.4, -1.4, -11.6, -1.2, -8.8], k.c(darker(red)), 0.35);
      } else {
        k.cloth([-5.5, -8, -5.4, -11.2, -3.4, -14, 0, -14.6, 3.4, -14, 5.4, -11.2, 5.5, -8, 2.4, -7.6, 2, -9.3, 0, -10, -2, -9.3, -2.4, -7.6], red);
        k.p.line([-2.4, -7.9, 2.4, -7.9], INK, 1.3, { wob: 0 }).line([-2.4, -7.9, 2.4, -7.9], k.c(darker(red, 0.2)), 0.8, { wob: 0 });
      }
    },
  },
  buns: {
    top: (k) => {
      const bun = (x: number, y: number) => { k.cloth([x - 2.7, y, x - 1.9, y - 2, x, y - 2.7, x + 1.9, y - 2, x + 2.7, y, x + 1.9, y + 2, x, y + 2.5, x - 1.9, y + 2], H.black); k.p.line([x - 1.4, y - 0.9, x + 0.2, y - 1.5, x + 1.3, y - 0.4, x + 0.2, y + 0.7, x - 0.8, y + 0.1], k.c(lighter(H.black, 0.22)), 0.4); k.p.line([x - 1.7, y + 2, x, y + 2.6, x + 1.7, y + 2], k.c(CLOTH.red), 0.9); };
      if (k.view === 'side') bun(-2.9, -14.4); else for (const d of [-1, 1]) bun(d * 4.1, -14);
      cap(k, H.black, { fringe: -9.4, sides: -7.4, nape: -3 });
      if (k.view !== 'side') k.p.line([0, -13.4, 0, k.view === 'back' ? -3 : -10], k.c(lighter(H.black, 0.2)), 0.35);
    },
  },
  mohawk: {
    top: (k) => {
      const stubble = darker(k.skin.base, 0.28);
      if (k.view === 'side') {
        k.p.shape([3.6, -10.6, 2.8, -12.2, 0, -12.8, -3.4, -12, -5.4, -9, -5, -5.4, -3.6, -4.2, -2.2, -5, -1.8, -8.2, 0.8, -8.6], { fill: k.c(stubble), ink: null, soft: true });
        k.cloth([3.9, -10.4, 5, -13.4, 3, -13, 2.8, -16.4, 0.4, -14, -0.8, -17.2, -2.6, -14.2, -4.8, -16, -5.2, -12.6, -7.6, -12.8, -6.4, -9.8, -8, -8.6, -6.2, -6.8, -6.6, -4.4, -4.8, -4.6, -5, -8.8, -3, -11.6, 0.4, -12.5, 2.8, -11.5], H.pink, { soft: false });
      } else {
        const low = k.view === 'back' ? -3 : -10;
        k.p.shape([-4.7, -8.6, -4.2, -11.2, 0, -12.8, 4.2, -11.2, 4.7, -8.6, 3, k.view === 'back' ? -4 : -9.8, -3, k.view === 'back' ? -4 : -9.8], { fill: k.c(stubble), ink: null, soft: true });
        k.cloth([-1.5, low, -1.8, -12, -2.4, -14.6, -1.2, -14.4, -1, -17.4, 0.1, -15.4, 1.3, -17.2, 1.3, -14.4, 2.4, -14.4, 1.8, -12, 1.5, low, 0, low + 0.7], H.pink, { soft: false });
      }
    },
  },
  mullet: {
    behind: (k, m) => { if (k.view === 'front') for (const d of [-1, 1]) k.cloth(both([3.4, -7, 5.6, -5, 6.2 + d * m.drag * 0.3, 0, 5.4 + d * m.drag * 0.5, 4, 3, 3.6, 2.4, -2], d), H.chestnut); },
    top: (k, m) => {
      if (k.view === 'back') k.cloth([-5, -6, 5, -6, 5.6, 0, 4.8 + m.drag * 0.4, 4.6, 2.2, 4, 0.4, 5.4, -1.8, 4.1, -4.4 + m.drag * 0.4, 4.8, -5.6, 0], H.chestnut);
      if (k.view === 'side') k.cloth([-1.6, -8, -5.4, -8, -6.6 + m.drag * 0.3, -2, -7.2 + m.drag * 0.6, 3.6, -4.4 + m.drag * 0.4, 3, -3, -1.4, -2, -4.4], H.chestnut);
      cap(k, H.chestnut, { puff: 0.7, fringe: -8.9, sides: -6.4, nape: -3.4 });
      strands(k, darker(H.chestnut), k.view === 'front' ? [[-3.6, -13, -4.4, -10, -4.6, -8], [-0.4, -13.6, -1.2, -11, -2, -9.6], [2, -13.4, 2.8, -11, 2.4, -9.4]] : k.view === 'side' ? [[-3, -12, -5, -7, -5.6, 1], [-1, -12.6, -3.2, -8, -4.2, -1]] : [[-2.6, -12, -3, -4, -3.2, 3], [0.4, -12.6, 0.6, -4, 0.2, 4], [3, -11.6, 3.2, -4, 3.4, 3]]);
    },
  },
  flattop: {
    top: (k) => {
      if (k.view === 'side') k.cloth([3.5, -9.6, 4.6, -15.4, -5.4, -15.8, -5.9, -9, -5, -4.2, -3, -4.4, -2, -8.2, 0.5, -7.2, 1.3, -9.2], H.black, { soft: false });
      else if (k.view === 'front') k.cloth([-4.6, -7.6, -5.1, -9, -5.3, -15.4, 5.3, -15.4, 5.1, -9, 4.6, -7.6, 4.2, -9.4, 0, -10, -4.2, -9.4], H.black, { soft: false });
      else k.cloth([-5.3, -15.4, 5.3, -15.4, 5.2, -7, 3.8, -3.4, 0, -2.8, -3.8, -3.4, -5.2, -7], H.black, { soft: false });
      const [l, r] = k.view === 'side' ? [-4.6, 3.8] : [-4.5, 4.5];
      for (let x = l; x <= r; x += 1.1) k.p.line([x, -15.2, x + 0.1, -14.2], k.c(lighter(H.black, 0.25)), 0.35, { wob: 0.1 });
    },
  },
  afro: {
    behind: (k) => { if (k.view === 'front') cloud(k, H.black, 0, -9.4, 8.7, 8); },
    top: (k) => {
      if (k.view === 'front') k.cloth([-4.9, -6.6, -6.4, -8.4, -6.4, -12, -3.6, -15.4, 0, -16, 3.6, -15.4, 6.4, -12, 6.4, -8.4, 4.9, -6.6, 4.4, -8.8, 2.6, -9.8, 0, -10.2, -2.6, -9.8, -4.4, -8.8], H.black, { w: 0 });
      else if (k.view === 'back') cloud(k, H.black, 0, -9.2, 8.7, 8.2);
      else {
        cloud(k, H.black, -2.4, -9.8, 8, 7.8, (x, y) => !(x > 1.2 && y > -9.4) && !(x > -1.8 && y > -7.6));
      }
      const [x, y] = k.view === 'side' ? [-4.4, -15.6] : [4.4, -14.8];
      if (k.view !== 'back') { for (const n of [-0.9, -0.3, 0.3, 0.9]) k.p.line([x + n, y, x + n * 0.9 - 0.4, y + 3], k.c(CLOTH.yellow), 0.35, { wob: 0 }); k.p.shape([x - 1.4, y + 0.2, x + 1.4, y + 0.2, x + 1.9, y - 2.4, x + 0.9, y - 3.4, x - 0.5, y - 3.4, x - 1.1, y - 2.4], { fill: k.c(CLOTH.yellow), shade: k.c(darker(CLOTH.yellow)), w: 0.4 }); }
      const dots = k.view === 'front' ? [[-4, -13.4], [-1, -14.6], [2, -13.8], [-2.4, -12], [0.6, -11.9], [4, -11.2], [-5, -10]] : [[-5, -13], [-2, -14.4], [-6.6, -9.4], [-3.6, -10.6], [-5, -6.4], [-1, -12]];
      for (const [i, j] of dots) k.p.line([i - 0.7, j + 0.2, i, j - 0.4, i + 0.6, j + 0.1], k.c(lighter(H.black, 0.16)), 0.4);
    },
  },
  sidepony: {
    behind: (k, m) => {
      if (k.view !== 'front') return;
      k.cloth([5, -13, 7.6, -14.4, 9.6, -12, 10 + m.drag * 0.5, -6, 9 + m.drag, 0.6, 7 + m.drag * 0.8, 1.2, 6.8 + m.drag * 0.4, -5, 5.6, -10], H.blond);
      strands(k, darker(H.blond), [[7, -13, 8.6, -8, 8 + m.drag, 0]]);
    },
    top: (k, m) => {
      if (k.view === 'back') k.cloth([-5, -13, -7.6, -14.4, -9.6, -12, -10 + m.drag * 0.5, -6, -9 + m.drag, 0.6, -7 + m.drag * 0.8, 1.2, -6.8 + m.drag * 0.4, -5, -5.6, -10], H.blond);
      cap(k, H.blond, { fringe: -8.9, sides: -6, nape: -2.6, part: -2 });
      if (k.view === 'side') { k.cloth([-1, -12.6, -3.6, -13.2, -5 + m.drag * 0.2, -9, -4.8 + m.drag * 0.6, -2, -3 + m.drag, 1.6, -1.4 + m.drag * 0.6, 0.6, -1.6 + m.drag * 0.2, -6, 0, -10.4], H.blond); k.p.line([-3.4, -12, -0.4, -10.8], k.c(CLOTH.cyan), 1.5); strands(k, darker(H.blond), [[-2.4, -11, -3, -6, -2.6 + m.drag, 0]]); }
      if (k.view === 'front') { k.p.line([4.9, -12.6, 6.6, -10.6], INK, 2.1).line([4.9, -12.6, 6.6, -10.6], k.c(CLOTH.cyan), 1.5); strands(k, darker(H.blond), [[-2, -12.8, 0.6, -11.4, 3.6, -9.8], [-2.2, -12.6, -3.6, -11, -4.4, -8.8], [-1.6, -13.2, 2.4, -12.8, 4.4, -11.6]]); }
      if (k.view === 'back') { k.p.line([-4.9, -12.6, -6.6, -10.6], INK, 2.1).line([-4.9, -12.6, -6.6, -10.6], k.c(CLOTH.cyan), 1.5); strands(k, darker(H.blond), [[4, -9, 0, -11, -4.4, -11.8], [4.2, -5, 0, -8, -4.6, -11], [2, -3.2, -2, -6, -4.8, -10.4]]); }
    },
  },
  bowl: {
    top: (k) => {
      if (k.view === 'front') k.cloth([-5.1, -5.6, -5.9, -7, -5.8, -10.4, -3.8, -13.4, 0, -14.2, 3.8, -13.4, 5.8, -10.4, 5.9, -7, 5.1, -5.6, 4.5, -8.3, 0, -8.7, -4.5, -8.3], H.brown);
      else if (k.view === 'side') { k.p.shape([-2, -5, -5.3, -5, -4.4, -2.8, -2.8, -3], { fill: k.c(darker(k.skin.base, 0.3)), ink: null, soft: true }); k.cloth([4.2, -8.3, 4.6, -10, 3, -13.2, 0, -14.2, -3.6, -13.4, -6.2, -10, -6.2, -5.2, -1.6, -5.4, 0.6, -5.8, 1.4, -8.2], H.brown); }
      else { k.p.shape([-4, -5, 4, -5, 3, -2.4, -3, -2.4], { fill: k.c(darker(k.skin.base, 0.3)), ink: null, soft: true }); k.cloth([-5.9, -5, -5.9, -10, -3.8, -13.4, 0, -14.2, 3.8, -13.4, 5.9, -10, 5.9, -5, 0, -4.5], H.brown); }
      strands(k, lighter(H.brown, 0.22), k.view === 'side' ? [[-1, -13, 0, -10, 0, -7], [1.4, -12.6, 2.8, -10.6, 3.4, -8.8], [-3, -12.4, -4.2, -9, -4.2, -6]] : [[-1.4, -13.2, -2.8, -11, -3.2, -8.8], [1, -13.2, 1.6, -11, 1.6, -9], [3, -12.6, 4.4, -10.4, 4.8, -7.4]]);
    },
  },
  feathered: {
    behind: (k, m) => { if (k.view === 'front') for (const d of [-1, 1]) k.cloth(both([3.6, -8, 6.6, -6, 6.8 + d * m.drag * 0.4, -1, 5.4 + d * m.drag * 0.7, 2.8, 3.4, 1.6, 2.6, -3], d), H.blond); },
    top: (k, m) => {
      if (k.view === 'front') {
        for (const d of [-1, 1]) {
          k.cloth(both([0, -13.9, 3.2, -14.2, 6, -12, 7.2, -8.8, 6.6, -5.6, 7.4, -3.2, 5.6, -3.2, 5, -5.6, 4.8, -8, 3.4, -9.8, 1, -11.4, 0, -11.6], d), H.blond);
          strands(k, darker(H.blond), [both([0.8, -13, 3.6, -11.6, 5.6, -8, 5.8, -5], d), both([1.6, -13.4, 4.8, -12, 6.4, -8.8], d)]);
        }
      } else if (k.view === 'side') {
        k.cloth([3.6, -10, 4, -12.4, 1.6, -14.2, -2.6, -14, -6.2, -10.8, -6.9 + m.drag * 0.3, -5, -7.6 + m.drag * 0.6, 0.6, -5 + m.drag * 0.6, 1.6, -4 + m.drag * 0.3, -1, -2.4, -3, -0.4, -4.4, -0.8, -6.6, 0.9, -7.8, 2.2, -9.6], H.blond);
        strands(k, darker(H.blond), [[2.6, -11.6, -1, -10, -3, -5, -4.6, -0.4], [1, -13, -3, -11.4, -5.2, -6, -6, 0]]);
      } else {
        k.cloth([0, -14.2, 4, -13.2, 6.6, -9.6, 6.6, -4, 7 + m.drag * 0.4, 0.4, 4.6 + m.drag * 0.4, 1.8, 2, 0.8, 0, 2, -2, 0.8, -4.6 + m.drag * 0.4, 1.8, -7 + m.drag * 0.4, 0.4, -6.6, -4, -6.6, -9.6, -4, -13.2], H.blond);
        strands(k, darker(H.blond), [[0, -13.4, 0, -6, 0, 0.8], [-1.4, -12.6, -3.4, -6, -4, 0.4], [1.4, -12.6, 3.4, -6, 4, 0.4]]);
      }
    },
  },
  spikes: {
    top: (k) => {
      if (k.view === 'front') k.cloth([-4.7, -7.4, -6.4, -9.6, -5, -10.2, -6.6, -13.2, -3.8, -12.8, -3.6, -16, -1.2, -13.6, 0.2, -16.8, 1.4, -13.6, 4, -15.8, 3.9, -12.7, 6.6, -13, 5, -10, 6.4, -9.4, 4.7, -7.4, 4.2, -9.2, 2.4, -10.2, 1.2, -9, -0.2, -10.4, -1.8, -9, -3, -10.2, -4.2, -9], H.white, { soft: false });
      else if (k.view === 'side') k.cloth([3.6, -9.4, 5.6, -11.8, 3.4, -12, 3.8, -15, 1.2, -13.4, 0.2, -16.6, -1.6, -13.8, -4.2, -16, -4.4, -12.6, -7.4, -13, -6, -9.8, -8, -8.4, -5.8, -7, -6.4, -4.4, -3, -4.2, -2, -8.2, 0.4, -7, 1.4, -9.2], H.white, { soft: false });
      else k.cloth([-5, -5, -6.6, -7.6, -5.2, -8.4, -6.8, -11.4, -5, -11.6, -4.8, -14.6, -2.4, -13.4, -0.4, -16.6, 1.4, -13.6, 4.4, -15, 4.8, -11.8, 6.8, -11.6, 5.2, -8.6, 6.6, -7.4, 5, -5, 2.6, -3.4, 0.8, -4.6, -1, -2.8, -2.8, -4.4], H.white, { soft: false });
      strands(k, '#b8a878', k.view === 'side' ? [[-1, -11, -0.6, -14], [-4, -10, -4.8, -13], [1.6, -11, 2.6, -13.4]] : [[-3, -11, -3.6, -14.4], [0, -11.4, 0.2, -15], [3, -11, 3.8, -14], [-4.6, -9.6, -5.8, -12]]);
    },
  },
  braids: {
    behind: (k, m) => { if (k.view === 'front') for (const d of [-1, 1]) braid(k, d * 5.6, -4, m.drag); },
    top: (k, m) => {
      cap(k, H.red, { fringe: -9.4, sides: -5.6, nape: -3 });
      if (k.view === 'side') braid(k, -3.2, -4.4, m.drag * 1.2);
      if (k.view === 'back') for (const d of [-1, 1]) braid(k, d * 4.6, -4.4, m.drag);
      if (k.view !== 'side') k.p.line([0, -13.4, 0, k.view === 'back' ? -2.6 : -10], k.c(k.skin.shade), 0.5);
      strands(k, darker(H.red), k.view === 'side' ? [[2.4, -11.4, -1, -10.6, -3.4, -6], [0.4, -12.8, -3.4, -11, -4.6, -6.6]] : [[-0.6, -12.6, -3.4, -11, -4.8, -7], [0.6, -12.6, 3.4, -11, 4.8, -7]]);
    },
  },
  beanie: {
    top: (k) => {
      cap(k, H.black, { fringe: -8.6, sides: -6, nape: -3 });
      const [l, r] = k.view === 'side' ? [-6.3, 4.6] : [-5.7, 5.7];
      const m = (l + r) / 2;
      const low = k.view === 'side' ? -8.4 : -8.6;
      k.cloth([l + 0.2, low - 2, l + 1, -13.4, m, -15.6, r - 1, -13.4, r - 0.2, low - 2], CLOTH.green);
      for (let x = l + 1.6; x < r - 0.6; x += 1.4) k.p.line([x, low - 2.2, m + (x - m) * 0.8, -12.8, m + (x - m) * 0.3, -14.8], k.c(darker(CLOTH.green)), 0.35, { wob: 0.05 });
      k.cloth([l - 0.1, low - 2.4, m, low - 3, r + 0.1, low - 2.4, r + 0.1, low + 0.1, m, low - 0.5, l - 0.1, low + 0.1], CLOTH.yellow);
      for (let x = l + 1; x < r; x += 1.1) k.p.line([x, low - 2.4, x, low - 0.3], k.c(darker(CLOTH.yellow)), 0.35, { wob: 0.05 });
      k.p.oval(m, -16, 1.8, 1.6, { fill: k.c(CLOTH.yellow), shade: k.c(darker(CLOTH.yellow)), w: 0.55, wob: 0.3 });
    },
  },
  pompadour: {
    top: (k) => {
      if (k.view === 'front') { cap(k, H.black, { fringe: -10, sides: -6.4 }); k.cloth([-4.6, -10.4, -5.6, -13, -4, -16.4, 0.6, -17.2, 5, -15.6, 5.6, -12.4, 4.2, -10, 0, -10.8], H.black); k.p.stroke([-3.8, -14.4, -0.4, -15.8, 3.6, -14.4], k.c('#8a86c0'), 0.9); k.p.line([-4, -11.4, 0, -12.4, 4.4, -11.4], k.c(lighter(H.black, 0.2)), 0.35); }
      if (k.view === 'side') { cap(k, H.black, { fringe: -10, sides: -6, nape: -2.6 }); k.cloth([2.2, -10.2, 5.6, -10.8, 7.2, -13, 5.6, -16, 1.4, -17, -3.4, -15, -5.6, -11.6, -3, -10.6], H.black); k.p.stroke([5, -14.4, 1.4, -15.6, -2.6, -13.8], k.c('#8a86c0'), 0.9); k.p.line([4.8, -11.8, 2, -12.8, -3, -11.6, -5, -7], k.c(lighter(H.black, 0.2)), 0.35); }
      if (k.view === 'back') { k.cloth([-5, -11, -4.4, -15.6, 0, -16.8, 4.4, -15.6, 5, -11], H.black); cap(k, H.black, { nape: -2.6 }); strands(k, lighter(H.black, 0.22), [[-4, -10, -1, -7, -0.2, -3], [4, -10, 1, -7, 0.2, -3], [0, -12, 0, -7, 0, -3]]); }
    },
  },
  buzz: {
    top: (k) => {
      const c = k.c(darker(H.brown, 0.1));
      const pts = k.view === 'side' ? [3.7, -9.8, 3, -12, 0.2, -13.1, -3.6, -12.4, -5.8, -9.4, -5.6, -6, -4.4, -3.6, -2.6, -4, -2, -8, 0.5, -7.2, 1, -9]
        : k.view === 'front' ? [-4.7, -7.4, -5, -10, -3.4, -12.6, 0, -13.2, 3.4, -12.6, 5, -10, 4.7, -7.4, 4.1, -9.4, 0, -10.2, -4.1, -9.4]
          : [-4.9, -6, -5, -10, -3.4, -12.6, 0, -13.2, 3.4, -12.6, 5, -10, 4.9, -6, 3, -3.2, 0, -2.8, -3, -3.2];
      k.p.shape(pts, { fill: c, shade: k.c(darker(H.brown, 0.4)), w: 0.5, soft: true, by: k.by });
      k.p.within(pts, () => { for (let i = 0; i < 60; i++) { const [x, y] = [-6 + ((i * 7.3) % 12), -13 + ((i * 3.7) % 11)]; k.p.line([x, y, x + 0.12, y + 0.4], k.c(lighter(H.brown, 0.18)), 0.2, { wob: 0 }); } }, { soft: true });
      if (k.view !== 'back') { const x = k.view === 'side' ? -1.2 : 2.6; k.p.line([x, -11.6, x + 1.2, -10.6], k.c(k.skin.base), 0.8); }
    },
  },
  curtain: {
    behind: (k, m) => { if (k.view === 'front') for (const d of [-1, 1]) k.cloth(both([2, -9, 6, -8, 6.6 + d * m.drag * 0.3, 0, 6.8 + d * m.drag * 0.8, 10.6, 3.6 + d * m.drag * 0.7, 11.4, 2.6, 2], d), H.black); },
    top: (k, m) => {
      if (k.view === 'front') for (const d of [-1, 1]) k.cloth(both([0, -13.8, 3.4, -13.4, 5.7, -10.4, 6, -5, 6.2 + d * m.drag * 0.2, 0, 4.5, 0.6, 4.3, -4, 4.1, -7.8, 2.4, -10.4, 0, -11.4], d), H.black);
      if (k.view === 'side') { k.cloth([3.4, -10.4, 3.4, -12.4, 0.6, -13.8, -3.4, -13.2, -6, -10, -6.4 + m.drag * 0.2, -2, -7.2 + m.drag, 9.8, -4 + m.drag, 11, -1.6 + m.drag * 0.6, 8, -1.2 + m.drag * 0.1, -2, -0.2, -6.6, 1.6, -9.4], H.black); strands(k, lighter(H.black, 0.22), [[0, -12, -2.6, -7, -3, 0, -3.6 + m.drag * 0.8, 8], [-2, -12.4, -4.6, -8, -5, 0, -5.6 + m.drag * 0.9, 8]]); }
      if (k.view === 'back') { k.cloth([0, -13.8, 3.8, -13, 5.8, -10, 6.2, -2, 6.4 + m.drag * 0.8, 9.6, 3 + m.drag * 0.8, 11, 0 + m.drag * 0.8, 10.2, -3 + m.drag * 0.8, 11, -6.4 + m.drag * 0.8, 9.6, -6.2, -2, -5.8, -10, -3.8, -13], H.black); strands(k, lighter(H.black, 0.22), [[-3, -8, -3.4, 0, -3 + m.drag * 0.7, 9], [0, -8, 0.2, 0, m.drag * 0.7, 9], [3, -8, 3.4, 0, 3 + m.drag * 0.7, 9]]); }
      // Over the top, holding it back, as far as that goes.
      const band = k.view === 'side' ? [-1, -13.9, -1.5, -11, -1.3, -8.2] : [-5.6, -9.6, -4.2, -12.3, 0, -13.7, 4.2, -12.3, 5.6, -9.6];
      k.p.line(band, INK, 1.9, { wob: 0.05 }).line(band, k.c(CLOTH.pink), 1.25, { wob: 0.05 });
    },
  },

  // ---- Grown-ups ----

  bald: {
    top: (k) => {
      // Three hairs, combed with purpose.
      const gray = '#a9a2b0';
      const c = k.c(gray);
      if (k.view === 'side') { k.cloth([-1.8, -8, -4.4, -8.6, -6, -7, -5.4, -4, -3.6, -3.4, -2.2, -4.6], gray); for (const n of [0, 0.8, 1.6]) k.p.line([-4.6, -9 - n, -1.6, -12.8 - n * 0.3, 2.6 - n * 0.4, -11.9 - n * 0.4], c, 0.4); }
      else { for (const d of [-1, 1]) k.cloth(both([4.4, -9, 5.9, -8.4, 6.1, -5.6, 4.7, -4.6, 4.4, -6.6], d), gray); if (k.view === 'back') k.cloth([-4.8, -7.6, 0, -6.8, 4.8, -7.6, 4.4, -4.4, 0, -3.4, -4.4, -4.4], gray); for (const n of [0, 0.9, 1.8]) k.p.line([-4.6, -9.6 - n * 0.7, -1, -12.6 - n * 0.4, 3.4, -10.9 - n * 0.7], c, 0.4); }
    },
  },
  set: {
    top: (k) => curls(k, '#cbc6da', k.view === 'side' ? [[-5, -4.6, 1.9], [-5.8, -7.6, 2], [-5, -10.6, 2.1], [-2.8, -12.8, 2.1], [0, -13.4, 2.1], [2.3, -12, 1.8], [-2.8, -7.6, 1.9], [-1.6, -10.4, 2], [2.2, -10.4, 1.4]]
      : [[-5.2, -5.6, 1.8], [5.2, -5.6, 1.8], [-5.8, -8.6, 2], [5.8, -8.6, 2], [-4.6, -11.6, 2.1], [4.6, -11.6, 2.1], [-2.2, -13.4, 2.1], [2.2, -13.4, 2.1], [0, -13.8, 1.9], [-3.2, -10.6, 1.6], [3.2, -10.6, 1.6], [0, -11.4, 1.9]]),
  },
  paperhat: {
    top: (k) => {
      cap(k, H.black, { fringe: -9, sides: -6.2, nape: -3 });
      k.cloth([-5.7, -9.6, 0, -10.8, 5.7, -9.6, 5, -13.4, 0, -15, -5, -13.4], CLOTH.white, { soft: false });
      k.p.line([-5.6, -10.3, 0, -11.5, 5.6, -10.3], k.c(CLOTH.red), 0.7).line([0, -15, 0, -11.6], k.c('#b9b2c4'), 0.35);
    },
  },
};

function curls(k: Kit, hex: string, list: number[][]): void {
  // Ink behind all of them first, so that they read as one head of hair.
  for (const [x, y, r] of list) k.p.oval(x, y, r + 0.45, r + 0.45, { fill: INK, ink: null, wob: 0.15 });
  for (const [x, y, r] of list) k.p.oval(x, y, r, r, { fill: k.c(hex), shade: k.c(darker(hex, 0.3)), ink: null, by: [-k.from * r * 0.45, r * 0.3], wob: 0.15 });
  for (const [x, y, r] of list) k.p.line([x - r * 0.5, y + r * 0.2, x - r * 0.2, y - r * 0.5, x + r * 0.45, y - r * 0.35], k.c(lighter(hex, 0.3)), 0.35, { wob: 0.1 });
}
/** A round of hair with an edge like a cloud's. */
function cloud(k: Kit, hex: string, x: number, y: number, rx: number, ry: number, keep: (x: number, y: number) => boolean = () => true): void {
  const pts: number[] = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const r = 1 + (i % 2 ? 0.035 : -0.02);
    let [px, py] = [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r];
    // Pull in what would cover the face.
    for (let n = 0; n < 40 && !keep(px, py); n++) { px += (x - 2 - px) * 0.05; py += (y - 1 - py) * 0.04; }
    pts.push(px, py);
  }
  k.cloth(pts, hex);
}
function braid(k: Kit, x: number, y: number, drag: number): void {
  for (let i = 6; i >= 0; i--) {
    const d = (i / 6) ** 1.5 * drag;
    k.p.oval(x + d, y + i * 1.9, 1.6 - i * 0.06, 1.3, { fill: k.c(H.red), shade: k.c(darker(H.red)), w: 0.5, by: k.by }).line([x + d - 0.9, y + i * 1.9 - 0.4, x + d, y + i * 1.9 + 0.5, x + d + 0.9, y + i * 1.9 - 0.4], k.c(darker(H.red)), 0.35, { wob: 0 });
  }
  k.p.oval(x + drag, y + 13.2, 1.1, 0.9, { fill: k.c(CLOTH.yellow), w: 0.4 }).shape([x + drag - 0.7, y + 13.8, x + drag + 0.7, y + 13.8, x + drag * 1.2 + 0.9, y + 16.4, x + drag * 1.2, y + 15.8, x + drag * 1.2 - 0.9, y + 16.4], { fill: k.c(H.red), w: 0.4 });
}
