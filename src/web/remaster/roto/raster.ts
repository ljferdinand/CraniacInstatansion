/**
 * Turns somebody solid into a drawing. Bodies are made of tubes with any outline, turned the way they're facing, and every pixel remembers
 * what it is a piece of, which way it faces and how close it is. figure.ts then decides its color, as an artist would: from a short ramp.
 */
export type V3 = [number, number, number];

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mixed = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Whatever of `a` is square to `n`. */
export const square = (a: V3, n: V3): V3 => unit(add(a, n, -dot(a, n)));

/** One outline of a tube. `side` is toward the person's own left, `out` toward the front; both as long as the tube is wide. */
export interface Ring {
  at: V3;
  side: V3;
  out: V3;
  /** How far along, for patterns. */
  v: number;
  /** 2 is an ellipse. More is boxier. */
  box?: number;
}

/** What a spot on the cloth is. Patterns fill this in: `mat` is the color, and `tone` how many steps lighter or darker. */
export interface Dab {
  mat: number;
  tone: number;
  /** A hole: whatever is behind shows. */
  gone: boolean;
  /** We're looking at the inside. */
  inside: boolean;
}
/** `a` goes around, in turns, from 0 in front to a half behind, toward their left. `s` is its sine, from -1 on their right to 1, and `c` its cosine. */
export type Cloth = (dab: Dab, a: number, v: number, s: number, c: number) => void;

const AROUND = 16;
const COS = Array.from({ length: AROUND + 1 }, (_, i) => Math.cos((i / AROUND - 0.5) * 2 * Math.PI));
const SIN = Array.from({ length: AROUND + 1 }, (_, i) => Math.sin((i / AROUND - 0.5) * 2 * Math.PI));
const bent = (v: number, box: number) => (box === 2 ? v : Math.sign(v) * Math.abs(v) ** (2 / box));

export class Raster {
  readonly w: number;
  readonly h: number;
  /** Where the spot between the feet goes. */
  readonly x0: number;
  readonly y0: number;
  readonly depth: Float32Array;
  readonly mat: Uint8Array;
  readonly part: Uint8Array;
  readonly tone: Float32Array;
  readonly nx: Float32Array;
  readonly ny: Float32Array;
  readonly nz: Float32Array;
  private m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  private readonly dab: Dab = { mat: 0, tone: 0, gone: false, inside: false };

  constructor(w: number, h: number, x0: number, y0: number) {
    [this.w, this.h, this.x0, this.y0] = [w, h, x0, y0];
    const n = w * h;
    this.depth = new Float32Array(n);
    this.mat = new Uint8Array(n);
    this.part = new Uint8Array(n);
    this.tone = new Float32Array(n);
    this.nx = new Float32Array(n);
    this.ny = new Float32Array(n);
    this.nz = new Float32Array(n);
  }

  /** A clean sheet, for somebody turned by `yaw` (0 faces us, a quarter turn to the right is positive) and seen from a little above. */
  start(yaw: number, above: number): void {
    this.depth.fill(-1e9);
    this.mat.fill(0);
    this.part.fill(0);
    const [c, s, p, q] = [Math.cos(yaw), Math.sin(yaw), Math.cos(above), Math.sin(above)];
    // Around the upright axis, and then tipped toward us. The second row points down the screen.
    this.m = [c, 0, s, -s * q, -p, c * q, -s * p, q, c * p];
  }

