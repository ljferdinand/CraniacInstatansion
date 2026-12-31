/** What people say, in balloons that point at their mouths, and what nobody says, in boxes. */
import { FONT, INK, type Pen, darker, jitter, mix } from './brush.ts';

const SIZE = 6.3;
const LINE = 7.2;
export const WIDE = 320;

interface Page {
  lines: string[];
  w: number;
  h: number;
}
const pages = new Map<string, Page>();
/** Breaks a page into lines of about the same length, no wider than `most`. */
export function lay(g: CanvasRenderingContext2D, text: string, size = SIZE, most = 128, font = FONT.say): Page {
  const key = `${font}/${size}/${most}/${text}`;
  const known = pages.get(key);
  if (known) return known;
  g.save();
  g.font = `${font === FONT.say ? 700 : 400} 100px "${font}"`;
  const wide = (s: string) => (g.measureText(s).width * size) / 100;
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const wrap = (limit: number) => {
    const lines = [''];
    for (const word of words) {
      const last = lines[lines.length - 1];
      if (last && wide(`${last} ${word}`) > limit) lines.push(word);
      else lines[lines.length - 1] = last ? `${last} ${word}` : word;
    }
    return lines;
  };
  let lines = wrap(most);
  // As narrow as it gets without another line, so that no word is left alone on the last one.
  for (let limit = most - 4; limit > 30; limit -= 4) {
    const tighter = wrap(limit);
    if (tighter.length > lines.length || tighter.some((l) => wide(l) > limit)) break;
    lines = tighter;
  }
  const page = { lines, w: Math.max(...lines.map(wide)), h: lines.length * size * (LINE / SIZE) };
  g.restore();
  if (pages.size > 200) pages.clear();
  pages.set(key, page);
  return page;
}

const loud = (text: string) => /!\s*$/.test(text) && /\b[A-Z]{3,}\b/.test(text);

export interface Speaker {
  /** Where the words come from, in the picture. Off to one side for somebody who can't be seen. */
  x: number;
  y: number;
  /** The highest thing that shouldn't be covered: the top of a head. */
  top: number;
  color: string;
  here: boolean;
}

/** A balloon with a tail. `age` is in seconds: it pops up. */
export function balloon(p: Pen, text: string, who: Speaker, age: number): void {
  const { g } = p;
  const { lines, w, h } = lay(g, text);
  const [padX, padY] = [6.5, 4.6];
  const [rx, ry] = [w / 2 + padX, h / 2 + padY];
  const x = Math.max(rx + 4, Math.min(WIDE - rx - 4, who.x + (who.x < WIDE / 2 ? rx * 0.35 : -rx * 0.35)));
  let y = who.top - 7 - ry;
  let cx = x;
  if (y < ry + 3) {
    y = ry + 3;
    // No room above: next to the head, on the side with more of it.
    if (y + ry > who.top - 2) cx = who.x < WIDE / 2 ? Math.min(WIDE - rx - 4, Math.max(cx, who.x + 13 + rx)) : Math.max(rx + 4, Math.min(cx, who.x - 13 - rx));
  }
  const pop = Math.min(1, age / 0.13);
  const grow = pop < 1 ? 0.6 + 0.48 * Math.sin(pop * Math.PI * 0.58) : 1;
  g.save();
  g.translate(cx, y);
  g.scale(grow, grow);
  g.translate(-cx, -y);
  g.globalAlpha = Math.min(1, pop * 1.6);
  const paper = mix('#fffdf4', who.color, 0.1);
  const ink = darker(who.color, 0.72);

  const shout = loud(text);
  const seed = Math.floor(age * 6) % 3;
  const pts: number[] = [];
  if (shout) {
    const n = 34;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const out = i % 2 ? 1.02 : 1.2 + jitter(i, 3) * 0.07;
      pts.push(cx + squircle(Math.cos(a)) * rx * out, y + squircle(Math.sin(a)) * ry * out);
    }
  } else {
    const n = 40;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push(cx + squircle(Math.cos(a)) * rx + jitter(i, seed + 4) * 0.22, y + squircle(Math.sin(a)) * ry + jitter(i, seed + 9) * 0.22);
    }
  }
  // The tail starts at the edge and ends a little short of the mouth.
  const [mx, my] = who.here ? [who.x, who.y] : [who.x < WIDE / 2 ? -6 : WIDE + 6, Math.max(30, who.y)];
  const [dx, dy] = [mx - cx, my - y];
  const far = Math.hypot(dx, dy) || 1;
  const reach = Math.max(0, far - 6);
  const [ex, ey] = [cx + (dx / far) * reach, y + (dy / far) * reach];
  const base = [Math.max(cx - rx * 0.62, Math.min(cx + rx * 0.62, cx + (dx / far) * rx * 0.7)), y + Math.max(-1, Math.min(1, (dy / far) * 1.6)) * ry * 0.62];
  const [nx, ny] = [-dy / far, dx / far];
  const root = Math.min(4.2, 2.2 + reach * 0.03);
  const tail = [base[0] + nx * root, base[1] + ny * root, (base[0] + ex) / 2 + nx * root * 0.3 + ny * 1.6, (base[1] + ey) / 2 + ny * root * 0.3, ex, ey, (base[0] + ex) / 2 - nx * root * 0.5 + ny * 1.6, (base[1] + ey) / 2 - ny * root * 0.5, base[0] - nx * root, base[1] - ny * root];
  const body = p.path(pts, { soft: !shout, wob: 0 });
  const point = p.path(tail, { soft: false, wob: 0.05 });
  const both = new Path2D(body);
  both.addPath(point);
  // Its shadow, its ink, and then its paper, so that tail and balloon become one.
  g.save();
  g.translate(1.1, 1.5);
  g.fillStyle = 'rgba(10,6,24,0.4)';
  g.fill(body);
  g.restore();
  g.lineJoin = 'round';
  g.strokeStyle = ink;
  g.lineWidth = shout ? 2.3 : 1.7;
  g.stroke(body);
  g.stroke(point);
  g.fillStyle = paper;
  g.fill(body);
  g.fill(point);
  words(p, lines, cx, y, SIZE, LINE, '#1c1526');
  g.restore();
}

