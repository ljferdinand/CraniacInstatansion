import type { FrameSet, Image } from '../format/types.ts';
import { colorCode } from '../format/screen.ts';
import { step } from './canvas.ts';

/**
 * Characters are drawn as rows of letters, 12 across, each letter a material such as skin or shirt.
 * `finish` turns that into the real picture: 24 pixels across, corners rounded, lit from the left.
 *
 * Letters every figure understands:
 *   .  nothing          k  black line            e  an eye (white with a pupil)
 *   m  mouth            n  nose, a shade of the skin
 *   b  shoes            any other letter: a material named in the `Materials` passed to `finish`
 * `body` uses S shirt, D fold in the shirt, s skin, p pants, P fold in the pants, b shoes.
 */
export const HEAD_ROWS = 17;
export const BODY_ROWS = 35;
export type View = 'front' | 'side' | 'back';
export type Pose = 'stand' | 'stepA' | 'stepB';

/** A color, or its [shadow, middle, light]. From a single color the other two are looked up. */
export type Material = number | [number, number, number];
export type Materials = Record<string, Material>;

export const rows = (s: string): string[] => s.trim().split('\n');

/** Twice as wide, with single steps in an outline softened by half a step. */
function widen(grid: string[]): string[] {
  const at = (x: number, y: number) => grid[y]?.[x] ?? '.';
  return grid.map((row, y) => [...row].map((c, x) => {
    const [l, r, u, d] = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
    if (c === 'e') return 'wk';
    const cut = (side: string, other: string) => side !== c && side !== other && side !== 'e' && (side === u) !== (side === d);
    return (cut(l, r) ? l : c) + (cut(r, l) ? r : c);
  }).join(''));
}

/** Lines drawn on a face don't end the surface they are drawn on. */
const LINES = 'kwmn';

export function finish(grid: string[], materials: Materials): Image {
  const all: Materials = { b: [0, 27, 11], ...materials };
  const tones: Record<string, [number, number, number]> = {};
  for (const [name, m] of Object.entries(all)) tones[name] = typeof m === 'number' ? [step(m, -1), m, step(m, 1)] : m;
  const lines: Record<string, number> = { k: 0, w: 1, m: 19, n: tones.s?.[0] ?? 0, D: tones.S?.[0] ?? 0, P: tones.p?.[0] ?? 0 };
  const wide = widen(grid);
  return wide.map((row, y) => [...row].map((c, x) => {
    if (c === '.') return '.';
    const tone = tones[c];
    if (!tone) return colorCode(lines[c]);
    const same = (dx: number, dy: number) => {
      const o = wide[y + dy]?.[x + dx] ?? '.';
      return o === c || LINES.includes(o);
    };
    if (!same(1, 0) || !same(2, 0) || !same(0, 1)) return colorCode(tone[0]);
    return colorCode(!same(-1, 0) || !same(0, -1) ? tone[2] : tone[1]);
  }).join(''));
}

/** The same head with the mouth open. The mouth is on row 13. */
export function talking(head: string[]): string[] {
  const from = head[13].indexOf('m');
  const to = head[13].lastIndexOf('m') + 1;
  return head.map((r, y) => (from >= 0 && (y === 12 || y === 14) ? r.slice(0, from) + 'm'.repeat(to - from) + r.slice(to)
    : from >= 0 && y === 13 ? r.slice(0, from) + 'k'.repeat(to - from) + r.slice(to) : r));
}

/** Shirt (18 rows) and legs (17), to go under a head. Side views face east. */
export function body(view: View, pose: Pose): string[] {
  const grid = Array.from({ length: BODY_ROWS }, () => Array<string>(12).fill('.'));
  const box = (x: number, y: number, w: number, h: number, c: string) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j][i] = c;
  };
  if (view === 'side') {
    box(3, 0, 6, 18, 'S');
    const reach = pose === 'stepA' ? 2 : pose === 'stepB' ? -2 : 0;
    box(5, 2, 2, 6, 'D');
    box(5 + reach / 2, 6, 2, 7, 'D');
    box(5 + reach, 13, 2, 3, 's');
    if (pose === 'stand') {
      box(4, 18, 4, 14, 'p');
      box(4, 32, 6, 3, 'b');
    } else {
      box(4, 18, 4, 5, 'p');
      for (let k = 0; k < 9; k++) {
        box(3 - (k >> 2), 23 + k, 3, 1, 'p');
        box(6 + (k >> 2), 23 + k, 3, 1, 'p');
      }
      box(pose === 'stepA' ? 1 : 0, pose === 'stepA' ? 31 : 30, 3, 3, 'b');
      box(8, 32, 4, 3, 'b');
    }
  } else {
    box(2, 0, 8, 18, 'S');
    box(1, 1, 1, 12, 'S');
    box(10, 1, 1, 12, 'S');
    box(2, 5, 1, 10, 'D');
    box(9, 5, 1, 10, 'D');
    box(1, 13, 1, 3, 's');
    box(10, 13, 1, 3, 's');
    const left = pose === 'stepA' ? 3 : 0;
    const right = pose === 'stepB' ? 3 : 0;
    box(3, 18, 6, 4, 'p');
    box(3, 22, 3, 10 - left, 'p');
    box(7, 22, 2, 10 - right, 'p');
    box(6, 22, 1, 10 - Math.max(left, right), 'P');
    box(2, 32 - left, 4, 3, 'b');
    box(7, 32 - right, 3, 3, 'b');
  }
  return grid.map((r) => r.join(''));
}

/** Everything a character who walks around needs, from three 12 by 17 heads. */
export function walker(heads: Record<View, string[]>, materials: Materials): { S: FrameSet; N: FrameSet; E: FrameSet } {
  const set = (view: View): FrameSet => {
    const paint = (head: string[], pose: Pose) => finish([...head, ...body(view, pose)], materials);
    const stand = paint(heads[view], 'stand');
    return {
      stand,
      walk: [paint(heads[view], 'stepA'), stand, paint(heads[view], 'stepB'), stand],
      talk: view === 'back' ? stand : paint(talking(heads[view]), 'stand'),
    };
  };
  return { S: set('front'), N: set('back'), E: set('side') };
}

/** Somebody who never turns or walks. */
export function sitter(head: string[], below: string[], materials: Materials): { S: FrameSet } {
  const still = finish([...head, ...below], materials);
  return { S: { stand: still, walk: [still], talk: finish([...talking(head), ...below], materials) } };
}