  /** From the person's own space to the picture: x, y down, and how close. */
  see([x, y, z]: V3): V3 {
    const { m } = this;
    return [this.x0 + m[0] * x + m[1] * y + m[2] * z, this.y0 + m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }

  /** A tube through some rings. */
  tube(rings: Ring[], cloth: Cloth, part: number): void {
    const P: V3[][] = rings.map((r) => {
      const box = r.box ?? 2;
      const row: V3[] = [];
      for (let i = 0; i <= AROUND; i++) {
        const [s, c] = [bent(SIN[i], box), bent(COS[i], box)];
        row.push(this.see([r.at[0] + r.side[0] * s + r.out[0] * c, r.at[1] + r.side[1] * s + r.out[1] * c, r.at[2] + r.side[2] * s + r.out[2] * c]));
      }
      return row;
    });
    const last = rings.length - 1;
    const N: V3[][] = P.map((row, j) => {
      const [up, down] = [P[Math.max(0, j - 1)], P[Math.min(last, j + 1)]];
      return row.map((_, i) => {
        const [a, b] = [row[i === 0 ? AROUND - 1 : i - 1], row[i === AROUND ? 1 : i + 1]];
        const n = cross(sub(b, a), sub(down[i], up[i]));
        const l = Math.hypot(...n);
        return l > 1e-6 ? mul(n, 1 / l) : [0, 0, 0] as V3;
      });
    });
    // Whichever way the rings were listed, the outside is out.
    let way = 0;
    for (let j = 0; j <= last; j++) {
      const mid = P[j].reduce((sum, p) => add(sum, p, 1 / (AROUND + 1)), [0, 0, 0] as V3);
      for (let i = 0; i < AROUND; i++) way += dot(N[j][i], sub(P[j][i], mid));
    }
    const flip = way < 0 ? -1 : 1;
    for (let j = 0; j < last; j++) for (let i = 0; i < AROUND; i++) {
      const [a1, a2] = [i / AROUND - 0.5, (i + 1) / AROUND - 0.5];
      const [v1, v2] = [rings[j].v, rings[j + 1].v];
      this.tri(P[j][i], P[j][i + 1], P[j + 1][i], N[j][i], N[j][i + 1], N[j + 1][i], a1, v1, a2, v1, a1, v2, flip, cloth, part);
      this.tri(P[j + 1][i + 1], P[j + 1][i], P[j][i + 1], N[j + 1][i + 1], N[j + 1][i], N[j][i + 1], a2, v2, a1, v2, a2, v1, flip, cloth, part);
    }
  }

  /** A piece of cloth, as rows of places from its owner's right to their left, top row first. In patterns `a` goes from -1 to 1 along a row. */
  sheet(rows: V3[][], cloth: Cloth, part: number): void {
    const P = rows.map((row) => row.map((p) => this.see(p)));
    const [down, wide] = [P.length - 1, P[0].length - 1];
    const N = P.map((row, j) => row.map((_, i): V3 => {
      const n = cross(sub(row[Math.min(wide, i + 1)], row[Math.max(0, i - 1)]), sub(P[Math.min(down, j + 1)][i], P[Math.max(0, j - 1)][i]));
      const l = Math.hypot(...n);
      return l > 1e-6 ? mul(n, 1 / l) : [0, 0, 1];
    }));
    for (let j = 0; j < down; j++) for (let i = 0; i < wide; i++) {
      const [a1, a2, v1, v2] = [(i / wide) * 2 - 1, ((i + 1) / wide) * 2 - 1, j / down, (j + 1) / down];
      this.tri(P[j][i], P[j][i + 1], P[j + 1][i], N[j][i], N[j][i + 1], N[j + 1][i], a1, v1, a2, v1, a1, v2, -1, cloth, part);
      this.tri(P[j + 1][i + 1], P[j + 1][i], P[j][i + 1], N[j + 1][i + 1], N[j + 1][i], N[j][i + 1], a2, v2, a1, v2, a2, v1, -1, cloth, part);
    }
  }

  /** Something round, or an egg, standing along `up`. */
  ball(at: V3, side: V3, up: V3, out: V3, cloth: Cloth, part: number, box = 2): void {
    const rings: Ring[] = [];
    for (let j = 0; j <= 8; j++) {
      const t = (j / 8) * Math.PI;
      const r = Math.max(0.02, Math.sin(t));
      rings.push({ at: add(at, up, Math.cos(t)), side: mul(side, r), out: mul(out, r), v: j / 8, box });
    }
    this.tube(rings, cloth, part);
  }

  private tri(A: V3, B: V3, C: V3, na: V3, nb: V3, nc: V3, ua: number, va: number, ub: number, vb: number, uc: number, vc: number, flip: number, cloth: Cloth, part: number): void {
    const { w, h, depth, mat, tone, nx, ny, nz, dab } = this;
    const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    if (Math.abs(area) < 1e-5) return;
    const x1 = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]) - 0.5));
    const x2 = Math.min(w - 1, Math.floor(Math.max(A[0], B[0], C[0]) - 0.5));
    const y1 = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]) - 0.5));
    const y2 = Math.min(h - 1, Math.floor(Math.max(A[1], B[1], C[1]) - 0.5));
    const k = 1 / area;
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) {
      const [px, py] = [x + 0.5, y + 0.5];
      const b = ((px - A[0]) * (C[1] - A[1]) - (py - A[1]) * (C[0] - A[0])) * k;
      const c = ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0])) * k;
      const a = 1 - b - c;
      if (a < -1e-4 || b < -1e-4 || c < -1e-4) continue;
      const z = A[2] * a + B[2] * b + C[2] * c;
      const i = y * w + x;
      if (z <= depth[i]) continue;
      const u = ua * a + ub * b + uc * c;
      dab.tone = 0;
      dab.gone = false;
      let [n0, n1, n2] = [(na[0] * a + nb[0] * b + nc[0] * c) * flip, (na[1] * a + nb[1] * b + nc[1] * c) * flip, (na[2] * a + nb[2] * b + nc[2] * c) * flip];
      dab.inside = n2 < -0.02;
      const turn = u * 2 * Math.PI;
      cloth(dab, u, va * a + vb * b + vc * c, Math.sin(turn), Math.cos(turn));
      if (dab.gone) continue;
      // The inside of something open.
      if (dab.inside) { n0 = -n0; n1 = -n1; n2 = -n2; dab.tone -= 2.5; }
      const l = Math.hypot(n0, n1, n2) || 1;
      depth[i] = z;
      mat[i] = dab.mat;
      this.part[i] = part;
      tone[i] = dab.tone;
      nx[i] = n0 / l;
      ny[i] = n1 / l;
      nz[i] = n2 / l;
    }
  }
}
