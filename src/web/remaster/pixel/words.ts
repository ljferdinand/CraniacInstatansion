/** What people say, in balloons that point at their mouths, and what nobody says, on slips of paper. Everything here is in pixels, two to a room unit. */
import { blend, chance, rgb } from '../roto/ramps.ts';
import { type Sheet, sheet } from './live.ts';
import { FONTS, type Font, S, glyph, measure } from './paint.ts';

export const [WIDE, TALL] = [320 * S, 136 * S];
const INK = '#120a1e';
/** From one line to the next. */
const LINE = { big: 21, say: 14, tiny: 7, scream: 27, shriek: 40, vow: 29, verse: 42 } as const;
const CAP = { big: 15, say: 10, tiny: 5, scream: 22, shriek: 33, vow: 19, verse: 27 } as const;

const hex = (c: readonly number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a: string, b: string, t: number): string => hex(blend(rgb(a), rgb(b), t));

/** A scrap of picture, set dot by dot. */
export class Slip {
  readonly w: number;
  readonly h: number;
  private readonly dots: Uint32Array;
  constructor(w: number, h: number) {
    [this.w, this.h] = [Math.ceil(w), Math.ceil(h)];
    this.dots = new Uint32Array(this.w * this.h);
  }
  px(x: number, y: number, color: string, a = 1): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const n = parseInt(color.slice(1), 16);
    this.dots[y * this.w + x] = ((Math.round(a * 255) << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  text(words: string, x: number, line: number, font: Font, color: string | ((y: number) => string)): void {
    for (const ch of words) {
      const g = FONTS[font][ch] ?? FONTS[font]['?'];
      glyph(g, Math.round(x), line, (a, b) => this.px(a, b, typeof color === 'string' ? color : color(b - line + CAP[font])));
      x += g[0];
    }
  }
  /**
   * Cuts a shape out of paper: an outline around it, a darker edge low down and to the right, and a shadow where it falls.
   * `inside` is asked for every dot.
   */
  paper(inside: (x: number, y: number) => boolean, paper: string, ink: string, { thick = 1, drop = 3, lit = '#ffffff', shade = mix(paper, ink, 0.22) } = {}): void {
    const { w, h } = this;
    const on = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) on[y * w + x] = 1;
    const at = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && on[y * w + x] === 1;
    const near = (x: number, y: number) => { for (let j = -thick; j <= thick; j++) for (let i = -thick; i <= thick; i++) if (Math.abs(i) + Math.abs(j) <= thick && at(x + i, y + j)) return true; return false; };
    const edge = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (near(x, y)) edge[y * w + x] = 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (at(x, y)) this.px(x, y, !at(x, y - 2) ? lit : !at(x, y + 2) || !at(x + 2, y) ? shade : !at(x, y + 4) && ((x + y) & 1) ? shade : paper);
      else if (edge[y * w + x]) this.px(x, y, ink);
      else if (drop && x >= drop && y >= drop + 1 && edge[(y - drop - 1) * w + x - drop]) this.px(x, y, '#0a0618', 0.42);
    }
  }
  shown(): Sheet {
    const c = sheet(this.w, this.h);
    const g = c.getContext('2d')!;
    const d = g.createImageData(this.w, this.h);
    new Uint32Array(d.data.buffer).set(this.dots);
    g.putImageData(d, 0, 0);
    return c;
  }
}

interface Kept { c: Sheet; x: number; y: number }
const kept = new Map<string, Kept>();
function once(key: string, make: () => Kept): Kept {
  let k = kept.get(key);
  if (!k) {
    if (kept.size > 40) kept.delete(kept.keys().next().value!);
    kept.set(key, (k = make()));
  }
  return k;
}

interface Page { lines: string[]; w: number; h: number }
/** Breaks words into lines of about the same length, no wider than `most`. */
export function lay(text: string, font: Font, most: number): Page {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const wrap = (limit: number) => {
    const lines = [''];
    for (const word of words) {
      const last = lines[lines.length - 1];
      if (last && measure(`${last} ${word}`, font) > limit) lines.push(word);
      else lines[lines.length - 1] = last ? `${last} ${word}` : word;
    }
    return lines;
  };
  let lines = wrap(most);
  // As narrow as it gets without another line, so that no word is left alone on the last one.
  for (let limit = most - 6; limit > 50; limit -= 6) {
    const tighter = wrap(limit);
    if (tighter.length > lines.length || tighter.some((l) => measure(l, font) > limit)) break;
    lines = tighter;
  }
  return { lines, w: Math.max(...lines.map((l) => measure(l, font))), h: (lines.length - 1) * LINE[font] + CAP[font] };
}

