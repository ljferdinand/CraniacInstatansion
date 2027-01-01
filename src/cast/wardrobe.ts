/** Who can wear what where. Every scenario deals its kids clothes that belong there. Names, faces, skin and hair are the same everywhere. */
import { type At, type Outfit, outfits as eighties } from './outfits.ts';
import { NECK } from './painter.ts';

const row = NECK;
/** Down the middle of a front, where a coat or a cloak hangs open. */
const gap = (a: At, half: number) => a.view === 'front' && Math.abs(a.x - 11.5) < half;
const hanging = (a: At) => a.region === 'torso' || a.region === 'skirt';
const borrowed = (...ids: string[]) => ids.map((id) => eighties.find((o) => o.id === id)!);

/** The House on Dredge Hill: what somebody has on when a friend has been missing since Tuesday. */
const dredge: Outfit[] = [
  ...borrowed('scout', 'skeleton', 'plaid'),
  {
    id: 'pajamas', label: 'striped pajamas', garment: 'pajamas', inks: { a: 'cyan', b: 'white', c: 'pink' }, gait: 'tiptoe', hem: 20,
    cloth: (a) => (a.region === 'shoe' ? 'c' : a.region === 'sleeve' && a.v > 10 ? 's' : (a.region === 'sleeve' ? a.v : a.x) % 4 < 2 ? 'a' : 'b'),
    trim: (p, view) => {
      if (view === 'front') { p.both(8, row, 10, row + 1, 'a').box(12, row + 2, 12, row + 20, 'A').box(14, row + 5, 16, row + 7, 'A'); for (const y of [4, 9, 14]) p.dot(11, row + y, 'k'); }
    },
  },
  {
    id: 'cape', label: 'a cape and a bow tie', garment: 'cape', inks: { a: 'ink', b: 'red', c: 'white', d: 'black' }, gait: 'sweep', hem: 28,
    cloth: (a) => {
      if (a.region === 'leg' || a.region === 'shoe') return 'd';
      if (hanging(a)) return a.region === 'torso' && gap(a, 4) ? (a.v < 13 ? 'c' : 'd') : a.region === 'skirt' && gap(a, 5) ? 'd' : a.view === 'front' && Math.abs(a.x - 11.5) < 6 ? 'b' : a.view === 'side' && a.x > 14 ? 'b' : 'a';
      return a.v > 10 ? 'c' : 'a';
    },
    trim: (p, view) => {
      // A stand-up collar, and a tie that came with a clip.
      if (view === 'front') p.both(5, row - 1, 7, row + 2, 'b').both(9, row + 1, 10, row + 3, 'r').box(11, row + 2, 12, row + 2, 'r').dot(12, row + 6, 'k').dot(12, row + 10, 'k');
      if (view === 'back') p.box(6, row - 1, 17, row + 1, 'b').box(12, row + 2, 12, row + 28, 'A').box(8, row + 6, 8, row + 28, 'A').box(16, row + 6, 16, row + 28, 'A');
      if (view === 'side') p.box(7, row - 1, 11, row + 1, 'b');
    },
  },
  {
    id: 'velvet', label: 'a black velvet dress', garment: 'velvet dress', inks: { a: 'slate', b: 'bone', c: 'black' }, gait: 'swish', hem: 25,
    cloth: (a) => (a.region === 'shoe' ? 'c' : a.region === 'leg' ? 'w' : a.region === 'sleeve' ? (a.v > 9 ? 'b' : 'a') : a.region === 'skirt' && a.v > 6 ? (a.x % 2 ? 'b' : 'B') : a.v % 5 === 4 && a.region === 'skirt' ? 'A' : 'a'),
    trim: (p, view) => {
      if (view !== 'side') p.both(7, row, 10, row + 2, 'b').both(7, row + 3, 8, row + 3, 'B').box(5, row + 13, 18, row + 14, 'c');
      if (view === 'side') p.box(8, row, 15, row + 2, 'b').box(7, row + 13, 16, row + 14, 'c');
      if (view === 'front') p.box(11, row + 2, 12, row + 3, 'r');
      if (view === 'back') p.both(8, row + 12, 10, row + 15, 'c').box(11, row + 13, 12, row + 19, 'c');
    },
  },
  {
    id: 'trenchcoat', label: 'a very large trench coat', garment: 'trench coat', inks: { a: 'khaki', b: 'brown', c: 'slate', d: 'black' }, gait: 'skulk', hem: 28, sleeve: 5.2,
    cloth: (a) => (a.region === 'shoe' ? 'd' : a.region === 'leg' ? 'c' : a.region === 'torso' && a.v > 11 && a.v < 14 ? 'b' : a.region === 'sleeve' && a.v === 9 ? 'b' : 'a'),
    trim: (p, view) => {
      if (view === 'front') { p.both(6, row, 9, row + 3, 'A').both(9, row + 4, 10, row + 6, 'A').box(13, row + 7, 13, row + 28, 'A').box(11, row + 11, 13, row + 14, 'y').box(12, row + 12, 12, row + 13, 'b'); for (const y of [8, 17, 22]) p.dot(10, row + y, 'k').dot(15, row + y, 'k'); }
      if (view === 'back') p.box(6, row, 17, row + 2, 'A').box(6, row + 6, 17, row + 6, 'A').box(12, row + 15, 12, row + 28, 'A');
      if (view === 'side') p.box(7, row, 13, row + 2, 'A');
    },
  },
  {
    id: 'suit', label: 'a funeral suit', garment: 'only good suit', inks: { a: 'slate', b: 'white', c: 'black' }, gait: 'trudge', hem: 20,
    cloth: (a) => (a.region === 'shoe' ? 'c' : a.region === 'torso' && a.v < 10 && (gap(a, 3.5 - a.v / 4) || (a.view === 'side' && a.x > 15)) ? 'b' : a.region === 'sleeve' && a.v > 10 ? 'b' : 'a'),
    trim: (p, view) => {
      if (view === 'front') p.box(11, row + 1, 12, row + 8, 'c').both(7, row, 8, row + 6, 'A').box(12, row + 10, 12, row + 20, 'A').box(15, row + 5, 16, row + 5, 'w').dot(11, row + 12, 'k').dot(11, row + 16, 'k');
      if (view === 'back') p.box(12, row + 12, 12, row + 20, 'A');
    },
  },
];

