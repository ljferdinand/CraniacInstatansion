/**
 * Sixteen faces. Hair is separate, so every head has to look finished bald. Skin is separate too, so no face or
 * expression belongs to a color, and every face has to look like a person in all of them.
 */
import type { Painter, View } from './painter.ts';

type Shape = 'round' | 'square' | 'long' | 'heart' | 'pear';
type Eyes = 'dots' | 'sleepy' | 'round glasses' | 'square glasses' | 'shades' | 'lashes' | 'patch';
type Nose = 'button' | 'long' | 'wide';
type Mouth = 'smile' | 'flat' | 'smirk' | 'grin' | 'wobble' | 'braces' | 'frown' | 'gap' | 'lips';

export interface Head {
  id: string;
  /** For the cast sheet, and for anyone describing this kid. */
  label: string;
  shape: Shape;
  eyes: Eyes;
  brows?: 'thin' | 'thick' | 'one' | 'worried';
  nose: Nose;
  mouth: Mouth;
  extra?: 'freckles' | 'mustache' | 'blush' | 'bandage' | 'mole' | 'big ears' | 'earrings' | 'chin';
}

export const heads: Head[] = [
  { id: 'cateye', label: 'Big glasses', shape: 'heart', eyes: 'square glasses', nose: 'button', mouth: 'lips' },
  { id: 'snacker', label: 'Round and hopeful', shape: 'pear', eyes: 'dots', brows: 'thin', nose: 'button', mouth: 'smile', extra: 'blush' },
  { id: 'fixer', label: 'Steady gaze', shape: 'round', eyes: 'lashes', brows: 'thin', nose: 'button', mouth: 'smirk', extra: 'earrings' },
  { id: 'freckles', label: 'Freckles', shape: 'round', eyes: 'dots', nose: 'button', mouth: 'gap', extra: 'freckles' },
  { id: 'shades', label: 'Shades at night', shape: 'square', eyes: 'shades', nose: 'wide', mouth: 'smirk', extra: 'chin' },
  { id: 'professor', label: 'Owl glasses', shape: 'long', eyes: 'round glasses', nose: 'button', mouth: 'flat' },
  { id: 'sleepy', label: 'Half asleep', shape: 'pear', eyes: 'sleepy', brows: 'thick', nose: 'wide', mouth: 'flat' },
  { id: 'braces', label: 'Braces', shape: 'heart', eyes: 'lashes', nose: 'button', mouth: 'braces', extra: 'blush' },
  { id: 'monobrow', label: 'One long eyebrow', shape: 'square', eyes: 'dots', brows: 'one', nose: 'button', mouth: 'smirk' },
  { id: 'worrier', label: 'Born worried', shape: 'long', eyes: 'dots', brows: 'worried', nose: 'long', mouth: 'wobble' },
  { id: 'mustache', label: 'Early mustache', shape: 'round', eyes: 'dots', brows: 'thick', nose: 'wide', mouth: 'flat', extra: 'mustache' },
  { id: 'scrapper', label: 'Bandage on the cheek', shape: 'square', eyes: 'lashes', nose: 'button', mouth: 'smirk', extra: 'bandage' },
  { id: 'jugs', label: 'Excellent ears', shape: 'long', eyes: 'dots', brows: 'worried', nose: 'long', mouth: 'gap', extra: 'big ears' },
  { id: 'starlet', label: 'Beauty mark', shape: 'heart', eyes: 'lashes', brows: 'thin', nose: 'button', mouth: 'lips', extra: 'mole' },
  { id: 'captain', label: 'Eye patch, no reason given', shape: 'long', eyes: 'patch', brows: 'thick', nose: 'long', mouth: 'flat' },
  { id: 'grin', label: 'Big grin', shape: 'pear', eyes: 'dots', brows: 'thick', nose: 'button', mouth: 'grin' },
];

