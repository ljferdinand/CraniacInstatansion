/**
 * Turns anybody's flat pictures into a rounded puppet: the front and side views say how wide and deep they are on every row, and all three
 * are painted back on. So every cast, outfit and haircut works here without being modeled, and so does anybody added later.
 */
import * as THREE from 'three';
import { PALETTE, colorOf } from '../../format/screen.ts';
import type { Actor, Image } from '../../format/types.ts';
import { eye, painted } from './kit.ts';

/** Meters per dot. A kid is 52 tall. */
export const DOT = 1 / 35;
/** The widest a picture gets here, and how deep. */
const [W, D] = [28, 26];
/** Cells of nothing around the edge, so that the skin closes. */
const PAD = 2;
const CHIN = 16;

const crop = (img: Image): Image => {
  const off = (W - img[0].length) / 2;
  return img.map((row) => (off >= 0 ? '.'.repeat(off) + row + '.'.repeat(off) : row.slice(-off, -off + W)));
};

/** Corners smoothed the way old emulators did it, which keeps faces crisp. */
function twice(g: string[]): string[] {
  const at = (x: number, y: number) => g[Math.max(0, Math.min(g.length - 1, y))][Math.max(0, Math.min(g[0].length - 1, x))];
  return g.flatMap((row, y) => {
    let [a, b] = ['', ''];
    for (let x = 0; x < row.length; x++) {
      const [p, u, r, l, d] = [at(x, y), at(x, y - 1), at(x + 1, y), at(x - 1, y), at(x, y + 1)];
      a += (l === u && l !== d && u !== r ? u : p) + (u === r && u !== l && r !== d ? r : p);
      b += (d === l && d !== r && l !== u ? l : p) + (r === d && r !== u && d !== l ? d : p);
    }
    return [a, b];
  });
}
/** Lets the color run past the outline, so that no edge shows through. */
function bleed(g: string[]): string[] {
  let now = g.map((r) => [...r]);
  for (let i = 0; i < 6; i++) {
    const was = now;
    now = was.map((row, y) => row.map((c, x) => (c !== '.' ? c : [was[y][x - 1], was[y][x + 1], was[y - 1]?.[x], was[y + 1]?.[x]].find((n) => n && n !== '.') ?? '.')));
  }
  return now.map((r) => r.join(''));
}
function skin(front: Image, side: Image, back: Image): THREE.CanvasTexture {
  const k = 4;
  const h = front.length;
  return painted(W * k * 3, h * k, (c) => {
    [front, side, back].forEach((img, i) => {
      const big = twice(twice(bleed(img)));
      const data = c.createImageData(W * k, h * k);
      big.forEach((row, y) => [...row].forEach((code, x) => data.data.set([...(code === '.' ? [60, 50, 45] as const : PALETTE[colorOf(code)]), 255], (y * W * k + x) * 4)));
      c.putImageData(data, i * W * k, 0);
    });
  });
}

/** Runs of a row that aren't empty: [from, to], both included. */
const runs = (row: string): [number, number][] => [...row.matchAll(/[^.]+/g)].map((m) => [m.index, m.index + m[0].length - 1]);

/** How solid every dot of space is, softened so that corners come out round. */
function fill(front: Image, side: Image | null): { at: Float32Array; nx: number; ny: number; nz: number } {
  const [nx, ny, nz] = [W + PAD * 2, front.length + PAD * 2, D + PAD * 2];
  let now = new Float32Array(nx * ny * nz);
  front.forEach((row, y) => {
    const from = side && runs(side[y]);
    const [z1, z2] = from?.length ? [from[0][0], from.at(-1)![1]] : [W / 2 - 6, W / 2 + 5];
    const middle = (z1 + z2) / 2 - W / 2 + 0.5;
    for (const [x1, x2] of runs(row)) {
      const half = (x2 - x1 + 1) / 2;
      const deep = Math.min((z2 - z1 + 1) / 2, side ? half * 1.35 + 1 : half * 0.9);
      const cx = (x1 + x2) / 2;
      for (let x = x1; x <= x2; x++) {
        const u = (x - cx) / (half + 0.6);
        const reach = deep * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        for (let z = 0; z < D; z++) {
          const off = Math.abs(z + 0.5 - D / 2 - middle);
          now[(x + PAD) + nx * ((y + PAD) + ny * (z + PAD))] = Math.max(0, Math.min(1, reach - off + 0.5));
        }
      }
    }
  });
  for (const step of [1, nx, nx * ny]) {
    const next = new Float32Array(now.length);
    for (let i = step; i < now.length - step; i++) next[i] = now[i] * 0.5 + (now[i - step] + now[i + step]) * 0.25;
    now = next;
  }
  return { at: now, nx, ny, nz };
}