/** Low Tide: a harbor town, dressed for a sea that has left. */
const lowtide: Outfit[] = [
  ...borrowed('raincoat', 'hawaiian'),
  {
    id: 'sailor', label: 'a striped sailor shirt', garment: 'sailor shirt', inks: { a: 'white', b: 'blue', c: 'blue', d: 'brown' }, gait: 'roll',
    cloth: (a) => (a.region === 'leg' ? (a.v > 11 ? 'c' : 'w') : a.region === 'shoe' ? 'd' : a.region === 'sleeve' && a.v > 9 ? 's' : a.v % 4 < 2 ? 'a' : 'b'),
    trim: (p, view) => {
      if (view === 'front') p.both(6, row, 9, row + 2, 'b').both(8, row + 3, 10, row + 4, 'b').box(11, row + 4, 12, row + 8, 'r').box(10, row + 5, 13, row + 5, 'r');
      if (view === 'back') p.box(5, row, 18, row + 6, 'b').box(6, row + 5, 17, row + 5, 'w');
      if (view === 'side') p.box(7, row, 13, row + 4, 'b').box(14, row + 4, 15, row + 7, 'r');
    },
  },
  {
    id: 'waders', label: 'fishing waders', garment: 'left wader', inks: { a: 'green', b: 'blue', c: 'slate' }, gait: 'wade',
    cloth: (a) => {
      if (a.region === 'shoe') return 'c';
      if (a.region === 'leg') return a.v === 9 ? 'A' : 'a';
      if (a.region === 'sleeve') return (a.v + a.x) % 4 === 0 ? 'B' : 'b';
      if (a.v > 5) return a.v === 6 ? 'A' : 'a';
      return (a.view === 'side' ? a.x === 11 || a.x === 12 : a.x === 7 || a.x === 8 || a.x === 15 || a.x === 16) ? 'c' : (a.v + a.x) % 4 === 0 ? 'B' : 'b';
    },
    trim: (p, view) => {
      if (view === 'front') p.box(9, row + 8, 14, row + 12, 'A').box(10, row + 9, 13, row + 11, 'a').both(7, row + 6, 8, row + 7, 'y').dot(16, row + 10, 'r').dot(17, row + 9, 'w');
      if (view === 'back') p.box(10, row + 3, 13, row + 5, 'c');
    },
  },
  {
    id: 'lifevest', label: 'a life vest', garment: 'life vest', inks: { a: 'red', b: 'white', c: 'blue', d: 'cyan' }, gait: 'waddle',
    cloth: (a) => (a.region === 'torso' ? (a.v > 14 ? 'c' : a.v === 6 || a.v === 11 ? 'k' : 'a') : a.region === 'sleeve' ? (a.v < 6 ? 'd' : 's') : a.region === 'leg' ? (a.v < 7 ? 'c' : 's') : 'b'),
    trim: (p, view) => {
      if (view === 'front') p.box(11, row, 12, row + 14, 'k').both(7, row - 1, 9, row + 2, 'a').both(7, row + 3, 9, row + 3, 'A').both(6, row + 8, 8, row + 9, 'b').box(10, row + 6, 13, row + 6, 'g').box(10, row + 11, 13, row + 11, 'g');
      if (view === 'back') p.box(7, row - 1, 16, row + 4, 'a').box(7, row + 5, 16, row + 5, 'A').box(8, row + 8, 15, row + 9, 'b');
      if (view === 'side') p.box(8, row - 1, 13, row + 3, 'a').box(9, row + 8, 13, row + 9, 'b');
    },
  },
  {
    id: 'sweater', label: "a fisherman's sweater", garment: 'sweater', inks: { a: 'bone', b: 'blue', c: 'black' }, gait: 'trudge', hem: 19, sleeve: 5.2,
    cloth: (a) => {
      if (a.region === 'leg') return a.v > 8 ? 'c' : 'b';
      if (a.region === 'shoe') return 'c';
      if (a.region === 'sleeve') return a.v > 10 ? 'A' : a.v % 4 === 1 ? 'A' : 'a';
      if (a.y > 16) return a.x % 2 ? 'A' : 'a';
      // Two cables, and some knitting in between.
      const n = a.view === 'side' ? a.x - 9 : a.x < 12 ? a.x - 7 : a.x - 14;
      if (n >= 0 && n < 3) return (a.v + n) % 4 === 0 || (a.v - n + 8) % 4 === 0 ? 'A' : 'a';
      return a.v % 5 === 2 && a.x % 2 ? 'A' : 'a';
    },
    trim: (p, view) => { p.box(view === 'side' ? 8 : 8, row - 1, view === 'side' ? 13 : 15, row, 'A').box(9, row, view === 'side' ? 12 : 14, row, 'a'); },
  },
  {
    id: 'wetsuit', label: 'a wetsuit', garment: 'wetsuit', inks: { a: 'ink', b: 'cyan', c: 'yellow' }, gait: 'jog',
    cloth: (a) => {
      if (a.region === 'shoe') return a.v === 0 ? 'a' : 's';
      if (a.region === 'torso') return a.view === 'side' ? (a.x > 9 && a.x < 13 ? 'b' : 'a') : (a.x < 8 || a.x > 15) && a.v > 2 ? 'b' : 'a';
      if (a.region === 'sleeve') return a.v < 2 ? 'c' : a.v > 9 ? 'a' : 'a';
      return a.view === 'side' ? (a.x === 11 || a.x === 12 ? 'b' : 'a') : a.x < 8 || a.x > 15 ? 'b' : 'a';
    },
    trim: (p, view) => {
      if (view === 'front') p.box(9, row - 1, 14, row, 'a').box(13, row + 4, 15, row + 6, 'c').box(14, row + 5, 14, row + 5, 'a');
      if (view === 'back') p.box(12, row, 12, row + 13, 'g').dot(12, row + 14, 'c').dot(12, row + 15, 'c');
    },
  },
  {
    id: 'lobster', label: 'a lobster costume', garment: 'left claw', inks: { a: 'red', b: 'pink', c: 'orange' }, gait: 'scuttle', glove: 'a', sleeve: 5,
    cloth: (a) => (a.region === 'torso' && a.view === 'front' && a.x > 7 && a.x < 16 ? (a.v % 4 === 3 ? 'c' : 'b') : a.region === 'shoe' ? 'c' : a.v % 4 === 3 ? 'A' : 'a'),
    trim: (p, view) => {
      // Three pairs of spare legs, stuffed, and a tail.
      for (const y of [6, 10, 14]) {
        if (view !== 'side') p.both(2, row + y, 5, row + y, 'c').both(1, row + y + 1, 2, row + y + 1, 'C');
        if (view === 'side') p.box(15, row + y, 18, row + y, 'c').box(18, row + y + 1, 19, row + y + 1, 'C');
      }
      if (view === 'back') p.box(8, row + 15, 15, row + 22, 'a').box(8, row + 18, 15, row + 18, 'A').box(6, row + 21, 17, row + 24, 'a').box(12, row + 21, 12, row + 24, 'A').box(9, row + 24, 9, row + 24, 'A').box(15, row + 24, 15, row + 24, 'A');
      if (view === 'side') p.box(4, row + 15, 7, row + 19, 'a').box(2, row + 19, 6, row + 21, 'a').box(2, row + 20, 4, row + 20, 'A');
    },
  },
];