/** Half the width of the face on each row from 3 to 15. */
const HALF: Record<Shape, number[]> = {
  round: [5, 6, 7, 8, 8, 8, 8, 8, 8, 8, 7, 6, 4],
  square: [6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6],
  long: [4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 4],
  heart: [5, 6, 7, 8, 8, 8, 8, 8, 7, 7, 6, 4, 3],
  pear: [4, 5, 6, 7, 7, 7, 8, 8, 9, 9, 9, 8, 6],
};
const TOP = 3;
const EYE = 8;
const MOUTH = 13;

export function paintHead(p: Painter, head: Head, view: View, talking: boolean): void {
  if (view === 'side') return side(p, head, talking);
  const half = HALF[head.shape];
  p.box(10, 15, 13, 17, 'S');
  half.forEach((h, i) => p.box(12 - h, TOP + i, 11 + h, TOP + i, 's'));
  const ear = 12 - Math.max(...half.slice(5, 9)) - 1;
  p.both(ear, 8, ear, 11, 's');
  if (head.extra === 'big ears') p.both(ear - 2, 7, ear, 11, 's').both(ear - 1, 9, ear - 1, 10, 'S');
  p.shade('s', 0, 15);
  if (head.extra === 'earrings') p.both(ear, 12, ear, 13, 'y');
  if (view === 'back') {
    p.box(9, 15, 14, 15, 'S');
    return;
  }

  const e = head.eyes;
  if (e === 'dots') p.both(8, EYE, 8, EYE + 1, 'k');
  if (e === 'lashes') p.both(7, EYE - 1, 9, EYE - 1, 'k').both(7, EYE, 9, EYE + 1, 'w').both(8, EYE, 8, EYE + 1, 'k').both(6, EYE - 2, 6, EYE - 2, 'k');
  if (e === 'sleepy') p.both(7, EYE - 1, 9, EYE - 1, 'S').both(7, EYE, 9, EYE, 'k').both(7, EYE + 1, 9, EYE + 1, 'w').both(8, EYE + 1, 8, EYE + 1, 'k');
  if (e === 'round glasses') p.both(6, EYE - 2, 10, EYE + 2, 'k').both(7, EYE - 1, 9, EYE + 1, 'w').both(8, EYE, 8, EYE, 'k').both(6, EYE - 2, 6, EYE - 2, 's').both(6, EYE + 2, 6, EYE + 2, 's');
  if (e === 'square glasses') p.box(5, EYE - 2, 18, EYE + 2, 'k').both(6, EYE - 1, 9, EYE + 1, 'w').both(8, EYE, 8, EYE + 1, 'k').box(11, EYE, 12, EYE + 2, 's').both(4, EYE - 2, 4, EYE - 2, 'k');
  if (e === 'shades') p.box(5, EYE - 1, 18, EYE - 1, 'k').both(6, EYE, 10, EYE + 1, 'k').both(7, EYE + 2, 9, EYE + 2, 'k').box(7, EYE, 7, EYE, 'w').box(14, EYE, 14, EYE, 'w');
  if (e === 'patch') p.box(8, EYE, 8, EYE + 1, 'k').box(13, EYE - 1, 17, EYE + 2, 'k').box(6, EYE - 3, 10, EYE - 3, 'k').box(11, EYE - 2, 13, EYE - 2, 'k');

  const b = head.brows;
  if (b === 'thin') p.both(7, EYE - 3, 9, EYE - 3, 'S');
  if (b === 'thick') p.both(6, EYE - 2, 9, EYE - 2, 'k');
  if (b === 'one') p.box(6, EYE - 2, 17, EYE - 2, 'k');
  if (b === 'worried') p.both(9, EYE - 3, 9, EYE - 3, 'k').both(7, EYE - 2, 8, EYE - 2, 'k');

  const n = head.nose;
  if (n === 'button') p.box(11, EYE + 3, 12, EYE + 3, 'S');
  if (n === 'long') p.box(12, EYE, 12, EYE + 3, 'S').box(11, EYE + 3, 12, EYE + 3, 'S');
  if (n === 'wide') p.box(10, EYE + 3, 13, EYE + 3, 'S');

  const x = head.extra;
  if (x === 'freckles') for (const [i, j] of [[6, 11], [8, 11], [7, 12]]) p.dot(i, j, 'S').dot(23 - i, j, 'S');
  if (x === 'blush') p.both(5, 11, 6, 11, 'r');
  if (x === 'mustache') p.box(8, MOUTH - 1, 15, MOUTH - 1, 'k').both(8, MOUTH - 1, 8, MOUTH, 'k');
  if (x === 'bandage') p.box(15, 11, 18, 12, 'w').dot(16, 11, 'r').dot(17, 12, 'r');
  if (x === 'mole') p.dot(15, 12, 'k');
  if (x === 'chin') p.box(11, 15, 12, 15, 'S');

  if (talking) {
    p.box(9, MOUTH - (x === 'mustache' ? 0 : 1), 14, MOUTH + 1, 'k');
    if (head.mouth === 'grin' || head.mouth === 'braces' || head.mouth === 'gap') p.box(10, MOUTH - 1, 13, MOUTH - 1, 'w');
    p.box(11, MOUTH + 1, 12, MOUTH + 1, 'r');
    return;
  }
  const m = head.mouth;
  if (m === 'smile') p.box(9, MOUTH, 14, MOUTH, 'k').both(8, MOUTH - 1, 8, MOUTH - 1, 'k');
  if (m === 'flat') p.box(9, MOUTH, 14, MOUTH, 'k');
  if (m === 'smirk') p.box(10, MOUTH, 14, MOUTH, 'k').dot(15, MOUTH - 1, 'k');
  if (m === 'frown') p.box(9, MOUTH, 14, MOUTH, 'k').both(8, MOUTH + 1, 8, MOUTH + 1, 'k');
  if (m === 'grin') p.box(9, MOUTH, 14, MOUTH, 'w').both(8, MOUTH - 1, 8, MOUTH, 'k').box(9, MOUTH + 1, 14, MOUTH + 1, 'k');
  if (m === 'wobble') for (let i = 9; i < 15; i++) p.dot(i, MOUTH + ((i >> 1) % 2), 'k');
  if (m === 'braces') { p.box(9, MOUTH, 14, MOUTH, 'w').both(8, MOUTH - 1, 8, MOUTH - 1, 'k').box(9, MOUTH + 1, 14, MOUTH + 1, 'k'); for (const i of [9, 11, 13]) p.dot(i, MOUTH, 'g'); }
  if (m === 'gap') p.box(9, MOUTH, 14, MOUTH, 'k').both(10, MOUTH + 1, 10, MOUTH + 1, 'w').dot(11, MOUTH + 1, 'w').dot(12, MOUTH + 1, 'k').dot(13, MOUTH + 1, 'w');
  if (m === 'lips') p.box(10, MOUTH, 13, MOUTH, 'l').box(11, MOUTH + 1, 12, MOUTH + 1, 'l');
}

