/** Sixteen outfits, all cut to one body so any of them walks. */
import type { ColorName } from './colors.ts';
import { NECK, type Painter, type Pose, type View } from './painter.ts';

type Region = 'torso' | 'sleeve' | 'leg' | 'shoe' | 'skirt';
interface At {
  region: Region;
  view: View;
  /** Dots from the left of the sheet, and rows down from the neck. */
  x: number;
  y: number;
  /** Rows down from the top of this region. */
  v: number;
}

export interface Outfit {
  id: string;
  /** Fits "a kid in ___", in dialog too. */
  label: string;
  /** Fits "It would ruin my ___." */
  garment: string;
  inks: Record<string, ColorName>;
  /** Skirts, coats and long shirts hang over the legs down to this row below the neck. */
  hem?: number;
  /** Which ink goes on each dot. Edges are lit afterwards. */
  cloth: (at: At) => string;
  /** Collars, logos and other details drawn on top. */
  trim?: (p: Painter, view: View) => void;
}

const row = NECK;
const dark = (ink: string) => ink.toUpperCase();
const front = (a: At) => a.view !== 'back';

export const outfits: Outfit[] = [
  {
    id: 'purplejacket', label: 'a purple jacket', garment: 'jacket', inks: { a: 'purple', b: 'white', c: 'lilac', d: 'black' },
    cloth: (a) => a.region === 'torso' ? (front(a) && a.v < 11 && (a.view === 'side' ? a.x > 14 : a.x > 9 && a.x < 14) ? 'b' : a.v > 15 ? 'd' : 'a')
      : a.region === 'sleeve' ? 'a' : a.region === 'leg' ? 'c' : 'd',
    trim: (p, view) => { if (view === 'front') p.both(9, row, 9, row + 11, 'A').both(6, row, 8, row + 1, 'A').dot(7, row + 5, 'y'); },
  },
  {
    id: 'bowling', label: 'a bowling shirt', garment: 'bowling shirt', inks: { a: 'yellow', b: 'red', c: 'green', d: 'brown' },
    cloth: (a) => a.region === 'torso' ? (a.view !== 'side' && (a.x < 8 || a.x > 15) && a.v > 1 ? 'b' : 'a') : a.region === 'sleeve' ? (a.v < 6 ? 'b' : 's') : a.region === 'leg' ? 'c' : 'd',
    trim: (p, view) => {
      if (view === 'front') { p.both(9, row, 10, row + 1, 'b'); for (let y = 3; y < 17; y += 4) p.dot(12, row + y, 'k'); }
      if (view === 'back') p.box(10, row + 5, 13, row + 11, 'w').box(11, row + 6, 12, row + 7, 'b');
    },
  },
  {
    id: 'coveralls', label: 'mechanic\'s coveralls', garment: 'coveralls', inks: { a: 'cyan', b: 'gray', c: 'red', d: 'black' },
    cloth: (a) => a.region === 'shoe' ? 'd' : a.region === 'torso' && a.v === 14 ? 'A' : 'a',
    trim: (p, view) => {
      if (view === 'front') p.box(12, row, 12, row + 21, 'A').box(7, row + 4, 9, row + 5, 'w').box(14, row + 4, 16, row + 7, 'A').box(15, row + 2, 15, row + 4, 'b').both(9, row, 10, row + 1, 'A');
      if (view === 'back') p.box(7, row + 4, 16, row + 6, 'w').box(8, row + 5, 15, row + 5, 'c').box(14, row + 18, 17, row + 22, 'c');
    },
  },
  {
    id: 'letterman', label: 'a letterman jacket', garment: 'letterman jacket', inks: { a: 'red', b: 'bone', c: 'blue', d: 'white' },
    cloth: (a) => a.region === 'torso' ? (a.v > 14 ? (a.v % 2 ? 'b' : 'a') : 'a') : a.region === 'sleeve' ? (a.v > 10 ? 'a' : 'b') : a.region === 'leg' ? 'c' : 'd',
    trim: (p, view) => {
      if (view === 'front') p.box(12, row + 1, 12, row + 14, 'A').box(7, row + 4, 7, row + 8, 'b').box(7, row + 4, 9, row + 4, 'b').box(7, row + 8, 9, row + 8, 'b').box(9, row, 14, row, 'b');
      if (view === 'back') p.box(8, row + 4, 15, row + 4, 'b').box(8, row + 6, 15, row + 10, 'b').box(10, row + 7, 13, row + 9, 'a');
    },
  },
  {
    id: 'tracksuit', label: 'a tracksuit', garment: 'tracksuit', inks: { a: 'blue', b: 'white', c: 'cyan' },
    cloth: (a) => {
      if (a.region === 'shoe') return 'b';
      if (a.region === 'torso') return a.v < 4 ? 'c' : a.v === 4 ? 'b' : 'a';
      if (a.region === 'sleeve') return a.view === 'side' ? (a.x % 2 ? 'b' : 'a') : a.x === 3 || a.x === 20 ? 'b' : 'a';
      return a.view === 'side' ? 'a' : a.x === 6 || a.x === 17 ? 'b' : 'a';
    },
    trim: (p, view) => { if (view === 'front') p.box(12, row, 12, row + 16, 'w').both(8, row, 9, row + 1, 'c'); },
  },
  {
    id: 'overalls', label: 'dungarees', garment: 'dungarees', inks: { a: 'blue', b: 'orange', c: 'yellow', d: 'brown' },
    cloth: (a) => {
      if (a.region === 'shoe') return 'd';
      if (a.region === 'leg') return a.v > 11 ? 'A' : 'a';
      if (a.region === 'sleeve') return a.v % 4 < 2 ? 'b' : 'w';
      if (a.v > 9 || (a.view !== 'side' && a.v > 4 && a.x > 7 && a.x < 16)) return 'a';
      if (a.view === 'side' ? a.x > 9 && a.x < 13 : a.x === 8 || a.x === 9 || a.x === 14 || a.x === 15) return 'a';
      return a.v % 4 < 2 ? 'b' : 'w';
    },
    trim: (p, view) => { if (view === 'front') p.both(9, row + 5, 9, row + 5, 'c').box(10, row + 7, 13, row + 10, 'A'); },
  },
  {
    id: 'plaid', label: 'a flannel shirt', garment: 'flannel', inks: { a: 'red', b: 'black', c: 'blue', d: 'brown' }, hem: 21,
    cloth: (a) => a.region === 'leg' ? (a.v === 6 && a.x % 6 < 3 ? 's' : 'c') : a.region === 'shoe' ? 'd'
      : (a.x % 5 === 0) !== (a.y % 5 === 0) ? 'A' : a.x % 5 === 0 ? 'b' : 'a',
    trim: (p, view) => { if (view === 'front') p.box(10, row, 13, row + 16, 'w').box(13, row, 13, row + 16, 'W'); },
  },
  {
    id: 'raincoat', label: 'a yellow raincoat', garment: 'raincoat', inks: { a: 'yellow', b: 'black', c: 'blue', d: 'red' }, hem: 27,
    cloth: (a) => a.region === 'shoe' ? 'd' : a.region === 'leg' ? (a.v > 9 ? 'd' : 'c') : 'a',
    trim: (p, view) => {
      if (view === 'front') { p.box(12, row + 1, 12, row + 27, 'A'); for (const y of [3, 9, 15, 21]) p.box(10, row + y, 13, row + y, 'b'); p.both(7, row, 9, row + 1, 'A').both(6, row + 17, 8, row + 17, 'A'); }
      if (view === 'back') p.box(6, row, 17, row + 5, 'a').box(6, row + 6, 17, row + 6, 'A').box(12, row + 14, 12, row + 27, 'A');
    },
  },
  {
    id: 'scout', label: 'a scout uniform', garment: 'uniform', inks: { a: 'khaki', b: 'red', c: 'green', d: 'brown' },
    cloth: (a) => a.region === 'torso' ? (a.v === 16 ? 'd' : a.view !== 'back' && a.view !== 'side' && Math.abs(a.x + a.v - 18) < 2 ? 'c' : 'a')
      : a.region === 'sleeve' ? (a.v < 6 ? 'a' : 's') : a.region === 'leg' ? (a.v < 6 ? 'c' : a.v > 9 ? 'w' : 's') : 'd',
    trim: (p, view) => {
      if (view === 'front') p.both(7, row, 10, row + 1, 'b').box(11, row + 1, 12, row + 5, 'b').dot(13, row + 4, 'y').dot(11, row + 8, 'y').dot(9, row + 10, 'r').box(15, row + 5, 16, row + 6, 'A');
      if (view === 'back') p.spans(row, [[7, 16], [9, 14], [11, 12]], 'b');
      if (view === 'side') p.box(8, row, 15, row + 1, 'b').box(14, row + 2, 15, row + 4, 'b');
    },
  },
  {
    id: 'marching', label: 'half a marching band uniform', garment: 'epaulets', inks: { a: 'blue', b: 'gold', c: 'white', d: 'black' },
    cloth: (a) => a.region === 'torso' ? (a.view === 'front' && a.x > 7 && a.x < 16 && a.v > 1 && a.v % 4 === 1 && a.v < 15 ? 'b' : a.v === 16 ? 'c' : 'a')
      : a.region === 'sleeve' ? (a.v < 2 || a.v === 10 ? 'b' : 'a') : a.region === 'leg' ? (a.view !== 'side' && (a.x === 6 || a.x === 17) ? 'b' : 'c') : 'd',
    trim: (p, view) => {
      if (view !== 'side') p.both(3, row, 7, row + 1, 'b').both(3, row + 2, 3, row + 2, 'b');
      if (view === 'back') p.box(11, row, 12, row + 15, 'A');
    },
  },
  {
    id: 'prom', label: 'a prom dress and sneakers', garment: 'only good dress', inks: { a: 'pink', b: 'red', c: 'white' }, hem: 27,
    cloth: (a) => a.region === 'sleeve' ? (a.v < 4 ? 'a' : 's') : a.region === 'leg' ? (a.v > 10 ? 'w' : 's') : a.region === 'shoe' ? 'b'
      : a.region === 'torso' ? (a.v < 2 && (a.view === 'side' || (a.x > 7 && a.x < 16)) ? 's' : a.v > 13 ? 'b' : 'a') : (a.v % 4 === 3 ? 'A' : 'a'),
    trim: (p, view) => {
      if (view !== 'side') p.both(1, row, 4, row + 3, 'a').both(1, row + 3, 3, row + 3, 'A');
      if (view === 'back') p.box(8, row + 13, 15, row + 16, 'b').box(11, row + 14, 12, row + 20, 'B');
      if (view === 'front') p.dot(15, row + 4, 'c').dot(16, row + 5, 'c').dot(15, row + 6, 'c');
    },
  },
  {
    id: 'hawaiian', label: 'a loud vacation shirt', garment: 'vacation shirt', inks: { a: 'red', b: 'yellow', c: 'bone', d: 'brown', e: 'green' }, hem: 20,
    cloth: (a) => {
      if (a.region === 'leg') return a.v < 7 ? 'c' : a.v > 10 ? 'w' : 's';
      if (a.region === 'shoe') return 'd';
      if (a.region === 'sleeve' && a.v > 6) return 's';
      const n = (a.x * 7 + a.y * 5) % 17;
      return n < 3 ? 'b' : n === 6 || n === 7 ? 'e' : 'a';
    },
    trim: (p, view) => { if (view === 'front') p.both(9, row, 10, row, 'A').spans(row, [[11, 12], [11, 12], [11, 12]], 's').box(12, row + 3, 12, row + 20, 'A'); },
  },
  {
    id: 'skeleton', label: 'a skeleton costume', garment: 'skeleton costume', inks: { a: 'ink', b: 'white' },
    cloth: (a) => {
      if (a.region === 'shoe') return 'a';
      if (a.region === 'torso') {
        if (a.view === 'side') return a.v > 2 && a.v < 12 && a.v % 3 === 0 && a.x > 9 ? 'b' : 'a';
        if (a.x === 11 || a.x === 12) return a.v < 15 ? 'b' : 'a';
        return a.v > 1 && a.v < 12 && a.v % 3 === 0 && a.x > 6 && a.x < 17 ? 'b' : 'a';
      }
      if (a.region === 'sleeve') return (a.view === 'side' ? a.x % 4 > 1 : a.x === 3 || a.x === 20) && a.v !== 6 ? 'b' : 'a';
      return (a.view === 'side' ? a.x % 5 === 2 : a.x === 8 || a.x === 15) && a.v !== 7 && a.v !== 0 ? 'b' : 'a';
    },
    trim: (p, view) => { if (view !== 'side') p.both(8, row + 15, 11, row + 16, 'b').both(9, row + 17, 10, row + 17, 'b'); },
  },
  {
    id: 'mascot', label: 'a gorilla suit, no head', garment: 'fur', inks: { a: 'brown', b: 'bone', c: 'black' },
    cloth: (a) => a.region === 'shoe' ? 'c' : a.region === 'torso' && a.view === 'front' && a.x > 7 && a.x < 16 && a.v > 1 && a.v < 15 && !((a.v < 3 || a.v > 13) && (a.x < 9 || a.x > 14)) ? 'b' : (a.x * 3 + a.y * 5) % 7 === 0 ? 'A' : 'a',
    trim: (p, view) => {
      if (view === 'front') p.box(8, row + 7, 10, row + 7, 'B').box(13, row + 7, 15, row + 7, 'B').box(11, row + 6, 12, row + 6, 'B').box(11, row + 11, 12, row + 11, 'B');
      if (view === 'back') for (let y = 1; y < 18; y++) p.dot(11 + (y % 2), row + y, y < 4 ? 'c' : 'w');
    },
  },
  {
    id: 'karate', label: 'a karate suit', garment: 'dojo\'s good name', inks: { a: 'white', b: 'black' }, hem: 21,
    cloth: (a) => a.region === 'shoe' || (a.region === 'leg' && a.v > 11) ? 's' : a.region === 'sleeve' && a.v > 10 ? 's' : 'a',
    trim: (p, view) => {
      p.box(view === 'side' ? 7 : 5, row + 13, view === 'side' ? 16 : 18, row + 14, 'b');
      if (view === 'front') p.spans(row, [[9, 14], [10, 13], [11, 12]], 's').spans(row + 1, [[8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15]], 'A').box(10, row + 15, 10, row + 19, 'b').box(13, row + 15, 13, row + 18, 'b');
    },
  },
  {
    id: 'hotdog', label: 'a hot dog costume', garment: 'bun', inks: { a: 'bun', b: 'red', c: 'yellow', d: 'black' }, hem: 25,
    cloth: (a) => {
      if (a.region === 'sleeve') return 's';
      if (a.region === 'leg') return 'd';
      if (a.region === 'shoe') return 'w';
      if (a.view === 'back') return 'a';
      if (a.view === 'side') return a.x > 13 ? (a.y % 6 < 3 ? 'c' : 'b') : 'a';
      if (a.x < 8 || a.x > 15) return 'a';
      const wave = [9, 10, 11, 12, 13, 12, 11, 10][(a.y >> 1) % 8];
      return a.x === wave || a.x === wave + 1 ? 'c' : 'b';
    },
    trim: (p, view) => { if (view === 'back') p.box(12, row + 2, 12, row + 24, 'A'); },
  },
];