/** A rope or a sash around the middle, with its ends hanging. */
const belted = (ink: string, y = 13): NonNullable<Outfit['trim']> => (p, view) => {
  p.box(view === 'side' ? 7 : 5, row + y, view === 'side' ? 16 : 18, row + y, ink);
  if (view === 'front') p.box(9, row + y, 9, row + y + 8, ink).box(11, row + y + 1, 11, row + y + 5, ink).dot(9, row + y + 9, ink.toUpperCase());
};
/** A hood, worn down. */
const hood = (ink: string): NonNullable<Outfit['trim']> => (p, view) => {
  const shade = ink.toUpperCase();
  if (view === 'front') p.both(5, row - 1, 8, row + 1, ink).both(8, row + 1, 10, row + 2, ink).both(9, row + 3, 11, row + 3, shade).both(6, row + 2, 7, row + 2, shade);
  if (view === 'back') p.box(5, row - 1, 18, row + 3, ink).spans(row + 4, [[6, 17], [8, 15], [10, 13]], ink).spans(row + 7, [[10, 13]], shade).box(8, row, 15, row, shade);
  if (view === 'side') p.box(5, row - 1, 10, row + 3, ink).box(10, row, 14, row + 1, ink).box(5, row + 4, 9, row + 4, shade);
};