/** Makes an oval squarer, so that words fit. */
const squircle = (v: number) => Math.sign(v) * Math.abs(v) ** 0.62;

function words(p: Pen, lines: string[], x: number, y: number, size: number, line: number, color: string): void {
  lines.forEach((l, i) => p.text(l, x, y + (i - (lines.length - 1) / 2) * line + size * 0.04, size, color, { font: FONT.say }));
}

/** The story, talking to itself. `alarm` is for news nobody wants. */
export function caption(p: Pen, text: string, age: number, { alarm = false, heard = false, low = false } = {}): void {
  const { g } = p;
  const { lines, w, h } = lay(g, text, SIZE, 210);
  const [bw, bh] = [w + 14, h + 8];
  // Under a title, not over it.
  const x = heard || low ? WIDE / 2 - bw / 2 : 7;
  const y = low ? 136 - bh - 5 : 6;
  g.save();
  g.globalAlpha = Math.min(1, age / 0.12);
  g.translate(0, (1 - Math.min(1, age / 0.12)) * -3);
  if (heard) {
    // Words that come from nowhere in particular.
    const n = 46;
    const pts: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = i % 2 ? 1.06 : 0.98;
      pts.push(x + bw / 2 + squircle(Math.cos(a)) * (bw / 2 + 1) * r, y + bh / 2 + 1 + squircle(Math.sin(a)) * (bh / 2 + 1) * r + Math.sin(age * 9 + i) * 0.25);
    }
    p.shape(pts, { fill: 'rgba(24,17,44,0.93)', ink: '#8fe6df', w: 0.9, wob: 0 });
    words(p, lines, x + bw / 2, y + bh / 2 + 1, SIZE, LINE, '#d6fff6');
  } else {
    p.box(x + 1.2, y + 1.6, bw, bh, 'rgba(10,6,24,0.4)');
    p.box(x, y, bw, bh, { fill: alarm ? '#8c1f2f' : '#ffe7a6', ink: INK, w: 1 });
    p.box(x + 1.4, y + 1.4, bw - 2.8, bh - 2.8, { fill: null, ink: alarm ? '#d9606a' : '#d8a552', w: 0.35 });
    lines.forEach((l, i) => p.text(l, x + 7, y + 4 + LINE * (i + 0.5), SIZE, alarm ? '#fff1e0' : '#2a1a24', { font: FONT.say, align: 'left' }));
  }
  g.restore();
}

/** Where the last words go, in rooms with something at the end that nobody should miss. Everywhere else they're in the middle. */
const ASIDE: Record<string, 'top' | 'bottom'> = { lot: 'bottom', ride: 'bottom', behind: 'bottom', bedroom: 'bottom', highway: 'top' };

/** The last words of a night. */
export function finale(p: Pen, text: string, good: boolean, age: number, room: string): void {
  const { g } = p;
  const aside = ASIDE[room];
  const size = aside ? 15 : 24;
  // The screen behind them already says it.
  const { lines, h } = lay(g, (good ? text.replace(/^THE END\.\s*/i, '') : text).toUpperCase(), size, 296, FONT.scream);
  g.save();
  g.globalAlpha = Math.min(1, age / 0.9);
  const y = !aside ? 68 : aside === 'top' ? 7 + h / 2 : 131 - h / 2;
  if (aside) p.box(0, y - h / 2 - 18, 320, h + 36, p.ramp(0, y - h / 2 - 18, 0, y + h / 2 + 18, 'rgba(8,4,18,0)', [0.3, 'rgba(8,4,18,0.78)'], [0.7, 'rgba(8,4,18,0.78)'], 'rgba(8,4,18,0)'));
  else p.glow(160, y, 150, good ? '#ff7a4a' : '#a01020', 0.35, 0.4);
  lines.forEach((l, i) => {
    const ly = y - h / 2 + (i + 0.5) * size * (LINE / SIZE);
    const w = size / 24;
    p.text(l, 160 + 1.5 * w, ly + 1.8 * w, size, '#12081a', { font: FONT.scream, ink: '#12081a', w: 1.8 * w });
    p.text(l, 160, ly, size, p.ramp(0, -40, 0, 40, ...(good ? ['#fff3c4', '#ffc05a', '#f0703a'] : ['#ffd0b0', '#e8402f', '#a01a2c'])), { font: FONT.scream, ink: INK, w: 1.1 * w });
  });
  g.restore();
}