/** Wraps a skin around whatever is more solid than not (surface nets). */
function wrap(front: Image, side: Image | null): THREE.BufferGeometry {
  const { at, nx, ny, nz } = fill(front, side);
  const tall = front.length;
  const LEVEL = 0.42;
  const index = new Int32Array(at.length).fill(-1);
  const points: number[] = [];
  const corner = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const i = x + nx * (y + ny * z);
    let [sx, sy, sz, n] = [0, 0, 0, 0];
    for (const [a, b] of edges) {
      const [p, q] = [at[i + corner[a]], at[i + corner[b]]];
      if (p > LEVEL === q > LEVEL) continue;
      const t = (LEVEL - p) / (q - p);
      const mix = (bit: number) => ((a & bit ? 1 : 0) * (1 - t) + (b & bit ? 1 : 0) * t);
      sx += mix(1); sy += mix(2); sz += mix(4); n++;
    }
    if (!n) continue;
    index[i] = points.length / 3;
    points.push(x + sx / n - PAD - W / 2 + 0.5, tall - (y + sy / n - PAD) - 0.5, z + sz / n - PAD - D / 2 + 0.5);
  }
  const faces: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    const q = [a, b, c, d].map((i) => index[i]);
    if (q.some((i) => i < 0)) return;
    if (flip) faces.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    else faces.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  };
  const [sx, sy, sz] = [1, nx, nx * ny];
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const i = x + nx * (y + ny * z);
    const here = at[i] > LEVEL;
    if (here !== at[i + sx] > LEVEL) quad(i, i - sy, i - sy - sz, i - sz, here);
    if (here !== at[i + sy] > LEVEL) quad(i, i - sz, i - sz - sx, i - sx, here);
    if (here !== at[i + sz] > LEVEL) quad(i, i - sx, i - sx - sy, i - sy, here);
  }
  // Rows run downward and the puppet stands upright, so everything is mirrored once: turn the faces back.
  const smooth = new THREE.BufferGeometry();
  smooth.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  smooth.setIndex(faces);
  smooth.computeVertexNormals();
  const g = smooth.toNonIndexed();
  paintOn(g, tall);
  return g;
}

/** Every little face takes its color from the view that sees it best. */
function paintOn(g: THREE.BufferGeometry, tall: number): void {
  const [p, n] = [g.getAttribute('position'), g.getAttribute('normal')];
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    const nx = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2));
    const nz = n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2);
    const side = nx > Math.abs(nz) * 1.7;
    for (let k = i; k < i + 3; k++) {
      const u = side ? p.getZ(k) + W / 2 : nz >= 0 ? p.getX(k) + W / 2 : W / 2 - p.getX(k);
      const sheet = side ? 1 : nz >= 0 ? 0 : 2;
      uv[k * 2] = (sheet * W + Math.max(0.3, Math.min(W - 0.3, u))) / (W * 3);
      uv[k * 2 + 1] = p.getY(k) / tall;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/** The same shape in mid-stride: the left leg and right arm forward. Turned round, it's the other stride. */
function stride(g: THREE.BufferGeometry, tall: number): void {
  if (tall < 50) return;
  const p = g.getAttribute('position');
  const moved = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i)];
    const leg = Math.max(0, 17 - y) / 17;
    const arm = Math.abs(x) > 6.2 && y > 15 && y < 33 ? (33 - y) / 18 : 0;
    const side = Math.max(-1, Math.min(1, x / 1.5));
    moved[i * 3 + 2] = side * leg * 6.5 - side * arm * 6;
    moved[i * 3 + 1] = leg * Math.abs(side) * 0.9 + arm * 1.4;
  }
  g.morphAttributes.position = [new THREE.BufferAttribute(moved, 3)];
  g.morphTargetsRelative = true;
}

/** Where the eyes are drawn, if there are any to see: not behind shades or a patch. */
function eyes(front: Image): [number, number][] {
  const pad = (W - 24) / 2;
  const at = (x: number, y: number) => front[y]?.[x + pad] ?? '.';
  const found: [number, number][] = [];
  for (const [x, inward] of [[8, 1], [15, -1]]) {
    if (at(x, 8) === '0' && (at(x + inward, 8) === '1' || at(x + 2 * inward, 8) !== '0')) found.push([x, 8.5]);
  }
  if (found.length === 2) return found;
  if (found.length === 1) return found;
  // Hand-drawn faces: a white dot next to a black one.
  for (const [l, r] of [[3, 11], [12, 20]]) {
    const dots: [number, number][] = [];
    for (let y = 6; y <= 10; y++) for (let x = l; x <= r; x++) if (at(x, y) === '0' && (at(x - 1, y) === '1' || at(x + 1, y) === '1')) dots.push([x, y]);
    if (dots.length && dots.length < 12) found.push([dots.reduce((n, d) => n + d[0], 0) / dots.length, dots.reduce((n, d) => n + d[1], 0) / dots.length]);
  }
  return found.length === 2 ? found : [];
}