const loud = (text: string) => /!\s*$/.test(text) && /\b[A-Z]{3,}\b/.test(text);
/** How far outside a box with round corners a point is. */
const outside = (x: number, y: number, rx: number, ry: number, r: number) => {
  const [a, b] = [Math.max(0, Math.abs(x) - rx + r), Math.max(0, Math.abs(y) - ry + r)];
  return Math.hypot(a, b) - r;
};

export interface Speaker {
  /** Where the words come from, in the picture, in room units. Off to one side for somebody who can't be seen. */
  x: number;
  y: number;
  /** The highest thing that shouldn't be covered: the top of a head. */
  top: number;
  color: string;
  here: boolean;
}

/** How big a balloon is as it pops up. */
const POP = [0.5, 0.86, 1.08];
/** A balloon with a tail. `age` is in seconds. `big` is for small screens. */
export function balloon(g: CanvasRenderingContext2D, text: string, who: Speaker, age: number, big: boolean): void {
  const shout = loud(text);
  const font = big ? 'big' : 'say';
  const step = Math.floor(age / 0.04);
  const grow = POP[step] ?? 1;
  const wild = shout ? Math.floor(age * 7) % 2 : 0;
  // In steps, so that a tail doesn't shiver after somebody who breathes.
  const snap = (v: number) => Math.round((v * S) / 4) * 4;
  const [mx, my] = who.here ? [snap(who.x), snap(who.y)] : [who.x < 160 ? -12 : WIDE + 12, Math.max(60, snap(who.y))];
  const [sx, top] = [snap(who.x), snap(who.top)];
  const k = once(`${text} ${mx} ${my} ${top} ${grow} ${wild} ${font}`, () => {
    const { lines, w, h } = lay(text, font, big ? 330 : 250);
    const [rx, ry] = [Math.round(w / 2 + 13 + (shout ? 5 : 0)), Math.round(h / 2 + 10 + (shout ? 3 : 0))];
    const hold = (v: number) => Math.round(Math.max(rx + 10, Math.min(WIDE - rx - 10, v)));
    let cx = hold(sx + (sx < WIDE / 2 ? rx * 0.35 : -rx * 0.35));
    let cy = top - 15 - ry;
    if (cy < ry + 8) {
      cy = ry + 8;
      // No room above: next to the head, on the side with more of it.
      if (cy + ry > top - 4) cx = sx < WIDE / 2 ? hold(Math.max(cx, sx + 28 + rx)) : hold(Math.min(cx, sx - 28 - rx));
    }
    const [dx, dy] = [mx - cx, my - cy];
    const far = Math.hypot(dx, dy) || 1;
    const reach = Math.max(0, far - 12);
    const [ex, ey] = [cx + (dx / far) * reach, cy + (dy / far) * reach];
    const [bx, by] = [Math.max(cx - rx * 0.62, Math.min(cx + rx * 0.62, cx + (dx / far) * rx * 0.7)), cy + Math.max(-1, Math.min(1, (dy / far) * 1.6)) * ry * 0.5];
    const [l, t] = [Math.floor(Math.min(cx - rx, ex)) - 14, Math.floor(Math.min(cy - ry, ey)) - 14];
    const slip = new Slip(Math.ceil(Math.max(cx + rx, ex)) + 16 - l, Math.ceil(Math.max(cy + ry, ey)) + 16 - t);
    // The tail is a row of dots that get smaller, bending a little on the way.
    const tail = new Uint8Array(slip.w * slip.h);
    const root = Math.min(8, 5 + reach * 0.02) * Math.min(1, grow);
    const [qx, qy] = [(bx + ex) / 2 + (dy / far) * 5, (by + ey) / 2 - (dx / far) * 5];
    if (grow >= 1) for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const [px, py] = [(1 - u) ** 2 * bx + 2 * u * (1 - u) * qx + u * u * ex - l, (1 - u) ** 2 * by + 2 * u * (1 - u) * qy + u * u * ey - t];
      const r = root * (1 - u) ** 0.9 + 0.6;
      for (let y = Math.ceil(py - r); y <= py + r; y++) for (let x = Math.ceil(px - r); x <= px + r; x++) if (Math.hypot(x - px, y - py) <= r && x >= 0 && y >= 0 && x < slip.w && y < slip.h) tail[y * slip.w + x] = 1;
    }
    const [gx, gy] = [rx * grow, ry * grow];
    slip.paper((x, y) => {
      if (tail[y * slip.w + x]) return true;
      const [a, b] = [x + l - cx, y + t - cy];
      const d = outside(a, b, gx, gy, Math.min(13, gy));
      if (!shout) return d <= 0;
      // Points all around, no two the same.
      const out = Math.max(Math.abs(a) / gx, Math.abs(b) / gy) || 1;
      const [u, v] = [a / out, b / out];
      const round = Math.abs(v) >= gy - 0.01 ? (v < 0 ? u + gx : 3 * gx + 2 * gy - u) : u > 0 ? 2 * gx + v + gy : 4 * gx + 3 * gy - v;
      const all = (gx + gy) * 4;
      const turn = (round / all) * Math.round(all / 27) + wild * 0.5;
      const n = Math.floor(turn);
      return d <= (1 - Math.abs((turn - n) * 2 - 1)) * (6 + chance(n, wild, 9) * 6) - 2;
    }, mix('#fffaf0', who.color, 0.1), mix(who.color, INK, 0.72), { thick: shout ? 2 : 1 });
    if (grow === 1 || grow > 1) lines.forEach((s, i) => slip.text(s, cx - l - Math.floor(measure(s, font) / 2), Math.round(cy - t - h / 2 + CAP[font] + i * LINE[font]), font, '#1c1226'));
    return { c: slip.shown(), x: l, y: t };
  });
  g.drawImage(k.c, k.x, k.y);
}

