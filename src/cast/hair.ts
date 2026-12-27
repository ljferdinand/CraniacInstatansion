/** Sixteen haircuts, hats included. Each fits every head, so they keep clear of the eyes. */
import type { ColorName } from './colors.ts';
import type { Painter, View } from './painter.ts';

export interface Hair {
  id: string;
  label: string;
  /** Named colors: `h` is the hair, and a hat or ribbon may add `c` and `d`. */
  inks: Record<string, ColorName>;
  /** What another kid says about it, straight after the name. */
  remark: string;
  /** Hair that hangs behind the body when seen from the front. */
  behind?: (p: Painter) => void;
  paint: (p: Painter, view: View) => void;
}

/** The dome of hair every cut starts from. Bigger `puff` stands further off the skull. */
function dome(p: Painter, view: View, { puff = 0, fringe = 6, sides = 9, nape = 13, ink = 'h' } = {}): void {
  const l = 3 - puff;
  const top = Math.max(0, 2 - puff);
  const right = view === 'side' ? 18 : 23 - l;
  const left = view === 'side' ? 3 - Math.min(puff, 2) : l;
  for (let y = top; y <= fringe; y++) {
    const inset = Math.max(0, 4 - (y - top) * 2 + (y > top ? 1 : 0));
    p.box(left + inset, y, right - inset - (view === 'side' && y >= 5 ? 1 : 0), y, ink);
  }
  if (view === 'front') p.both(l, fringe, 4, sides, ink);
  if (view === 'side') p.spans(fringe + 1, Array.from({ length: nape - fringe }, (_, i) => [left, i < sides - fringe ? 10 : 7] as const), ink);
  if (view === 'back') {
    p.box(l, fringe, 23 - l, nape - 2, ink);
    p.box(l + 1, nape - 1, 22 - l, nape, ink);
  }
}

/** Strands, so a big area of hair isn't one flat color. */
function strands(p: Painter, y1: number, y2: number, step = 4): void {
  for (let y = y1; y <= y2; y++) for (let x = 0; x < 24; x++) if (p.get(x, y) === 'h' && (x * 3 + (y >> 1)) % (step * 3) === 0) p.dot(x, y, 'H');
}