/** Chiaroscuro: three apprentices of an abbey stuck at twilight, each in the clothes of some craft that is practiced there. */
const chiaroscuro: Outfit[] = [
  {
    id: 'candlekeeper', label: "a candlekeeper's robe", garment: 'robe', inks: { a: 'bone', b: 'gold', c: 'brown' }, gait: 'glide', hem: 30, sleeve: 5.4,
    cloth: (a) => (a.region === 'shoe' ? 'c' : a.region === 'sleeve' ? (a.v > 9 ? 'b' : 'a') : a.y > 28 ? 'b' : a.region === 'skirt' && a.x % 5 === 1 ? 'A' : 'a'),
    trim: (p, view) => {
      belted('b')(p, view);
      // Wax, and a flame stitched over the heart.
      if (view === 'front') p.both(8, row, 10, row, 'b').both(9, row + 1, 11, row + 1, 'b').box(15, row + 5, 15, row + 7, 'r').dot(15, row + 4, 'y').dot(16, row + 6, 'y').dot(14, row + 7, 'y').dot(13, row + 20, 'w').dot(13, row + 21, 'w').dot(14, row + 24, 'w');
      if (view === 'back') p.box(8, row, 15, row, 'b');
    },
  },
  {
    id: 'bellringer', label: "a bell-ringer's tunic", garment: 'tunic', inks: { a: 'cyan', b: 'gold', c: 'slate', d: 'chestnut' }, gait: 'toll', hem: 22,
    cloth: (a) => (a.region === 'shoe' ? 'd' : a.region === 'leg' ? (a.v > 6 && (a.v + a.x) % 4 === 0 ? 'b' : 'c') : a.region === 'sleeve' ? (a.v > 8 ? 'd' : 'a') : a.y > 20 ? 'b' : 'a'),
    trim: (p, view) => {
      p.box(view === 'side' ? 7 : 5, row + 12, view === 'side' ? 16 : 18, row + 13, 'd');
      if (view === 'front') p.both(9, row, 11, row, 'b').box(11, row + 1, 12, row + 3, 'b').box(10, row + 5, 13, row + 7, 'b').box(9, row + 8, 14, row + 8, 'b').box(11, row + 4, 12, row + 4, 'b').dot(11, row + 9, 'k').dot(12, row + 9, 'k');
      if (view === 'back') p.box(8, row, 15, row, 'b');
    },
  },
  {
    id: 'nightgarden', label: "a night gardener's smock", garment: 'smock', inks: { a: 'green', b: 'khaki', c: 'white', d: 'chestnut', e: 'slate' }, gait: 'amble', hem: 25, sleeve: 5,
    cloth: (a) => (a.region === 'shoe' ? 'd' : a.region === 'leg' ? 'e' : a.region === 'sleeve' ? (a.v > 10 ? 's' : a.v === 10 ? 'A' : 'a') : a.view === 'front' && a.y > 8 && Math.abs(a.x - 11.5) < 5 ? 'b' : a.region === 'skirt' && a.x % 4 === 0 ? 'A' : 'a'),
    trim: (p, view) => {
      p.box(view === 'side' ? 7 : 5, row + 9, view === 'side' ? 16 : 18, row + 9, 'B');
      if (view === 'front') {
        p.both(8, row, 10, row + 1, 'A').box(9, row + 13, 14, row + 17, 'B').box(10, row + 14, 13, row + 17, 'b');
        // Moonflowers in the pocket.
        p.box(10, row + 11, 11, row + 12, 'c').box(13, row + 10, 14, row + 11, 'c').dot(10, row + 13, 'a').dot(13, row + 12, 'a').dot(11, row + 12, 'y').dot(14, row + 11, 'y');
      }
      if (view === 'back') p.both(9, row + 8, 10, row + 11, 'b').box(11, row + 9, 12, row + 14, 'B');
    },
  },
  {
    id: 'starcloak', label: 'a cloak sewn with stars', garment: 'cloak', inks: { a: 'blue', b: 'lilac', c: 'white', d: 'black' }, gait: 'sweep', hem: 30, sleeve: 5.4,
    cloth: (a) => {
      if (a.region === 'shoe') return 'd';
      if (a.region === 'leg') return 'b';
      if (hanging(a) && gap(a, 2.6 + a.y / 14)) return 'b';
      const n = (a.x * 5 + a.y * 7) % 23;
      return n === 0 ? 'c' : n === 9 ? 'y' : 'a';
    },
    trim: (p, view) => {
      hood('a')(p, view);
      if (view === 'front') p.box(10, row + 3, 13, row + 4, 'y').box(11, row + 4, 12, row + 4, 'w');
      if (view === 'back') p.box(11, row + 12, 12, row + 15, 'c').box(10, row + 13, 13, row + 14, 'c');
    },
  },
  {
    id: 'glassmaker', label: "a glassmaker's apron", garment: 'apron', inks: { a: 'slate', b: 'cyan', c: 'red', d: 'gold', e: 'purple', f: 'brown' }, gait: 'tread', hem: 24,
    cloth: (a) => {
      if (a.region === 'shoe') return 'f';
      if (a.region === 'leg') return 'A';
      if (a.region === 'sleeve') return a.v > 7 ? 'f' : 'a';
      const pane = a.view === 'front' ? a.y > 3 && Math.abs(a.x - 11.5) < 6 : a.view === 'side' && a.y > 3 && a.x > 12;
      if (!pane) return 'a';
      // Leaded glass, as near as cloth can get.
      const [i, j] = [a.x - a.y + 60, a.x + a.y];
      return i % 6 === 0 || j % 6 === 0 ? 'k' : ['b', 'c', 'd', 'e'][(Math.floor(i / 6) + Math.floor(j / 6) * 3) % 4];
    },
    trim: (p, view) => {
      if (view === 'front') p.both(8, row, 8, row + 3, 'f').box(6, row + 3, 17, row + 3, 'f');
      if (view === 'back') p.spans(row, [[7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16]], 'f').spans(row, [[15, 16], [14, 15], [13, 14], [12, 13], [11, 12], [10, 11], [9, 10], [8, 9], [7, 8]], 'f').box(5, row + 12, 18, row + 12, 'f').both(9, row + 13, 10, row + 15, 'f');
    },
  },
  {
    id: 'weaver', label: "a weaver's shawl", garment: 'shawl', inks: { a: 'lilac', b: 'chalk', c: 'purple', d: 'slate', e: 'brown' }, gait: 'swish', hem: 28,
    cloth: (a) => {
      if (a.region === 'shoe') return 'e';
      if (a.region === 'leg') return 'e';
      // Overlapping threads, light over dark.
      const woven = (a.x + a.v) % 4 === 0 ? 'b' : (a.x - a.v + 40) % 4 === 0 ? 'c' : 'a';
      if (a.region === 'sleeve') return a.v < 8 ? woven : 'd';
      if (a.region === 'torso' && a.v < 12 - Math.abs(a.x - 11.5) / 2) return woven;
      return a.region === 'skirt' && a.v === 8 ? 'c' : a.region === 'skirt' && a.x % 4 === 1 ? 'D' : 'd';
    },
    trim: (p, view) => {
      // A fringe along the edge.
      if (view !== 'side') for (let x = 6; x < 18; x += 2) p.box(x, row + 12 - (Math.abs(x - 11.5) >> 1), x, row + 13 - (Math.abs(x - 11.5) >> 1), 'b');
      if (view === 'front') p.box(11, row + 1, 12, row + 2, 'y').both(9, row, 10, row, 's');
    },
  },
  {
    id: 'scribe', label: "an ink-stained scribe's robe", garment: 'robe', inks: { a: 'gray', b: 'black', c: 'white', d: 'chestnut' }, gait: 'scurry', hem: 29, sleeve: 5.4,
    cloth: (a) => {
      if (a.region === 'shoe') return 'd';
      if (a.region === 'sleeve') return a.v > 8 && (a.x + a.v) % 3 === 0 ? 'b' : a.v > 10 ? 'c' : 'a';
      if (a.region === 'skirt' && a.x % 5 === 3) return 'A';
      const [x, y] = [a.x - 8, a.y - 19];
      return a.view === 'front' && (x * x + y * y < 5 || (a.x === 14 && a.y === 23) || (a.x === 8 && a.y > 20 && a.y < 25)) ? 'b' : 'a';
    },
    trim: (p, view) => {
      belted('d')(p, view);
      if (view !== 'side') p.box(8, row - 1, 15, row, 'c');
      // A page tucked in the belt, and a quill that belongs to somebody else.
      if (view === 'front') p.box(13, row + 9, 16, row + 14, 'c').box(14, row + 10, 15, row + 10, 'k').box(14, row + 12, 15, row + 12, 'k');
      if (view === 'side') p.box(8, row - 1, 13, row, 'c').box(8, row + 11, 11, row + 16, 'd');
    },
  },
  {
    id: 'pilgrim', label: "a pilgrim's traveling cloak", garment: 'cloak', inks: { a: 'purple', b: 'bone', c: 'gray', d: 'brown' }, gait: 'hike', hem: 27, sleeve: 5.2,
    cloth: (a) => {
      if (a.region === 'shoe') return 'd';
      if (a.region === 'leg') return a.v % 3 === 0 ? 'C' : 'c';
      if (hanging(a) && gap(a, 1.6 + a.y / 10)) return 'b';
      // Patched twice, by hand.
      if (a.region === 'skirt' && a.x > 4 && a.x < 8 && a.y > 19 && a.y < 24) return 'b';
      return a.y % 9 === 8 && hanging(a) ? 'A' : 'a';
    },
    trim: (p, view) => {
      hood('a')(p, view);
      if (view === 'front') p.box(8, row + 13, 15, row + 13, 'd').box(10, row + 4, 13, row + 4, 'y').dot(15, row + 7, 'w').dot(15, row + 8, 'w').dot(14, row + 8, 'w').dot(16, row + 8, 'w');
      if (view === 'back') p.box(8, row + 9, 15, row + 15, 'b').box(8, row + 11, 15, row + 11, 'd').box(8, row + 14, 15, row + 14, 'd').both(8, row + 8, 9, row + 9, 'd');
    },
  },
];

