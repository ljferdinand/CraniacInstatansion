/**
 * Paint and ink. Everything is drawn in room units, the same 320 by 136 the game thinks in, at whatever size the screen really is.
 * Shapes are lists of points, x and y in turn. Straight lines come out a little unsteady, the way a hand draws them.
 */
export type Ink = string | CanvasGradient | CanvasPattern;
export type Pts = readonly number[];

export interface Style {
  fill?: Ink | null;
  /** The outline. Null for none, as in painted backgrounds. */
  ink?: string | null;
  w?: number;
  /** How far the hand strays. */
  wob?: number;
  /** A second tone on the side away from the light, and a third along the lit edge. */
  shade?: string;
  lit?: string;
  /** How far those reach, and which way the light falls. */
  by?: readonly [number, number];
  /** A curve through the points, instead of straight lines between them. */
  soft?: boolean;
  open?: boolean;
}

export const INK = '#120d1d';
/** Only a color, or a gradient, means paint without an outline. */
const styled = (s: Style | Ink): Style => (typeof s === 'string' || s instanceof CanvasGradient || s instanceof CanvasPattern ? { fill: s, ink: null } : s);

// ---- Color ----

const parsed = new Map<string, [number, number, number]>();
export function rgb(hex: string): [number, number, number] {
  let c = parsed.get(hex);
  if (!c) {
    const n = parseInt(hex.slice(1, 7), 16);
    parsed.set(hex, (c = [n >> 16, (n >> 8) & 255, n & 255]));
  }
  return c;
}
const toHex = (c: readonly number[]) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a: string, b: string, t: number): string => {
  const [x, y] = [rgb(a), rgb(b)];
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};
/** The same color as light of another color would leave it. */
export const under = (a: string, light: string): string => {
  const l = rgb(light);
  return toHex(rgb(a).map((v, i) => (v * l[i]) / 255));
};
export const fade = (hex: string, alpha: number): string => {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
};
export const darker = (c: string, t = 0.35) => mix(c, '#160f2c', t);
export const lighter = (c: string, t = 0.3) => mix(c, '#fff2d0', t);

// ---- Chance, the same every time ----

