/** Mystical keepers of the Abbey of Seven Panes and the three Shadow Aspects. */
import type { FrameSet, Image } from '../../format/types.ts';
import { Canvas } from '../canvas.ts';
import { rows, sitter } from '../figure.ts';
import {
  AMBER, BLACK, BLUE, CREAM, CYAN, DARK, DUSK, INK, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, PURPLE, SILVER, TEAL, UMBER, WHITE, WOOD, YELLOW,
} from '../palette.ts';

const CLEAR = 13;
const cutOut = (w: number, h: number, draw: (c: Canvas, talking: boolean) => void): { S: FrameSet } => {
  const picture = (talking: boolean): Image => {
    const c = new Canvas(w, h, CLEAR);
    draw(c, talking);
    return c.toImage().map((r) => r.replaceAll('d', '.'));
  };
  const still = picture(false);
  return { S: { stand: still, walk: [still], talk: picture(true) } };
};

const hoodHead = `
...hhhhhh...
..hhhhhhhh..
.hhhhhhhhhh.
.hhkkkkkkhh.
.hhsssssshh.
.hhsssssshh.
.hsskkskssh.
.hssewsewsh.
.hsssssssss.
.hsssnnsssh.
.hsssssssss.
.hhssmmsshh.
..hhsssshh..
..hhhhhhhh..
...hhhhhh...
..hhhhhhhh..
..rrrrrrrr..`;

const robe = (): string[] => Array.from({ length: 35 }, (_, y) => {
  if (y > 32) return '...bb..bb...';
  if (y < 4) return '..SSrrrrSS..';
  if (y < 14) return '.SSSDrrDSSS.';
  if (y < 24) return '.SSSDrrDSSS.';
  return '.SSSSSSSSSS.';
});

export const keeper = sitter(rows(hoodHead), robe(), {
  s: [20, 28, 22], h: [NAVY, MIDNIGHT, BLUE], r: [WOOD, AMBER, CREAM], S: [NAVY, MIDNIGHT, PURPLE], D: [BLACK, NAVY, MIDNIGHT],
});

export const gardener = sitter(rows(hoodHead), robe(), {
  s: [28, 10, 22], h: [BLACK, PINE, MOSS], r: [UMBER, AMBER, YELLOW], S: [BLACK, PINE, MOSS], D: [BLACK, BLACK, PINE],
});

export const weaver = sitter(rows(hoodHead), robe(), {
  s: [28, 22, 1], h: [NAVY, DUSK, PURPLE], r: [MID, SILVER, WHITE], S: [MIDNIGHT, DUSK, PURPLE], D: [NAVY, MIDNIGHT, DUSK],
});

export const archivist = sitter(rows(hoodHead), robe(), {
  s: [10, 28, 22], h: [BLACK, UMBER, WOOD], r: [INK, SILVER, CREAM], S: [INK, DARK, MID], D: [BLACK, INK, DARK],
});

export const ringer = sitter(rows(hoodHead), robe(), {
  s: [20, 28, 22], h: [NAVY, TEAL, CYAN], r: [UMBER, AMBER, YELLOW], S: [NAVY, BLUE, TEAL], D: [BLACK, NAVY, BLUE],
});

/** The Velvet Moth: midnight wings dusted with pale silver eyespots. */
export const moth = cutOut(20, 52, (c, talking) => {
  const spread = talking ? 9 : 8;
  c.oval(9.5, 22, spread, 12, BLACK).oval(9.5, 22, spread - 1, 10, MIDNIGHT).oval(9.5, 22, spread - 2.5, 8, PURPLE);
  for (const x of [4.5, 14.5]) c.oval(x, 20, 2.5, 4, BLACK).oval(x, 20, 1.5, 3, AMBER).speck(x, 19, CREAM);
  c.oval(9.5, 26, 2, 14, BLACK).oval(9.5, 26, 1.5, 12, NAVY).rect(9.5, 18, 1, 16, SILVER);
  c.line(9, 12, 6, 5, SILVER).line(10, 12, 13, 5, SILVER);
  c.oval(9.5, 15, 1.5, 2, talking ? WHITE : PALE);
});

/** The Hollow Choir: three pale glass masks drifting as one chord. */
export const choir = cutOut(20, 54, (c, talking) => {
  for (const [cx, cy] of [[4, 24], [15, 24], [9.5, 15]] as const) {
    c.rect(cx - 2, cy + 7, 5, 16, BLACK).ramp(cx - 1.5, cy + 7, 4, 15, [BLUE, MIDNIGHT, NAVY]);
    c.oval(cx, cy, 3.5, 7, BLACK).oval(cx, cy, 3, 6, PALE).oval(cx - 0.5, cy - 1, 2, 4, WHITE);
    c.rect(cx - 1, cy - 2, 1, 2, NAVY).rect(cx + 1, cy - 2, 1, 2, NAVY);
    if (talking) c.oval(cx, cy + 3, 1, 2, NAVY);
    else c.rect(cx - 0.5, cy + 3, 2, 1, TEAL);
  }
});

/** The Glass Eclipse: a black disc ringed by shifting silver fire. */
export const eclipse = cutOut(20, 54, (c, talking) => {
  c.rect(9.5, 38, 1, 14, BLACK).rect(9.5, 38, 0.5, 12, CYAN);
  c.oval(9.5, 23, 8.5, 17, talking ? WHITE : AMBER).oval(9.5, 23, 7.5, 15, SILVER).oval(9.5, 23, 6, 12, BLACK);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    c.speck(9.5 + Math.cos(a) * 8, Math.round(23 + Math.sin(a) * 15), talking ? CREAM : YELLOW);
  }
});