/** Station Zero: a long way south, dressed for it, more or less. */
const station: Outfit[] = [
  ...borrowed('plaid', 'scout', 'tracksuit'),
  {
    id: 'parka', label: 'a very large parka', garment: 'parka', inks: { a: 'orange', b: 'khaki', c: 'ink', d: 'black' }, gait: 'trudge', hem: 23, sleeve: 6, glove: 'c',
    cloth: (a) => {
      if (a.region === 'leg') return 'c';
      if (a.region === 'shoe') return 'd';
      if (a.region === 'sleeve') return a.v === 9 ? 'w' : a.v > 9 ? 'b' : 'a';
      return a.region === 'torso' && a.v === 9 ? 'w' : a.region === 'skirt' && a.v > 3 ? 'b' : 'a';
    },
    trim: (p, view) => {
      // A ruff with a hood behind it, a flap, and two pockets that have a sandwich in them.
      if (view === 'front') p.both(5, row - 1, 9, row + 1, 'b').both(6, row + 2, 8, row + 2, 'B').box(12, row + 2, 12, row + 21, 'A').both(6, row + 13, 9, row + 16, 'A').both(6, row + 13, 9, row + 13, 'w').dot(11, row + 6, 'k').dot(11, row + 12, 'k').dot(11, row + 18, 'k');
      if (view === 'back') p.box(5, row - 2, 18, row + 5, 'b').box(6, row - 1, 17, row + 4, 'A').box(8, row, 15, row + 2, 'a');
      if (view === 'side') p.box(5, row - 1, 10, row + 4, 'b').box(6, row, 9, row + 3, 'A').box(11, row, 15, row + 1, 'b');
    },
  },
  {
    id: 'snowsuit', label: 'a puffy snowsuit', garment: 'snowsuit', inks: { a: 'pink', b: 'purple', c: 'cyan', d: 'white' }, gait: 'puff', hem: 19, sleeve: 5.8, glove: 'c',
    // Quilted all the way down, so it creases every fourth row.
    cloth: (a) => (a.region === 'shoe' ? 'b' : a.region === 'torso' && a.v > 11 && a.v < 14 ? 'c' : a.y % 5 === 3 ? 'A' : a.region === 'sleeve' && a.v > 10 ? 'b' : 'a'),
    trim: (p, view) => {
      if (view === 'front') p.box(8, row - 1, 15, row, 'b').box(12, row + 1, 12, row + 18, 'g').dot(12, row + 2, 'y').dot(12, row + 3, 'y').box(14, row + 5, 16, row + 7, 'd').dot(15, row + 6, 'c');
      if (view === 'back') p.box(7, row - 1, 16, row + 1, 'b').box(9, row + 6, 14, row + 9, 'd').box(11, row + 6, 12, row + 9, 'c');
      if (view === 'side') p.box(8, row - 1, 14, row, 'b');
    },
  },
  {
    id: 'knitted', label: 'a sweater with reindeer on it', garment: 'reindeer sweater', inks: { a: 'red', b: 'white', c: 'green', d: 'brown' }, gait: 'stomp', hem: 19, sleeve: 5.2,
    cloth: (a) => {
      if (a.region === 'leg') return 'd';
      if (a.region === 'shoe') return 'c';
      if (a.region === 'sleeve') return a.v > 10 ? 'c' : a.v === 3 ? 'b' : a.v === 5 && a.x % 2 ? 'b' : 'a';
      return a.y === 2 && a.x % 2 ? 'b' : a.y === 4 ? 'c' : a.y === 14 ? 'c' : a.y === 16 && a.x % 2 ? 'b' : a.y > 17 ? (a.x % 2 ? 'A' : 'a') : 'a';
    },
    trim: (p, view) => {
      p.box(view === 'side' ? 9 : 8, row - 1, view === 'side' ? 13 : 15, row, 'c');
      // Two of them, looking at each other. They have been for years.
      if (view !== 'side') for (const [x, d] of [[7, 1], [16, -1]]) p.box(Math.min(x, x + 3 * d), row + 9, Math.max(x, x + 3 * d), row + 10, 'b').dot(x, row + 11, 'b').dot(x, row + 12, 'b').dot(x + 2 * d, row + 11, 'b').dot(x + 2 * d, row + 12, 'b').dot(x + 3 * d, row + 8, 'b').dot(x + 2 * d, row + 7, 'b').dot(x + 4 * d, row + 7, 'b');
      else p.box(10, row + 9, 13, row + 10, 'b').dot(10, row + 11, 'b').dot(13, row + 11, 'b').dot(13, row + 8, 'b');
    },
  },
  {
    id: 'penguin', label: 'a penguin costume', garment: 'left flipper', inks: { a: 'ink', b: 'white', c: 'orange', d: 'yellow' }, gait: 'waddle', hem: 26, sleeve: 5.4, glove: 'a',
    cloth: (a) => {
      if (a.region === 'shoe' || a.region === 'leg') return 'c';
      if (a.region === 'sleeve') return 'a';
      const belly = a.view === 'front' ? Math.abs(a.x - 11.5) < (a.y < 3 ? 2.5 : a.y > 22 ? 3 : 4.5) : a.view === 'side' && a.x > 13 && a.y > 2;
      return belly ? 'b' : 'a';
    },
    trim: (p, view) => {
      if (view === 'front') p.both(9, row, 10, row, 'd').box(10, row + 1, 13, row + 1, 'd').box(12, row + 5, 12, row + 20, 'B').box(12, row + 6, 12, row + 7, 'g');
      if (view === 'back') p.box(12, row + 2, 12, row + 16, 'g').box(10, row + 23, 13, row + 25, 'A');
      if (view === 'side') p.box(12, row, 15, row + 1, 'd').box(4, row + 20, 7, row + 22, 'a');
    },
  },
  {
    id: 'skier', label: 'a ski jacket and goggles', garment: 'ski jacket', inks: { a: 'cyan', b: 'yellow', c: 'ink', d: 'orange' }, gait: 'swagger', sleeve: 5.4, glove: 'c',
    cloth: (a) => {
      if (a.region === 'shoe') return 'd';
      if (a.region === 'leg') return (a.view === 'side' ? a.x === 11 || a.x === 12 : a.x < 8 || a.x > 15) ? 'b' : 'c';
      if (a.region === 'sleeve') return a.v > 3 && a.v < 7 ? 'b' : a.v > 9 ? 'c' : 'a';
      // A chevron, pointing at the snack bar.
      const at = a.v - (a.view === 'side' ? 0 : Math.round(Math.abs(a.x - 11.5) / 2)) * -1;
      return at > 6 && at < 9 ? 'b' : at === 9 || at === 10 ? 'd' : a.v > 14 ? 'c' : 'a';
    },
    trim: (p, view) => {
      // The goggles hang round the neck, or nobody could tell who anybody was.
      if (view === 'front') p.both(6, row, 7, row, 'c').box(7, row + 1, 16, row + 4, 'c').both(8, row + 2, 10, row + 3, 'd').both(8, row + 2, 8, row + 2, 'w').box(12, row + 5, 12, row + 16, 'g').box(15, row + 12, 17, row + 14, 'w');
      if (view === 'back') p.box(7, row, 16, row + 1, 'c');
      if (view === 'side') p.box(8, row, 13, row + 1, 'c').box(14, row + 1, 16, row + 3, 'd');
    },
  },
];

