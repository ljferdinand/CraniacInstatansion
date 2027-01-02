/** The original screen's letters on buttons for fingers: a name in a thin frame, lit up back to front when it's chosen. */
import { glyphPixel } from '../../format/font.ts';
import { COLOR, PALETTE } from '../../format/screen.ts';
import type { Deck } from '../view.ts';

/** One line, or two if that makes the letters larger. All of them share a size. */
export function lettering(names: string[], w: number, h: number): { dot: number; lines: (name: string) => string[] } {
  const fits = (lines: string[][]) => Math.min(...lines.map((l) => Math.min(Math.floor(w / (Math.max(...l.map((s) => s.length)) * 8 + 6)), Math.floor(h / (l.length * 9 + 7)))));
  const [one, two] = [fits(names.map((n) => [n])), fits(names.map((n) => n.split(' ')))];
  return two > one ? { dot: Math.max(1, two), lines: (n) => n.split(' ') } : { dot: Math.max(1, one), lines: (n) => [n] };
}

/** Writes lines into the middle of a picture, dot by dot. */
function write(g: CanvasRenderingContext2D, all: string[], ink: string): void {
  const { width, height } = g.canvas;
  g.fillStyle = ink;
  all.forEach((line, n) => {
    const [x, y] = [Math.round((width - line.length * 8) / 2), Math.round((height - all.length * 9 + 1) / 2) + n * 9];
    [...line].forEach((ch, i) => { for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) if (glyphPixel(ch.charCodeAt(0), a, b)) g.fillRect(x + i * 8 + a, y + b, 1, 1); });
  });
}

export const classicDeck: Deck = {
  rows: 160,
  top: 16,
  key(name, names, look, down, w, h) {
    const { dot, lines } = lettering(names, w, h);
    const c = document.createElement('canvas');
    [c.width, c.height] = [Math.round(w / dot), Math.round(h / dot)];
    const g = c.getContext('2d')!;
    const ink = `rgb(${PALETTE[look === 'key' ? COLOR.verb : COLOR.hot]})`;
    g.fillStyle = look === 'lit' ? ink : down ? `rgb(${PALETTE[17]})` : '#000';
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = look === 'key' ? `rgb(${PALETTE[23]})` : ink;
    g.strokeRect(0.5, 0.5, c.width - 1, c.height - 1);
    write(g, lines(name), look === 'lit' ? '#000' : ink);
    return c;
  },
  named: true,
  thing(_, name, look) {
    // As many words to a line as eight letters leave room for.
    const all = name.split(' ').reduce<string[]>((l, word) => (l.length && l.at(-1)!.length + word.length < 9 ? [...l.slice(0, -1), `${l.at(-1)} ${word}`] : [...l, word]), []);
    const c = document.createElement('canvas');
    [c.width, c.height] = [Math.max(6, ...all.map((l) => l.length)) * 8 + 2, Math.max(3, all.length) * 9];
    write(c.getContext('2d')!, all, look === 2 ? '#000' : `rgb(${PALETTE[look ? COLOR.hot : COLOR.inventory]})`);
    return c;
  },
};