export const hair: Hair[] = [
  {
    id: 'perm', label: 'Enormous perm', inks: { h: 'orange' }, remark: 'The hair arrived first.',
    paint(p, view) {
      dome(p, view, { puff: 3, fringe: 5, sides: 15, nape: 16 });
      if (view === 'side') p.box(1, 6, 9, 16, 'h');
      for (let y = 0; y < 17; y++) for (let x = 0; x < 24; x++) if (p.get(x, y) === 'h' && (x + y * 2) % 5 === 0 && y % 2) p.dot(x, y, 'H');
    },
  },
  {
    id: 'ballcap', label: 'Ball cap', inks: { h: 'brown', c: 'red' }, remark: 'I have never seen under the hat.',
    paint(p, view) {
      dome(p, view, { fringe: 4, sides: 9, nape: 12 });
      dome(p, view, { fringe: 5, sides: 5, nape: 6, ink: 'c' });
      if (view === 'front') p.box(3, 5, 20, 6, 'C').box(10, 2, 13, 4, 'w');
      if (view === 'side') p.box(3, 5, 17, 5, 'c').box(14, 5, 23, 6, 'C').swap(3, 7, 10, 7, 'c', 'h');
      if (view === 'back') p.box(9, 5, 14, 7, 'h').box(8, 7, 15, 7, 'C');
    },
  },
  {
    id: 'buns', label: 'Two buns', inks: { h: 'black', c: 'red' }, remark: 'The buns are structural.',
    paint(p, view) {
      dome(p, view, { fringe: 5, sides: 8, nape: 13 });
      if (view === 'side') p.box(3, 0, 9, 4, 'h').box(4, 4, 8, 4, 'c').box(5, 1, 6, 1, 'H');
      else p.both(1, 0, 6, 4, 'h').both(3, 4, 6, 4, 'c').both(2, 1, 3, 1, 'H');
    },
  },
  {
    id: 'mohawk', label: 'Pink mohawk', inks: { h: 'pink' }, remark: 'You could hail a cab with that hair.',
    paint(p, view) {
      if (view === 'side') {
        p.spans(0, [[4, 15], [3, 17], [3, 18], [3, 18], [2, 17], [2, 5], [2, 5], [2, 5], [2, 5], [3, 5], [3, 5]], 'h');
        for (const x of [6, 10, 14]) p.dot(x, 0, '.').box(x, 2, x, 3, 'H');
        p.swap(6, 5, 12, 8, 's', 'S');
      } else {
        p.box(10, 0, 13, view === 'back' ? 14 : 5, 'h').box(9, 1, 14, 4, 'h').box(13, 1, 13, 5, 'H');
        p.both(5, 5, 6, 7, 'S');
      }
    },
  },
  {
    id: 'mullet', label: 'Mullet', inks: { h: 'chestnut' }, remark: 'Business up front. Drive-in at the back.',
    behind: (p) => void p.both(3, 9, 6, 21, 'h').both(4, 22, 6, 22, 'H'),
    paint(p, view) {
      dome(p, view, { puff: 1, fringe: 5, sides: 9, nape: 14 });
      if (view === 'back') p.box(4, 12, 19, 20, 'h').both(5, 21, 8, 22, 'h').box(10, 21, 13, 22, 'h');
      if (view === 'side') p.box(1, 10, 7, 20, 'h').box(1, 21, 5, 22, 'h');
      strands(p, 3, 22);
    },
  },
  {
    id: 'flattop', label: 'Flat top', inks: { h: 'black' }, remark: 'You could land a plane up there.',
    paint(p, view) {
      if (view === 'side') p.box(4, 0, 17, 5, 'h').box(4, 6, 9, 8, 'h').box(4, 9, 6, 11, 'h').box(4, 0, 17, 0, 'H');
      else p.box(4, 0, 19, view === 'back' ? 11 : 5, 'h').both(4, 6, 4, 8, 'h').box(4, 0, 19, 0, 'H');
    },
  },
  {
    id: 'afro', label: 'Afro with a pick', inks: { h: 'black', c: 'yellow' }, remark: 'Best hair at the drive-in. No contest.',
    paint(p, view) {
      const runs = [[6, 17], [4, 19], [2, 21], [1, 22], [0, 23], [0, 23]] as [number, number][];
      p.spans(0, runs, 'h');
      if (view === 'front') p.both(0, 6, 4, 12, 'h').both(1, 13, 4, 13, 'h');
      if (view === 'back') p.box(0, 6, 23, 12, 'h').box(2, 13, 21, 14, 'h');
      if (view === 'side') p.box(18, 0, 23, 5, '.').dot(17, 0, '.').box(0, 6, 10, 12, 'h').box(1, 13, 8, 14, 'h');
      for (let y = 0; y < 15; y++) for (let x = 0; x < 24; x++) if (p.get(x, y) === 'h' && (x * 5 + y * 3) % 11 === 0) p.dot(x, y, 'H');
      if (view === 'front') p.box(18, 0, 20, 1, 'c').box(18, 2, 18, 3, 'c').box(20, 2, 20, 3, 'c');
      if (view === 'side') p.box(5, 0, 7, 1, 'c').box(5, 2, 5, 3, 'c').box(7, 2, 7, 3, 'c');
    },
  },
  {
    id: 'sidepony', label: 'Side ponytail', inks: { h: 'blond', c: 'cyan' }, remark: 'The ponytail picked a side.',
    paint(p, view) {
      dome(p, view, { fringe: 6, sides: 9, nape: 13 });
      if (view === 'front') p.box(4, 6, 10, 6, 's').box(20, 1, 23, 14, 'h').box(21, 15, 23, 17, 'h').box(19, 3, 20, 5, 'c');
      if (view === 'back') p.box(0, 1, 3, 14, 'h').box(0, 15, 2, 17, 'h').box(3, 3, 4, 5, 'c');
      if (view === 'side') p.box(5, 3, 9, 15, 'h').box(6, 16, 8, 18, 'h').box(5, 3, 9, 4, 'c');
      strands(p, 5, 18);
    },
  },
  {
    id: 'bowl', label: 'Bowl cut', inks: { h: 'brown' }, remark: 'I think I know which bowl.',
    paint(p, view) {
      dome(p, view, { puff: 1, fringe: 6, sides: 10, nape: 11 });
      if (view === 'side') p.box(2, 6, 11, 10, 'h').box(12, 6, 18, 6, 'h');
      if (view !== 'back') p.swap(0, 6, 23, 6, 'h', 'H');
      if (view === 'back') p.box(2, 11, 21, 11, 'H');
    },
  },
  {
    id: 'feathered', label: 'Feathered wings', inks: { h: 'blond' }, remark: 'It takes an hour and a whole can.',
    behind: (p) => void p.both(3, 12, 6, 19, 'h'),
    paint(p, view) {
      dome(p, view, { puff: 1, fringe: 4, sides: 14, nape: 15 });
      if (view === 'front') p.both(1, 5, 5, 8, 'h').both(2, 4, 9, 5, 'h').both(1, 9, 3, 15, 'h').both(4, 7, 4, 12, 'H').box(11, 2, 12, 5, 'H');
      if (view === 'side') p.box(1, 5, 10, 14, 'h').box(8, 5, 12, 7, 'h').box(1, 15, 7, 19, 'h').box(5, 9, 5, 17, 'H').box(8, 7, 8, 12, 'H');
      if (view === 'back') p.box(2, 10, 21, 17, 'h').both(3, 18, 9, 19, 'h').box(11, 4, 12, 17, 'H').both(6, 8, 6, 17, 'H');
    },
  },
  {
    id: 'spikes', label: 'Bleached spikes', inks: { h: 'white' }, remark: 'Careful. The hair is load-bearing.',
    paint(p, view) {
      dome(p, view, { fringe: 5, sides: 8, nape: 11 });
      for (const x of view === 'side' ? [3, 7, 11, 15] : [3, 7, 11, 15, 19]) p.box(x, 0, x + 1, 3, 'h').dot(x + 2, 1, '.').dot(x + 2, 0, '.').dot(x + 3, 0, '.').dot(x + 1, 0, '.');
      if (view === 'front') for (const x of [6, 10, 14]) p.box(x, 5, x + 1, 6, 'h').dot(x + 2, 5, 's');
      strands(p, 2, 11, 3);
    },
  },
  {
    id: 'braids', label: 'Long braids', inks: { h: 'red', c: 'yellow' }, remark: 'Those braids took all day. Worth it.',
    paint(p, view) {
      dome(p, view, { fringe: 5, sides: 11, nape: 13 });
      const braid = (x: number) => {
        for (let y = 11; y < 25; y++) p.box(x + (y % 4 === 3 ? 1 : 0), y, x + 3 - (y % 4 === 3 ? 1 : 0), y, y % 4 === 3 ? 'H' : 'h');
        p.box(x, 25, x + 3, 25, 'c').box(x + 1, 26, x + 2, 27, 'h');
      };
      if (view === 'side') braid(5);
      else [1, 19].forEach(braid);
      if (view !== 'side') p.box(11, 2, 12, view === 'back' ? 13 : 4, 'H');
    },
  },
  {
    id: 'beanie', label: 'Wool hat', inks: { h: 'black', c: 'green', d: 'yellow' }, remark: 'It is June. The wool hat stays.',
    paint(p, view) {
      dome(p, view, { fringe: 5, sides: 9, nape: 12 });
      dome(p, view, { fringe: 5, sides: 5, nape: 6, ink: 'c' });
      const [l, r] = view === 'side' ? [2, 18] : [2, 21];
      p.box(l, 4, r, 6, 'd');
      for (let x = l; x <= r; x += 2) p.box(x, 4, x, 6, 'D');
      p.box(view === 'side' ? 9 : 10, 0, view === 'side' ? 12 : 13, 1, 'd');
    },
  },
  {
    id: 'pompadour', label: 'Pompadour', inks: { h: 'black' }, remark: 'That much grease is a fire risk.',
    paint(p, view) {
      dome(p, view, { fringe: 5, sides: 10, nape: 12 });
      if (view === 'front') p.box(3, 0, 20, 4, 'h').box(5, 1, 14, 1, 'H').box(4, 5, 19, 5, 's').both(4, 5, 4, 10, 'h');
      if (view === 'side') p.box(8, 0, 20, 4, 'h').box(18, 5, 20, 5, 'h').box(10, 1, 18, 1, 'H').box(5, 7, 5, 11, 'H');
      if (view === 'back') p.box(4, 0, 19, 3, 'h').box(11, 5, 12, 12, 'H');
    },
  },
  {
    id: 'buzz', label: 'Home buzz cut', inks: { h: 'brown' }, remark: "It was a buzz cut or a dare. Or both.",
    paint(p, view) {
      if (view === 'side') p.spans(3, [[6, 15], [5, 16], [4, 16], [4, 11], [4, 9], [4, 7], [4, 7], [4, 6]], 'h').box(9, 4, 10, 5, 's');
      else p.spans(3, [[7, 16], [6, 17], [5, 18]], 'h').both(4, 6, 5, 7, 'h').box(13, 4, 14, 5, 's');
      if (view === 'back') p.box(4, 6, 19, 11, 'h').box(6, 12, 17, 12, 'h');
      for (let y = 3; y < 13; y++) for (let x = 0; x < 24; x++) if (p.get(x, y) === 'h' && (x + y) % 2) p.dot(x, y, 'H');
    },
  },
  {
    id: 'curtain', label: 'Long, with a headband', inks: { h: 'black', c: 'pink' }, remark: 'There is a face in there. I have seen it.',
    behind: (p) => void p.both(2, 8, 7, 27, 'h').both(4, 10, 4, 27, 'H'),
    paint(p, view) {
      dome(p, view, { fringe: 4, sides: 15, nape: 15 });
      if (view === 'front') p.both(3, 4, 5, 15, 'h').box(3, 5, 20, 5, 'c');
      if (view === 'side') p.box(2, 5, 9, 26, 'h').box(3, 27, 8, 27, 'h').box(5, 9, 5, 26, 'H').box(2, 5, 17, 5, 'c');
      if (view === 'back') p.box(2, 5, 21, 26, 'h').both(3, 27, 9, 27, 'h').both(6, 8, 6, 26, 'H').box(11, 8, 11, 26, 'H').box(3, 5, 20, 5, 'c');
    },
  },
];