/** Facing right. The skull reaches from 5 to 17 and the nose pokes out past it. */
function side(p: Painter, head: Head, talking: boolean): void {
  const half = HALF[head.shape];
  p.box(8, 15, 12, 17, 'S');
  half.forEach((h, i) => p.box(11 - Math.min(h, 7), TOP + i, 10 + Math.min(h, 7), TOP + i, 's'));
  const front = 10 + Math.min(Math.max(...half), 7);
  p.shade('s', 0, 15);
  // The face is lit, so the shadow goes on the jaw instead of the nose side.
  p.swap(front - 1, 5, front, 12, 'S', 's');
  p.box(9, 8, 10, 11, 'S').dot(9, 9, 's');
  if (head.extra === 'big ears') p.box(7, 6, 10, 11, 's').box(8, 8, 9, 10, 'S');
  if (head.extra === 'earrings') p.box(9, 12, 9, 13, 'y');

  const eye = front - 3;
  const e = head.eyes;
  if (e === 'dots') p.box(eye, EYE, eye, EYE + 1, 'k');
  if (e === 'lashes') p.box(eye - 1, EYE - 1, eye + 1, EYE - 1, 'k').box(eye - 1, EYE, eye, EYE + 1, 'w').box(eye + 1, EYE, eye + 1, EYE + 1, 'k').dot(eye - 2, EYE - 2, 'k');
  if (e === 'sleepy') p.box(eye - 1, EYE - 1, eye + 1, EYE - 1, 'S').box(eye - 1, EYE, eye + 1, EYE, 'k').box(eye - 1, EYE + 1, eye, EYE + 1, 'w').dot(eye + 1, EYE + 1, 'k');
  if (e === 'round glasses' || e === 'square glasses') {
    p.box(9, EYE - 1, eye, EYE - 1, 'k').box(eye - 2, EYE - 2, eye + 2, EYE + 2, 'k').box(eye - 1, EYE - 1, eye + 1, EYE + 1, 'w').dot(eye + 1, EYE, 'k');
  }
  if (e === 'shades') p.box(9, EYE - 1, front, EYE - 1, 'k').box(eye - 1, EYE, front, EYE + 1, 'k').dot(eye, EYE, 'w');
  // The patch is on the far side from here, so only its strap shows.
  if (e === 'patch') p.box(eye, EYE, eye, EYE + 1, 'k').box(6, EYE - 1, 11, EYE - 1, 'k').box(12, EYE - 2, front, EYE - 2, 'k');
  const b = head.brows;
  if (b === 'thin') p.box(eye - 1, EYE - 3, eye + 1, EYE - 3, 'S');
  if (b === 'thick' || b === 'one') p.box(eye - 1, EYE - 2, eye + 2, EYE - 2, 'k');
  if (b === 'worried') p.box(eye - 1, EYE - 2, eye, EYE - 2, 'k').dot(eye + 1, EYE - 3, 'k');

  const n = head.nose;
  p.box(front + 1, 10, front + 1, 11, 's');
  if (n === 'long') p.box(front + 1, 9, front + 3, 10, 's').dot(front + 1, 11, 'S');
  if (n === 'wide') p.box(front + 1, 9, front + 2, 11, 's');

  const x = head.extra;
  if (x === 'freckles') p.dot(eye - 1, 11, 'S').dot(eye + 1, 11, 'S').dot(eye, 12, 'S');
  if (x === 'blush') p.box(eye - 1, 11, eye, 11, 'r');
  if (x === 'mustache') p.box(front - 3, 12, front + 1, 12, 'k');
  if (x === 'bandage') p.box(eye - 3, 11, eye, 12, 'w').dot(eye - 2, 11, 'r').dot(eye - 1, 12, 'r');
  if (x === 'mole') p.dot(eye - 1, 12, 'k');

  const lip = front;
  if (talking) {
    p.box(lip - 3, MOUTH - (x === 'mustache' ? 0 : 1), lip, MOUTH + 1, 'k').box(lip - 2, MOUTH + 1, lip - 1, MOUTH + 1, 'r');
    return;
  }
  const m = head.mouth;
  if (m === 'lips') p.box(lip - 2, MOUTH - 1, lip, MOUTH - 1, 'l').dot(lip - 1, MOUTH, 'l');
  else if (m === 'braces') p.box(lip - 3, MOUTH, lip, MOUTH, 'w').dot(lip - 2, MOUTH, 'g').box(lip - 3, MOUTH + 1, lip, MOUTH + 1, 'k');
  else p.box(lip - 3, MOUTH, lip, MOUTH, 'k');
  if (m === 'grin') p.box(lip - 3, MOUTH, lip, MOUTH, 'w').box(lip - 3, MOUTH + 1, lip, MOUTH + 1, 'k');
  if (m === 'smile' || m === 'smirk' || m === 'grin') p.dot(lip - 4, MOUTH - 1, 'k');
  if (m === 'frown') p.dot(lip - 4, MOUTH + 1, 'k');
}