/** The story, talking to itself. `alarm` is for news nobody wants, and `heard` for words that come from nowhere in particular. */
export function caption(g: CanvasRenderingContext2D, text: string, age: number, big: boolean, { alarm = false, heard = false, low = false } = {}): void {
  const font = big ? 'big' : 'say';
  const wild = heard ? Math.floor(age * 5) % 3 : 0;
  const k = once(`${text} ${alarm} ${heard} ${low} ${wild} ${font}`, () => {
    const { lines, w, h } = lay(text, font, big ? 540 : 430);
    const [bw, bh] = [w + 30, h + 22];
    const slip = new Slip(bw + 24, bh + 24);
    const [mx, my] = [bw / 2 + 10, bh / 2 + 10];
    if (heard) slip.paper((x, y) => outside(x - mx, y - my, bw / 2, bh / 2, Math.min(16, bh / 2)) <= Math.sin((x + y * 0.7) / 5 + wild * 2.1) * 1.7 - 1, '#1c1638', '#8fe6df', { lit: '#3a3470', shade: '#120d28' });
    else {
      // A ticket: a bite out of each corner, and a line inside the edge.
      const bite = (x: number, y: number) => Math.hypot(Math.abs(x - mx) - bw / 2, Math.abs(y - my) - bh / 2) < 6.2;
      slip.paper((x, y) => outside(x - mx, y - my, bw / 2, bh / 2, 0) <= 0 && !bite(x, y), alarm ? '#8c1f34' : '#ffe2a0', INK, { lit: alarm ? '#c8404c' : '#fff6d0', shade: alarm ? '#5c1230' : '#d99a54' });
      const [l, t, r, b] = [Math.ceil(mx - bw / 2) + 4, Math.ceil(my - bh / 2) + 4, Math.floor(mx + bw / 2) - 4, Math.floor(my + bh / 2) - 4];
      const rule = alarm ? '#d9606a' : '#c8823c';
      for (let x = l + 6; x <= r - 6; x++) { slip.px(x, t, rule); slip.px(x, b, rule); }
      for (let y = t + 6; y <= b - 6; y++) { slip.px(l, y, rule); slip.px(r, y, rule); }
      for (const [x, y] of [[l + 5, t + 1], [l + 4, t + 2], [l + 4, t + 3], [l + 3, t + 4], [l + 2, t + 4], [l + 1, t + 5]]) for (const [X, Y] of [[x, y], [l + r - x, y], [x, t + b - y], [l + r - x, t + b - y]]) slip.px(X, Y, rule);
    }
    lines.forEach((s, i) => slip.text(s, heard ? mx - Math.floor(measure(s, font) / 2) : 25, Math.round(my - h / 2 + CAP[font] + i * LINE[font]), font, heard ? '#d6fff6' : alarm ? '#fff1e0' : '#2a1626'));
    return { c: slip.shown(), x: Math.round(heard || low ? WIDE / 2 - mx : 2), y: Math.round(low ? TALL - bh - 20 : 0) };
  });
  const u = Math.min(1, Math.ceil(age / 0.04) / 4);
  g.globalAlpha = u;
  g.drawImage(k.c, k.x, k.y - Math.round((1 - u) * 6));
  g.globalAlpha = 1;
}