/** By the id of the scenario. The Drive-In has the sixteen that were made for it. */
export const wardrobes: Record<string, readonly Outfit[]> = { drivein: eighties, dredge, lowtide, chiaroscuro, station, /* Straight out of 1987. */ afraid: eighties };

/** For somebody who turns up again years later, in what they have to wear to work. Nobody is dealt these. */
export const uniforms: Outfit[] = [
  {
    id: 'nightguard', label: "a night guard's uniform", garment: 'uniform', inks: { a: 'ink', b: 'cyan', c: 'black', d: 'gold' }, gait: 'amble', hem: 19,
    cloth: (a) => (a.region === 'shoe' ? 'c' : a.region === 'leg' ? 'A' : a.region === 'torso' && a.v === 14 ? 'c' : 'a'),
    trim: (p, view) => {
      if (view === 'front') p.both(7, row, 9, row + 2, 'b').box(11, row + 1, 12, row + 9, 'c').box(7, row + 5, 9, row + 7, 'd').box(14, row + 5, 17, row + 6, 'w').box(11, row + 14, 12, row + 14, 'd').box(17, row + 15, 17, row + 20, 'g').box(16, row + 18, 18, row + 21, 'd').dot(17, row + 20, 'c');
      if (view === 'back') p.box(7, row + 4, 16, row + 6, 'd').box(8, row + 5, 15, row + 5, 'A');
      if (view === 'side') p.box(8, row, 14, row + 1, 'b').box(10, row + 15, 11, row + 20, 'd');
    },
  },
];
/** What a scenario's kids can be dealt. One that has no clothes of its own yet borrows the Drive-In's. */
export const wardrobe = (scenario: string): readonly Outfit[] => wardrobes[scenario] ?? eighties;
/** Every outfit there is, once. */
export const everyOutfit: Outfit[] = [...new Set(Object.values(wardrobes).flat())];
