/** Lumber, paint and nails: small helpers for building sets out of simple solids, with textures painted on the spot. */
import * as THREE from 'three';

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export function painted(w: number, h: number, draw: Draw, color = true): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [w, h];
  draw(canvas.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(canvas);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The same numbers every time, so a set looks the same each time it's built. */
export function dice(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Gray patterns, multiplied with a color and used as relief too. */
const PATTERNS = {
  grime: (c, w, h) => {
    const r = dice(1);
    c.fillStyle = '#d8d8d8';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const [x, y, s] = [r() * w, r() * h, 8 + r() * 50];
      const g = c.createRadialGradient(x, y, 0, x, y, s);
      const v = r() < 0.65 ? 40 : 255;
      g.addColorStop(0, `rgba(${v},${v},${v},${0.05 + r() * 0.13})`);
      g.addColorStop(1, `rgba(${v},${v},${v},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    speckle(c, w, h, r, 2600, 0.16);
    c.strokeStyle = 'rgba(20,20,20,.18)';
    for (let i = 0; i < 16; i++) { c.lineWidth = r() * 1.4; c.beginPath(); const x = r() * w; const y = r() * h; c.moveTo(x, y); c.lineTo(x + r() * 40 - 20, y + r() * 60); c.stroke(); }
  },
  wood: (c, w, h) => {
    const r = dice(2);
    for (let i = 0; i < 4; i++) {
      const v = 165 + r() * 60;
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect((i * w) / 4, 0, w / 4, h);
      for (let k = 0; k < 26; k++) {
        c.strokeStyle = `rgba(30,30,30,${0.07 + r() * 0.2})`;
        c.lineWidth = 0.5 + r() * 1.5;
        const x = ((i + r()) * w) / 4;
        c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + r() * 8 - 4, h / 3, x + r() * 8 - 4, h / 1.5, x, h); c.stroke();
      }
      c.fillStyle = 'rgba(0,0,0,.75)';
      c.fillRect((i * w) / 4, 0, 3, h);
      c.fillRect((i * w) / 4, r() * h, w / 4, 3);
    }
    speckle(c, w, h, r, 1200, 0.12);
  },
  gravel: (c, w, h) => {
    const r = dice(3);
    c.fillStyle = '#777';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = 60 + r() * 170;
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.beginPath(); c.ellipse(r() * w, r() * h, 1 + r() * 3.4, 1 + r() * 2.4, r() * 3, 0, 7); c.fill();
    }
  },
  tile: (c, w, h) => {
    const r = dice(4);
    c.fillStyle = '#3a3a3a';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const v = 190 + r() * 60;
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect((x * w) / 8 + 1.5, (y * h) / 8 + 1.5, w / 8 - 3, h / 8 - 3);
    }
    speckle(c, w, h, r, 900, 0.2);
  },
  checks: (c, w, h) => {
    const r = dice(5);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      c.fillStyle = (x + y) % 2 ? '#e6ded0' : '#8d2720';
      c.fillRect((x * w) / 4, (y * h) / 4, w / 4, h / 4);
    }
    speckle(c, w, h, r, 1800, 0.2);
    c.strokeStyle = 'rgba(0,0,0,.35)';
    for (let i = 0; i <= 4; i++) { c.strokeRect((i * w) / 4, -5, 0.1, h + 9); c.strokeRect(-5, (i * h) / 4, w + 9, 0.1); }
  },
  siding: (c, w, h) => {
    for (let y = 0; y < 8; y++) {
      const g = c.createLinearGradient(0, (y * h) / 8, 0, ((y + 1) * h) / 8);
      g.addColorStop(0, '#f0f0f0'); g.addColorStop(0.85, '#c4c4c4'); g.addColorStop(1, '#222');
      c.fillStyle = g;
      c.fillRect(0, (y * h) / 8, w, h / 8);
    }
    speckle(c, w, h, dice(6), 1800, 0.16);
  },
  brick: (c, w, h) => {
    const r = dice(7);
    c.fillStyle = '#555';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) {
      const v = 140 + r() * 90;
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect((x + (y % 2) / 2) * (w / 4) + 2, (y * h) / 8 + 2, w / 4 - 4, h / 8 - 4);
    }
    speckle(c, w, h, r, 2200, 0.22);
  },
  cloth: (c, w, h) => {
    c.fillStyle = '#ccc';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 4) { c.fillStyle = i % 8 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.16)'; c.fillRect(i, 0, 2, h); c.fillRect(0, i, w, 2); }
  },
  plain: (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); },
} satisfies Record<string, Draw>;
export type Pattern = keyof typeof PATTERNS;

function speckle(c: CanvasRenderingContext2D, w: number, h: number, r: () => number, count: number, strength: number): void {
  for (let i = 0; i < count; i++) {
    const v = r() < 0.6 ? 0 : 255;
    c.fillStyle = `rgba(${v},${v},${v},${r() * strength})`;
    c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
}

const sheets = new Map<string, THREE.Texture>();
function sheet(pattern: Pattern, u: number, v: number): THREE.Texture {
  const key = `${pattern}/${u}/${v}`;
  let t = sheets.get(key);
  if (!t) {
    const first = sheets.get(pattern) ?? painted(256, 256, PATTERNS[pattern]);
    sheets.set(pattern, first);
    t = first.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(u, v);
    t.needsUpdate = true;
    sheets.set(key, t);
  }
  return t;
}

export interface Paint { pattern?: Pattern; u?: number; v?: number; rough?: number; metal?: number; glow?: number; opacity?: number; bump?: number; double?: boolean }
const mats = new Map<string, THREE.MeshStandardMaterial>();
export function paint(color: number, { pattern = 'grime', u = 1, v = 1, rough = 0.85, metal = 0, glow = 0, opacity = 1, bump = 1.2, double = false }: Paint = {}): THREE.MeshStandardMaterial {
  const key = JSON.stringify([color, pattern, u, v, rough, metal, glow, opacity, bump, double]);
  let m = mats.get(key);
  if (!m) {
    const map = pattern === 'plain' ? null : sheet(pattern, u, v);
    m = new THREE.MeshStandardMaterial({
      color, map, bumpMap: map, bumpScale: bump, roughness: rough, metalness: metal, emissive: glow ? color : 0, emissiveIntensity: glow,
      transparent: opacity < 1, opacity, side: double ? THREE.DoubleSide : THREE.FrontSide,
    });
    mats.set(key, m);
  }
  return m;
}
export const glow = (color: number, strength = 1.5) => paint(color, { pattern: 'plain', glow: strength });
export const steel = (color = 0x9aa0a4) => paint(color, { rough: 0.38, metal: 0.55 });

/** Lettering, or any drawing, on something flat. */
export const poster = (w: number, h: number, draw: Draw, shine = 0): THREE.MeshStandardMaterial => {
  const map = painted(w, h, draw);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.8, emissive: shine ? 0xffffff : 0, emissiveMap: shine ? map : null, emissiveIntensity: shine });
};
export function lettering(lines: [text: string, size: number, color: string][], back: string, font = 'Creepster'): Draw {
  return (c, w, h) => {
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const total = lines.reduce((n, l) => n + l[1], 0);
    let y = (h - total) / 2;
    for (const [text, size, color] of lines) {
      c.font = `${size * 0.92}px "${font}", Impact, sans-serif`;
      c.fillStyle = color;
      c.fillText(text, w / 2, y + size / 2, w * 0.92);
      y += size;
    }
    const r = dice(text(lines));
    c.globalCompositeOperation = 'source-atop';
    speckle(c, w, h, r, (w * h) / 60, 0.22);
  };
}
const text = (lines: [string, number, string][]) => lines.reduce((n, [t]) => n + t.length * 31 + t.charCodeAt(0), 7);

/** Hangs solids on a group, so that a set reads as a list of what's in it. Sizes in meters, positions at the middle of each solid. */
export class Kit {
  readonly group = new THREE.Group();

  put<T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0, turn = 0): T {
    o.position.set(x, y, z);
    if (turn) o.rotation.y = turn;
    this.group.add(o);
    return o;
  }
  solid(g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = mesh.receiveShadow = true;
    return this.put(mesh, x, y, z);
  }
  box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
    return this.solid(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  }
  /** Upright, unless laid on its side by `turn`: x to point along x, z to point along z. */
  tube(r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, turn: 'x' | 'z' | '' = '', top = r, sides = 20): THREE.Mesh {
    const mesh = this.solid(new THREE.CylinderGeometry(top, r, h, sides), m, x, y, z);
    if (turn === 'x') mesh.rotation.z = Math.PI / 2;
    if (turn === 'z') mesh.rotation.x = Math.PI / 2;
    return mesh;
  }
  ball(r: number, m: THREE.Material, x = 0, y = 0, z = 0, squash = 1): THREE.Mesh {
    const mesh = this.solid(new THREE.SphereGeometry(r, 20, 14), m, x, y, z);
    mesh.scale.y = squash;
    return mesh;
  }
  ring(r: number, thick: number, m: THREE.Material, x = 0, y = 0, z = 0, arc = Math.PI * 2): THREE.Mesh {
    return this.solid(new THREE.TorusGeometry(r, thick, 10, 28, arc), m, x, y, z);
  }
  /** Something flat, facing the kids. */
  sheet(w: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
    const mesh = this.solid(new THREE.PlaneGeometry(w, h), m, x, y, z);
    mesh.castShadow = false;
    return mesh;
  }
  /** A bar from one point to another. */
  bar(r: number, m: THREE.Material, a: [number, number, number], b: [number, number, number]): THREE.Mesh {
    const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const mesh = this.solid(new THREE.CylinderGeometry(r, r, p.distanceTo(q), 10), m, 0, 0, 0);
    mesh.position.copy(p).lerp(q, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize());
    return mesh;
  }
  /** A side view, cut out and made `d` deep, with rounded edges. */
  cutout(points: [number, number][], d: number, m: THREE.Material, x = 0, y = 0, z = 0, bevel = 0.05): THREE.Mesh {
    const shape = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: d - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
    g.translate(0, 0, -d / 2 + bevel);
    // Patterns come out one repeat per meter, which suits them.
    return this.solid(g, m, x, y, z);
  }
  lamp(color: number, strength: number, reach: number, x: number, y: number, z: number): THREE.PointLight {
    return this.put(new THREE.PointLight(color, strength, reach, 1.8), x, y, z);
  }
  kit(x = 0, y = 0, z = 0, turn = 0): Kit {
    const k = new Kit();
    this.put(k.group, x, y, z, turn);
    return k;
  }
}

/** A pair of eyes that never look away. */
const WHITE = new THREE.MeshStandardMaterial({ color: 0xf2efe4, roughness: 0.12, emissive: 0xf2efe4, emissiveIntensity: 0.05 });
const PUPIL = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.05 });
const BALL = new THREE.SphereGeometry(1, 18, 14);
const DOT = new THREE.SphereGeometry(1.02, 14, 10, 0, Math.PI * 2, 0, 0.5);
export function eye(r: number, iris?: number, shine = 0): THREE.Group {
  const g = new THREE.Group();
  const white = shine ? new THREE.MeshStandardMaterial({ color: 0xf2efe4, roughness: 0.12, emissive: 0xffe9a0, emissiveIntensity: shine }) : WHITE;
  g.add(new THREE.Mesh(BALL, white));
  if (iris) {
    const ring = new THREE.Mesh(new THREE.SphereGeometry(1.01, 18, 10, 0, Math.PI * 2, 0, 0.75), new THREE.MeshStandardMaterial({ color: iris, roughness: 0.2, emissive: iris, emissiveIntensity: shine * 0.5 }));
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }
  const dot = new THREE.Mesh(DOT, PUPIL);
  dot.rotation.x = Math.PI / 2;
  dot.scale.setScalar(1.01);
  g.add(dot);
  g.scale.setScalar(r);
  g.userData.eye = true;
  return g;
}
