/** What moves in a place without anybody touching it: lights, flies, flames. Drawn over the painting for every frame, and never off the grid. */
import { Paint, S } from './paint.ts';
import { chance } from '../roto/ramps.ts';

export type Sheet = HTMLCanvasElement;
export function sheet(w: number, h: number): Sheet {
  const c = document.createElement('canvas');
  [c.width, c.height] = [Math.max(1, Math.round(w)), Math.max(1, Math.round(h))];
  return c;
}
/** A painting, as something that can be drawn. */
export function shown(p: Paint): Sheet {
  const c = sheet(p.w, p.h);
  const g = c.getContext('2d')!;
  const data = g.createImageData(p.w, p.h);
  p.finish(data.data);
  g.putImageData(data, 0, 0);
  return c;
}

const glows = new Map<string, Sheet>();
/** A pool of light in rings, with edges that crumble. Radii in pixels. */
function glow(rx: number, ry: number, color: string): Sheet {
  const key = `${rx} ${ry} ${color}`;
  let c = glows.get(key);
  if (c) return c;
  c = sheet(rx * 2, ry * 2);
  const g = c.getContext('2d')!;
  const d = g.createImageData(rx * 2, ry * 2);
  const n = parseInt(color.slice(1, 7), 16);
  for (let y = 0; y < ry * 2; y++) for (let x = 0; x < rx * 2; x++) {
    const far = Math.hypot((x + 0.5 - rx) / rx, (y + 0.5 - ry) / ry);
    if (far >= 1) continue;
    const a = Math.round(((1 - far) ** 1.8 + (((x + y) & 1) - 0.5) * 0.05 + (chance(x >> 1, y >> 1, 4) - 0.5) * 0.03) * 10) / 10;
    if (a > 0) d.data.set([n >> 16, (n >> 8) & 255, n & 255, a * 255], (y * rx * 2 + x) * 4);
  }
  g.putImageData(d, 0, 0);
  if (glows.size > 90) glows.delete(glows.keys().next().value!);
  glows.set(key, c);
  return c;
}

export class Live {
  /** Pictures that only have to be painted once. */
  private static readonly kept = new Map<string, Sheet>();
  readonly g: CanvasRenderingContext2D;
  /** Where the room's left edge is, in pixels. */
  readonly ox: number;
  constructor(g: CanvasRenderingContext2D, ox: number) { this.g = g; this.ox = ox; }

  box(x: number, y: number, w: number, h: number, color: string, a = 1): this {
    this.g.globalAlpha = a;
    this.g.fillStyle = color;
    this.g.fillRect(Math.round(x * S) + this.ox, Math.round(y * S), Math.max(1, Math.round(w * S)), Math.max(1, Math.round(h * S)));
    this.g.globalAlpha = 1;
    return this;
  }
  dot(x: number, y: number, color: string, a = 1, size = 1): this { return this.box(x, y, size / S, size / S, color, a); }
  line(x1: number, y1: number, x2: number, y2: number, color: string, a = 1, size = 1): this {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * S));
    for (let i = 0; i <= n; i++) this.dot(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, color, a, size);
    return this;
  }
  glow(x: number, y: number, r: number, color: string, a = 0.5, flat = 1): this {
    if (a <= 0.01) return this;
    const [rx, ry] = [Math.round(r * S), Math.max(1, Math.round(r * S * flat))];
    const at = Math.round(x * S) + this.ox;
    if (at + rx < 0 || at - rx > this.g.canvas.width) return this;
    this.g.globalCompositeOperation = 'lighter';
    this.g.globalAlpha = Math.min(1, Math.round(a * 20) / 20);
    this.g.drawImage(glow(rx, ry, color), at - rx, Math.round(y * S) - ry);
    this.g.globalAlpha = 1;
    this.g.globalCompositeOperation = 'source-over';
    return this;
  }
  /** A sheet of light between four corners. */
  beam(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number, color: string, a: number): this {
    const { g, ox } = this;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a;
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of [[x1, y1], [x2, y2], [x3, y3], [x4, y4]]) g.lineTo(x * S + ox, y * S);
    g.fill();
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return this;
  }
  /** Something painted, kept by name and put down where it was painted, or somewhere else. */
  put(name: string, x: number, y: number, w: number, h: number, paint: (p: Paint) => void, { a = 1, dx = 0, dy = 0 } = {}): this {
    let c = Live.kept.get(name);
    if (!c) {
      const p = new Paint(w, h, x, y);
      paint(p);
      Live.kept.set(name, (c = shown(p)));
    }
    this.g.globalAlpha = a;
    this.g.drawImage(c, Math.round((x + dx) * S) + this.ox, Math.round((y + dy) * S));
    this.g.globalAlpha = 1;
    return this;
  }
}

/** Goes up and down without a pattern, from 0 to 1. */
export function drift(x: number, seed = 0): number {
  const i = Math.floor(x);
  const t = x - i;
  const a = chance(i, 0, seed);
  return a + (chance(i + 1, 0, seed) - a) * t * t * (3 - 2 * t);
}