/** The shared body: which dot belongs to which part, for a view and a step. */
export function paintOutfit(p: Painter, o: Outfit, view: View, pose: Pose): void {
  const put = (region: Region, x1: number, v1: number, x2: number, v2: number, from = v1) => {
    for (let v = v1; v <= v2; v++) for (let x = x1; x <= x2; x++) p.dot(x, NECK + v, o.cloth({ region, view, x, y: v, v: v - from }));
  };
  if (view === 'side') {
    const swing = pose === 'stepA' ? 3 : pose === 'stepB' ? -3 : 0;
    if (pose === 'stand') {
      put('leg', 8, 18, 15, 31);
      put('shoe', 8, 32, 18, 34);
    } else {
      const back = pose === 'stepA' ? 0 : 1;
      put('leg', 8, 18, 15, 22);
      for (let k = 0; k < 9; k++) {
        const out = Math.round(k * 0.55);
        put('leg', 6 - out + 1, 23 + k, 11 - out, 23 + k, 18);
        put('leg', 12 + out - 1, 23 + k, 16 + out, 23 + k, 18);
      }
      put('shoe', 1 + back, 30, 6 + back, 32, 30);
      put('shoe', 15, 32, 22, 34);
    }
    put('torso', 7, 0, 16, 17);
    if (o.hem) for (let v = 17; v <= o.hem; v++) put('skirt', 7 - ((v - 17) >> 2), v, 16 + ((v - 17) >> 2), v, 17);
    o.trim?.(p, view);
    // The near arm goes on last, over everything. A shaded edge keeps it apart from the shirt.
    for (let v = 2; v <= 13; v++) {
      const x = 10 + Math.round((swing * (v - 2)) / 11);
      p.dot(x - 1, NECK + v, dark(p.get(x - 1, NECK + v)));
      put('sleeve', x, v, x + 3, v, 2);
      p.dot(x + 3, NECK + v, dark(p.get(x + 3, NECK + v)));
    }
    p.box(10 + swing, NECK + 14, 13 + swing, NECK + 16, 's').dot(13 + swing, NECK + 16, 'S');
    return;
  }
  const left = pose === 'stepA' ? 3 : 0;
  const right = pose === 'stepB' ? 3 : 0;
  put('leg', 6, 18, 17, 21);
  put('leg', 6, 22, 11, 31 - left, 18);
  put('leg', 12, 22, 17, 31 - right, 18);
  put('shoe', 4, 32 - left, 10, 34 - left);
  put('shoe', 13, 32 - right, 19, 34 - right);
  p.box(11, NECK + 22, 12, NECK + 31, '.');
  put('leg', 11, 22, 11, 31 - left, 18);
  put('leg', 12, 22, 12, 31 - right, 18);
  p.box(11, NECK + 21, 11, NECK + 31 - left, 'k');
  put('torso', 5, 0, 18, 17);
  if (o.hem) for (let v = 17; v <= o.hem; v++) put('skirt', 5 - ((v - 17) >> 2), v, 18 + ((v - 17) >> 2), v, 17);
  put('sleeve', 1, 1, 4, 12);
  put('sleeve', 19, 1, 22, 12);
  for (let v = 4; v <= 12; v++) for (const x of [5, 18]) p.dot(x, NECK + v, dark(p.get(x, NECK + v)));
  p.both(1, NECK + 13, 3, NECK + 15, 's').dot(22, NECK + 15, 'S');
  o.trim?.(p, view);
  // Round shoulders.
  p.both(1, NECK, 2, NECK + 1, '.').both(3, NECK, 3, NECK, '.').both(1, NECK + 2, 1, NECK + 2, '.');
}