/** Where the last words go, in rooms with something at the end that nobody should miss. Everywhere else they're in the middle. */
const ASIDE: Record<string, 'top' | 'bottom'> = { lot: 'bottom', ride: 'bottom', behind: 'bottom', bedroom: 'bottom', highway: 'top', hall: 'top', gallery: 'bottom', slot: 'bottom', wellUp: 'bottom', lineUp: 'bottom', overlook: 'bottom', ashLook: 'top', paneStage: 'bottom', glassStage: 'bottom', seaStage: 'bottom', oathStage: 'bottom', mothStage: 'bottom', choirStage: 'bottom', ecStage: 'bottom', cloister: 'top', sanctum: 'bottom' };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** How the last words are lettered: the big way, the one for when there's something to see, and the colors from top to bottom. Most nights end like a film that's bad for you. */
interface Hand { big: Font; small: Font; upper: boolean; won: string[]; lost: string[]; edge: [won: string, lost: string] }
const SCREAM: Hand = { big: 'shriek', small: 'scream', upper: true, won: ['#fffbe0', '#fff0b0', '#ffd878', '#ffb852', '#fb8c40', '#e0603c', '#b83c44'], lost: ['#ffe0c0', '#ffb090', '#ff7a5c', '#f04838', '#cc2c34', '#a01c34', '#741434'], edge: ['#54182c', '#2c0618'] };
/** The Abbey's were written by somebody with a good pen and all evening. */
const HANDS: Record<string, Hand> = { chiaroscuro: { big: 'verse', small: 'vow', upper: false, won: ['#fffdf0', '#fff4c8', '#ffe49a', '#fccc70', '#eca84c', '#cc7c3c'], lost: ['#ffffff', '#eef0ff', '#d4d4f8', '#b4b0ea', '#9088d0', '#6c62b0'], edge: ['#4c1c38', '#1c1040'] } };

/** The last words of a night. */
export function finale(g: CanvasRenderingContext2D, text: string, good: boolean, age: number, room: string, game = ''): void {
  const hand = HANDS[game] ?? SCREAM;
  const aside = ASIDE[room];
  // On white, they're cut out of the dark instead.
  const bare = room === 'white';
  // The screen behind them already says "The End".
  const said = good ? text.replace(/^THE END\.\s*/i, '') : text;
  const words = hand.upper ? said.toUpperCase() : said;
  const k = once(`${words} ${good} ${aside} ${bare} ${hand.big}`, () => {
    let font: Font = aside ? hand.small : hand.big;
    let page = lay(words, font, 590);
    if (page.h > 200) page = lay(words, (font = hand.small), 600);
    const { lines, h } = page;
    const tall = h + 72;
    const slip = new Slip(WIDE, tall);
    // Dark behind them, thinning out in dots.
    if (!bare) for (let y = 0; y < tall; y++) for (let x = 0; x < WIDE; x++) {
      const v = Math.min(1, Math.min(y, tall - 1 - y) / 34) * (aside ? 0.86 : 0.7 * Math.min(1, Math.min(x, WIDE - x) / 150));
      if (v * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5) slip.px(x, y, '#0c0618');
    }
    const ramp = bare ? ['#1a0a1c', '#2a0c20', '#4a1024', '#741428', '#9c1c2c', '#741428', '#4a1024'] : good ? hand.won : hand.lost;
    const to = CAP[font];
    lines.forEach((s, i) => {
      const [x, y] = [Math.round(WIDE / 2 - measure(s, font) / 2), 36 + to + i * LINE[font]];
      if (!bare) for (const [a, b] of [[4, 5], [3, 4], [2, 3]]) slip.text(s, x + a, y + b, font, '#07030f');
      if (!bare) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 4) slip.text(s, x + a, y + b, font, hand.edge[good ? 0 : 1]);
      if (!bare) slip.text(s, x, y - 1, font, '#fff8e8');
      slip.text(s, x, y, font, (v) => { const f = Math.max(0, Math.min(ramp.length - 1.01, (v / to) * (ramp.length - 1))); return ramp[Math.floor(f)]; });
    });
    return { c: slip.shown(), x: 0, y: Math.round(!aside ? TALL / 2 - tall / 2 : aside === 'top' ? -20 : TALL - tall + 22) };
  });
  g.globalAlpha = Math.min(1, Math.ceil((age / 0.9) * 8) / 8);
  g.drawImage(k.c, k.x, k.y);
  g.globalAlpha = 1;
}