/** What a puppet is up to this frame. */
export interface Mood { walking: boolean; talking: boolean; time: number }

const LID = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);

export class Puppet {
  /** Stands at its feet, facing the kids' side of the room. */
  readonly group = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly mesh: THREE.Mesh;
  private readonly shut: THREE.Texture;
  private readonly open: THREE.Texture;
  private readonly lids: THREE.Mesh[] = [];
  private readonly bounce = Math.random() * 6;

  constructor(costume: Actor['costume']) {
    const { S, N, E } = costume;
    const [front, side, back] = [crop(S.stand), E ? crop(E.stand) : null, crop((N ?? S).stand)];
    const tall = front.length;
    // Somebody only ever seen from the front has hair on the back of the head, not a second face.
    const behind = N ? back : back.map((r, y) => (y > 3 && y < CHIN ? r.replaceAll(/[^.]/g, front[2].match(/[^.]/)?.[0] ?? '0') : r));
    const beside = side ?? front.map((r, y) => (y > 5 && y < CHIN ? r.replaceAll(/[01]/g, r.match(/[^.01]/)?.[0] ?? '0') : r));
    this.shut = skin(front, beside, behind);
    this.open = skin(crop(S.talk), E ? crop(E.talk) : beside, behind);
    const g = wrap(front, side);
    stride(g, tall);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.shut, roughness: 0.62, bumpMap: this.shut, bumpScale: 0.6 }));
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.body.add(this.mesh);
    this.body.scale.setScalar(DOT);
    this.group.add(this.body);
    // The eyes stick out as far as the face does there.
    const p = g.getAttribute('position');
    // Eyelids in whatever color there's most of around the nose, leaving out lines and teeth.
    const count = new Map<string, number>();
    for (const c of front.slice(7, 14).map((r) => r.slice(W / 2 - 4, W / 2 + 4)).join('')) if (!'.01'.includes(c)) count.set(c, (count.get(c) ?? 0) + 1);
    const face = [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '1';
    for (const [x, y] of eyes(front)) {
      const [px, py] = [x + 0.5 - 12, tall - y - 0.5];
      let out = 0;
      for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - px) < 1 && Math.abs(p.getY(i) - py) < 1) out = Math.max(out, p.getZ(i));
      const ball = eye(1.45);
      ball.position.set(px, py, out - 0.7);
      this.body.add(ball);
      const [r, gr, b] = PALETTE[colorOf(face)];
      const lid = new THREE.Mesh(LID, new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(r / 255, gr / 255, b / 255, THREE.SRGBColorSpace), roughness: 0.6 }));
      lid.position.copy(ball.position);
      lid.scale.setScalar(1.62);
      this.body.add(lid);
      this.lids.push(lid);
    }
  }

  act({ walking, talking, time }: Mood): void {
    const beat = time * 7 + this.bounce;
    if (this.mesh.morphTargetInfluences) this.mesh.morphTargetInfluences[0] = walking ? Math.sin(beat) : 0;
    this.body.position.y = walking ? Math.abs(Math.cos(beat)) * 0.045 : 0;
    this.body.rotation.z = walking ? Math.sin(beat) * 0.07 : Math.sin(time * 0.9 + this.bounce) * 0.012;
    this.body.rotation.x = talking ? Math.sin(time * 17) * 0.025 : 0;
    // Lids at half mast, and a blink now and then.
    const blink = Math.sin(time * 0.83 + this.bounce * 7) > 0.992;
    for (const lid of this.lids) lid.rotation.x = blink ? 1.25 : -0.32;
    const gab = talking && Math.floor(time * 8) % 2 === 0;
    const m = this.mesh.material as THREE.MeshStandardMaterial;
    const map = gab ? this.open : this.shut;
    if (m.map !== map) m.map = map;
    this.body.scale.y = DOT * (gab ? 1.012 : 1);
  }

  /** Only what's needed of it, for a head in a mirror. */
  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.shut.dispose();
    this.open.dispose();
  }
}