export function chance(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A number from -1 to 1 that belongs to a place. */
export const jitter = (n: number, seed: number): number => {
  let h = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(seed | 0, 0xc2b2ae35);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  return ((h ^ (h >>> 15)) & 0xffff) / 0x7fff - 1;
};
/** The same, changing smoothly in between. */
export const drift = (t: number, seed: number): number => {
  const n = Math.floor(t);
  const f = t - n;
  const s = f * f * (3 - 2 * f);
  return jitter(n, seed) * (1 - s) + jitter(n + 1, seed) * s;
};

// ---- Drawing ----

/** Fonts, by what they're for. See fonts.ts. */
export const FONT = { say: 'Mali', verb: 'Boogaloo', neon: 'Oleo Script', sign: 'Bungee', scream: 'Creepster' };

export class Pen {
  readonly g: CanvasRenderingContext2D;
  /** Changes how every line wobbles. Moving drawings change it a few times a second, so that the ink seems alive. */
  seed: number;
  private count = 0;

  constructor(g: CanvasRenderingContext2D, seed = 1) {
    this.g = g;
    this.seed = seed;
  }

  /** The outline of some points. */
  path(pts: Pts, { soft = false, open = false, wob = soft ? 0.12 : 0.22 }: Style = {}): Path2D {
    const p = new Path2D();
    const id = this.seed * 131 + this.count++ * 17;
    const n = pts.length / 2;
    if (soft) {
      const at = (i: number): [number, number] => {
        const k = open ? Math.max(0, Math.min(n - 1, i)) : (i + n) % n;
        return [pts[k * 2] + jitter(k, id) * wob, pts[k * 2 + 1] + jitter(k + 99, id) * wob];
      };
      p.moveTo(...at(0));
      for (let i = 0; i < (open ? n - 1 : n); i++) {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
      }
    } else {
      for (let i = 0; i < (open ? n - 1 : n); i++) {
        const j = (i + 1) % n;
        const [x1, y1, x2, y2] = [pts[i * 2], pts[i * 2 + 1], pts[j * 2], pts[j * 2 + 1]];
        const length = Math.hypot(x2 - x1, y2 - y1);
        const cuts = wob ? Math.max(1, Math.min(60, Math.round(length / 9))) : 1;
        if (!i) p.moveTo(x1, y1);
        for (let k = 1; k <= cuts; k++) {
          const off = k === cuts ? 0 : jitter(i * 50 + k, id) * wob;
          p.lineTo(x1 + ((x2 - x1) * k) / cuts - ((y2 - y1) / (length || 1)) * off, y1 + ((y2 - y1) * k) / cuts + ((x2 - x1) / (length || 1)) * off);
        }
      }
    }
    if (!open) p.closePath();
    return p;
  }

  /** A filled, shaded and inked shape. */
  draw(path: Path2D, { fill, ink = INK, w = 0.7, shade, lit, by = [1.4, 1.2] }: Style): this {
    const { g } = this;
    if (fill) {
      g.fillStyle = fill;
      g.fill(path);
    }
    if (shade || lit) {
      g.save();
      g.clip(path);
      const crescent = (color: string, [dx, dy]: readonly [number, number]) => {
        const p = new Path2D();
        p.rect(-2000, -2000, 5000, 5000);
        p.addPath(path, new DOMMatrix([1, 0, 0, 1, -dx, -dy]));
        g.fillStyle = color;
        g.fill(p, 'evenodd');
      };
      if (shade) crescent(shade, by);
      if (lit) crescent(lit, [-by[0] * 0.45, -by[1] * 0.45]);
      g.restore();
    }
    if (ink && w) {
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.lineJoin = g.lineCap = 'round';
      g.stroke(path);
      // The nib leans on the side away from the light.
      g.translate(w * 0.3, w * 0.35);
      g.lineWidth = w * 0.7;
      g.stroke(path);
      g.translate(-w * 0.3, -w * 0.35);
    }
    return this;
  }

  shape(pts: Pts, style: Style): this {
    return this.draw(this.path(pts, style), style);
  }

  blob(pts: Pts, style: Style): this {
    return this.shape(pts, { soft: true, ...style });
  }

  box(x: number, y: number, w: number, h: number, style: Style | Ink): this {
    return this.shape([x, y, x + w, y, x + w, y + h, x, y + h], styled(style));
  }

  /** Two corners of the top edge, then two of the bottom. */
  slab(x: number, y: number, w: number, h: number, lean: number, style: Style): this {
    return this.shape([x + lean, y, x + w + lean, y, x + w, y + h, x, y + h], style);
  }

  oval(x: number, y: number, rx: number, ry: number, style: Style | Ink, turn = 0): this {
    const pts: number[] = [];
    const n = Math.max(8, Math.min(26, Math.round((rx + ry) * 1.4)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const [u, v] = [Math.cos(a) * rx, Math.sin(a) * ry];
      pts.push(x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn));
    }
    return this.shape(pts, { soft: true, wob: Math.min(0.12, rx * 0.05), ...styled(style) });
  }

  /** A pen line. With `taper`, it starts and ends thin, as a brush does. */
  line(pts: Pts, color: Ink = INK, w = 0.7, { soft = true, wob = 0.15, taper = false }: { soft?: boolean; wob?: number; taper?: boolean } = {}): this {
    const { g } = this;
    if (taper) return this.stroke(pts, color, w);
    g.strokeStyle = color;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(this.path(pts, { soft, open: true, wob }));
    return this;
  }

  /** One pull of a brush: a filled sliver, widest in the middle. */
  stroke(pts: Pts, color: Ink, w: number): this {
    const n = pts.length / 2;
    const [left, right]: number[][] = [[], []];
    for (let i = 0; i < n; i++) {
      const [a, b] = [Math.max(0, i - 1), Math.min(n - 1, i + 1)];
      const [dx, dy] = [pts[b * 2] - pts[a * 2], pts[b * 2 + 1] - pts[a * 2 + 1]];
      const l = Math.hypot(dx, dy) || 1;
      const half = (w / 2) * (0.12 + 0.88 * Math.sin((Math.PI * (i + 0.35)) / (n - 0.3)));
      left.push(pts[i * 2] - (dy / l) * half, pts[i * 2 + 1] + (dx / l) * half);
      right.unshift(pts[i * 2] + (dy / l) * half, pts[i * 2 + 1] - (dx / l) * half);
    }
    this.g.fillStyle = color;
    this.g.fill(this.path([...left, ...right], { soft: true, wob: 0.05 }));
    return this;
  }

  /** Down the page, or between any two points. */
  ramp(x1: number, y1: number, x2: number, y2: number, ...stops: (string | [number, string])[]): CanvasGradient {
    const r = this.g.createLinearGradient(x1, y1, x2, y2);
    stops.forEach((s, i) => r.addColorStop(typeof s === 'string' ? i / (stops.length - 1) : s[0], typeof s === 'string' ? s : s[1]));
    return r;
  }

  /** Light with no edge. */
  glow(x: number, y: number, r: number, color: string, strength = 0.6, squash = 1): this {
    const { g } = this;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.translate(x, y);
    g.scale(1, squash);
    const light = g.createRadialGradient(0, 0, 0, 0, 0, r);
    light.addColorStop(0, fade(color, strength));
    light.addColorStop(0.35, fade(color, strength * 0.42));
    light.addColorStop(1, fade(color, 0));
    g.fillStyle = light;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
    return this;
  }

  /** Dark with no edge, under things that stand on the ground. */
  shadow(x: number, y: number, rx: number, ry: number, strength = 0.5): this {
    const { g } = this;
    g.save();
    g.translate(x, y);
    g.scale(1, ry / rx);
    const dark = g.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
    dark.addColorStop(0, `rgba(8,5,20,${strength})`);
    dark.addColorStop(0.65, `rgba(8,5,20,${strength * 0.7})`);
    dark.addColorStop(1, 'rgba(8,5,20,0)');
    g.fillStyle = dark;
    g.fillRect(-rx, -rx, rx * 2, rx * 2);
    g.restore();
    return this;
  }

  /** Dabs of a dry brush over an area: leaves, gravel, stains. */
  dabs(x: number, y: number, w: number, h: number, count: number, color: string | string[], [long, wide]: readonly [number, number] = [2, 0.7], alpha = 0.5, lean = 0): this {
    const roll = chance(this.seed * 7919 + this.count++);
    const { g } = this;
    g.save();
    for (let i = 0; i < count; i++) {
      const [cx, cy, size] = [x + roll() * w, y + roll() * h, 0.5 + roll() * 0.9];
      g.globalAlpha = alpha * (0.4 + roll() * 0.6);
      g.fillStyle = typeof color === 'string' ? color : color[Math.floor(roll() * color.length)];
      g.beginPath();
      g.ellipse(cx, cy, (long * size) / 2, (wide * size) / 2, lean + (roll() - 0.5) * 0.5, 0, 7);
      g.fill();
    }
    g.restore();
    return this;
  }

  /** Watercolor that dried unevenly. */
  wash(x: number, y: number, w: number, h: number, color: string, alpha = 0.1, count = 12): this {
    const roll = chance(this.seed * 104729 + this.count++);
    const { g } = this;
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    for (let i = 0; i < count; i++) {
      const [cx, cy, r] = [x + roll() * w, y + roll() * h, (0.15 + roll() * 0.35) * Math.min(Math.max(w, h), 90)];
      const spot = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      spot.addColorStop(0, fade(color, alpha));
      spot.addColorStop(0.8, fade(color, alpha * 0.8));
      spot.addColorStop(1, fade(color, 0));
      g.fillStyle = spot;
      g.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    g.restore();
    return this;
  }

  /** Draws only inside a shape. */
  within(pts: Pts, paint: () => void, style: Style = {}): this {
    this.g.save();
    this.g.clip(this.path(pts, style));
    paint();
    this.g.restore();
    return this;
  }

  /** Lettering, by its middle. */
  text(s: string, x: number, y: number, size: number, color: Ink, { font = FONT.sign, ink, w = 0.8, turn = 0, align = 'center', squeeze }: { font?: string; ink?: string; w?: number; turn?: number; align?: CanvasTextAlign; squeeze?: number } = {}): this {
    const { g } = this;
    g.save();
    g.translate(x, y);
    if (turn) g.rotate(turn);
    // Browsers round tiny type, so it is set large and shrunk.
    g.scale(size / 100, size / 100);
    g.font = `${font === FONT.say || font === FONT.neon ? 700 : 400} 100px "${font}"`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    const wide = g.measureText(s).width;
    if (squeeze && (wide * size) / 100 > squeeze) g.scale((squeeze * 100) / size / wide, 1);
    if (ink) {
      g.strokeStyle = ink;
      g.lineJoin = 'round';
      g.lineWidth = (w * 200) / size;
      g.strokeText(s, 0, 0);
    }
    g.fillStyle = color;
    g.fillText(s, 0, 0);
    g.restore();
    return this;
  }

  /** A sign made of bent glass and gas. */
  neon(s: string, x: number, y: number, size: number, color: string, { on = 1, font = FONT.neon }: { on?: number; font?: string } = {}): this {
    const { g } = this;
    this.text(s, x + 0.4, y + 0.5, size, '#0a0714', { font });
    if (on < 0.1) return this.text(s, x, y, size, mix(color, '#2b2238', 0.75), { font });
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.shadowColor = color;
    g.shadowBlur = size * 3 * on;
    this.text(s, x, y, size, fade(color, 0.6 * on), { font });
    g.shadowBlur = size * 1.2 * on;
    this.text(s, x, y, size, fade(color, 0.7 * on), { font });
    g.restore();
    return this.text(s, x, y, size, mix(color, '#fff4e0', 0.62), { font });
  }

  /** Every painting ends with this: the tooth of the paper. */
  paper(w: number, h: number, alpha = 0.05): this {
    const { g } = this;
    const roll = chance(this.seed + 5);
    g.save();
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < (w * h) / 9; i++) {
      g.fillStyle = roll() > 0.5 ? `rgba(255,240,210,${alpha * roll()})` : `rgba(10,5,30,${alpha * 1.6 * roll()})`;
      const long = 0.4 + roll() * 2.4;
      g.fillRect(roll() * w, roll() * h, long, 0.25 + roll() * 0.3);
    }
    g.restore();
    return this;
  }
}
