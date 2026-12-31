/**
 * The Drive-In, built out of solids. A set keeps to the measurements of the flat picture it stands for, at 35 dots to the meter, so everybody
 * stands where the rules say they do. The back wall is at z = 0, the kids walk along the front of it, and what's behind them was made up here.
 */
import * as THREE from 'three';
import type { World } from '../../core/world.ts';
import { inPlace } from '../../core/logic.ts';
import { PALETTE, colorOf } from '../../format/screen.ts';
import type { Room } from '../../format/types.ts';
import { Kit, dice, eye, glow, lettering, paint, painted, poster, steel } from './kit.ts';
import { thing } from './things.ts';

const S = 1 / 35;
const FLOOR = 104;

export class Place extends Kit {
  readonly room: Room;
  readonly width: number;
  readonly things = new Map<string, THREE.Object3D>();
  /** What the camera is called on the monitor. */
  label: string;
  /** Air: its color, and how much of it there is. */
  fog: [color: number, density: number] = [0x05060d, 0.035];
  /** Light from nowhere in particular: from above, from below, and how much. */
  sky: [number, number, number] = [0x33406a, 0x140f0a, 0.5];
  outside = false;
  mono = 0;
  /** How overexposed it is, from 0. */
  bleach = 0;
  /** Where the kid's head is, from the back wall. */
  back = 3;
  /** Somewhere for a snack to stand, from far away to much too near. The last is behind whoever is looking. */
  spots: [x: number, y: number, z: number][] = [];
  /** The camera under the ceiling: where it is, and what it looks at. Without one, it's worked out. */
  cctv: { from: [number, number, number]; to: [number, number, number] } | null = null;
  /** Glass that shows what's in front of it: which sheet, and what it looks at. Without a `to`, whoever is standing there. */
  mirror: { glass: THREE.Mesh; from: [number, number, number]; to?: [number, number, number]; fov: number } | null = null;
  /** People who are here without the rules saying so, such as in the back of a car. */
  extras: ((world: World) => { id: string; at: [number, number, number]; turn: number }[]) | null = null;
  private readonly seats = new Map<string, [z: number, up?: number, scale?: number]>();
  private readonly watchers: { id: string; act: (state: number) => void; was: number | null }[] = [];
  private readonly beats: ((time: number, world: World) => void)[] = [];

  constructor(room: Room, label: string) {
    super();
    this.room = room;
    this.label = label;
    this.width = room.image[0].length;
  }

  /** From dots in the flat picture to meters here. */
  x(dots: number): number {
    return (dots - this.width / 2) * S;
  }
  y(dots: number): number {
    return (FLOOR - dots) * S;
  }
  dots(x: number): number {
    return x / S + this.width / 2;
  }

  /** Makes something answer to the pointer as the thing with this id. */
  hot<T extends THREE.Object3D>(id: string, o: T): T {
    o.userData.id = id;
    if (!this.things.has(id)) this.things.set(id, o);
    return o;
  }
  /** An unseen box where the flat picture has the thing, to point at. */
  zone(id: string, z = 0.1, deep = 0.3, grow = 0): THREE.Mesh | null {
    const o = this.room.objects.find((r) => r.id === id);
    if (!o) return null;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(o.w * S + grow, o.h * S + grow, deep), UNSEEN);
    this.put(mesh, this.x(o.x + o.w / 2), this.y(o.y + o.h / 2), z);
    return this.hot(id, mesh);
  }
  /** Runs once for each new state of a thing, and at the start. */
  on(id: string, act: (state: number) => void): void {
    this.watchers.push({ id, act, was: null });
  }
  always(act: (time: number, world: World) => void): void {
    this.beats.push(act);
  }
  /** Where somebody belongs who doesn't stand on the floor. */
  seat(id: string, z: number, up?: number, scale?: number): void {
    this.seats.set(id, [z, up, scale]);
  }
  /** Where an actor stands, and how big they are there. */
  stands(id: string, x: number, y: number): { at: [number, number, number]; scale: number } {
    const seat = this.seats.get(id);
    if (seat) return { at: [this.x(x), seat[1] ?? this.y(y), seat[0]], scale: seat[2] ?? 1 };
    return { at: [this.x(x), 0, Math.max(0.45, 1 + (y - 110) * 0.05)], scale: /mummy|crumb/i.test(id) ? 1.14 : 1 };
  }

  /** Something to carry, lying about here for as long as the rules say it does. */
  loose(ids: string[], x: number, y: number, z: number, size = 1): void {
    for (const id of ids) {
      if (!this.room.objects.some((o) => o.id === id && !o.offstage)) continue;
      const g = this.hot(id, thing(id));
      g.scale.setScalar(size);
      this.put(g, x, y, z);
      const grab = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.3), UNSEEN);
      grab.position.y = 0.1;
      g.add(grab);
      this.always((_, w) => { g.visible = inPlace(w.ix, w.state, id) && w.state.objects[id] > 0; });
    }
  }

  update(world: World, time: number): void {
    for (const w of this.watchers) {
      const now = world.state.objects[w.id];
      if (now === undefined || now === w.was) continue;
      w.was = now;
      w.act(now);
    }
    for (const b of this.beats) b(time, world);
  }
  /** Forget what state things were in, for another World. */
  reset(): void {
    for (const w of this.watchers) w.was = null;
  }

  // ---- What sets have in common ----

  /** Four walls, a floor and a ceiling. */
  walls(high: number, deep: number, wall: THREE.Material, floor: THREE.Material, ceiling: THREE.Material, behind = 0): void {
    const w = this.width * S;
    const long = deep + behind;
    const mid = (deep - behind) / 2;
    this.box(w, high, 0.2, wall, 0, high / 2, -behind - 0.1);
    this.box(w, high, 0.2, wall, 0, high / 2, deep + 0.1);
    this.box(0.2, high, long, wall, -w / 2 - 0.1, high / 2, mid);
    this.box(0.2, high, long, wall, w / 2 + 0.1, high / 2, mid);
    this.box(w, 0.1, long, floor, 0, -0.05, mid);
    this.box(w, 0.1, long, ceiling, 0, high + 0.05, mid);
    this.cctv = { from: [w / 2 - 0.7, high - 0.35, deep - 0.5], to: [-0.4, 0.75, 0.6] };
  }
  night(ground: THREE.Material, size = 130): void {
    this.outside = true;
    this.back = 3.6;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 18), new THREE.MeshBasicMaterial({ map: starry(), side: THREE.BackSide, fog: false }));
    this.put(dome);
    const g = this.sheet(size, size, ground, 0, 0, 0);
    g.rotation.x = -Math.PI / 2;
    const moon = this.put(new THREE.DirectionalLight(0x8fa6e8, 0.55), -14, 18, 16);
    moon.target.position.set(0, 0, 0);
    this.group.add(moon.target);
  }
  /** A board fence along the back, between two places in dots. */
  fence(from: number, to: number, z = -1.6): void {
    const long = (to - from) * S;
    this.box(long, 1.9, 0.08, paint(0x5b4632, { pattern: 'wood', u: Math.round(long / 1.1), v: 1 }), this.x((from + to) / 2), 0.95, z);
    for (let x = from; x <= to; x += 84) this.box(0.12, 2.05, 0.12, paint(0x3a2c1e), this.x(x), 1.02, z + 0.08);
  }
  trees(count: number, z: number, wide: number, seed = 3): void {
    const r = dice(seed);
    for (let i = 0; i < count; i++) {
      const x = (r() - 0.5) * wide;
      const at = z + (r() - 0.5) * 6;
      const tall = 4 + r() * 5;
      this.tube(0.14, tall, paint(0x1a1512), x, tall / 2, at, '', 0.06, 7);
      for (let k = 0; k < 3; k++) this.solid(new THREE.ConeGeometry(1.7 - k * 0.45, 2.1, 7), paint(0x0f1a14, { rough: 1 }), x, tall * 0.5 + k * 1.2, at);
    }
  }
  /** A board on a post, or on its own. */
  sign(id: string | null, words: [string, number, string][], back: string, w: number, h: number, x: number, y: number, z: number, post = true, shine = 0): THREE.Group {
    const k = this.kit(x, 0, z);
    if (post) k.box(0.08, y, 0.08, paint(0x3a2c1e, { pattern: 'wood' }), 0, y / 2, -0.06);
    k.box(w, h, 0.05, paint(0x2b2118), 0, y, 0);
    k.sheet(w - 0.05, h - 0.05, poster(Math.round(w * 260), Math.round(h * 260), lettering(words.map(([t, s, c]) => [t, s * 2.6, c]), back), shine), 0, y, 0.027);
    return id ? this.hot(id, k.group) : k.group;
  }
  /** A light that can't make up its mind. */
  flicker(light: THREE.PointLight, bulb: THREE.MeshStandardMaterial | null, how = 1): void {
    const full = light.intensity;
    const lit = bulb?.emissiveIntensity ?? 0;
    this.always((t) => {
      const n = Math.sin(t * 13.7) + Math.sin(t * 7.3) + Math.sin(t * 31);
      const on = n > 2.05 ? 1 - how : n > 1.8 ? 1 - how / 2 : 1;
      light.intensity = full * on;
      if (bulb) bulb.emissiveIntensity = lit * on;
    });
  }
}

const UNSEEN = new THREE.MeshBasicMaterial({ visible: false });
let sky: THREE.Texture | null = null;
const starry = () => (sky ??= painted(2048, 1024, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h * 0.55);
  g.addColorStop(0, '#05060f'); g.addColorStop(0.7, '#0f1534'); g.addColorStop(1, '#2a2148');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const r = dice(9);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = `rgba(255,${230 + r() * 25},${200 + r() * 55},${0.2 + r() * 0.7})`;
    const s = r() < 0.06 ? 2.4 : 1.2;
    c.fillRect(r() * w, r() * h * 0.5, s, s);
  }
  // A moon with something of an expression.
  const [x, y] = [w * 0.68, h * 0.3];
  const m = c.createRadialGradient(x, y, 20, x, y, 130);
  m.addColorStop(0, 'rgba(255,240,190,.5)'); m.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = m;
  c.fillRect(x - 140, y - 140, 280, 280);
  c.fillStyle = '#f6ebc2';
  c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill();
  c.fillStyle = 'rgba(120,105,80,.4)';
  for (const [dx, dy, s] of [[-12, -7, 6], [11, -6, 6], [0, 13, 9], [-20, 12, 4], [20, 14, 5]]) { c.beginPath(); c.arc(x + dx, y + dy, s, 0, 7); c.fill(); }
}));

const gravel = () => paint(0x6d6459, { pattern: 'gravel', u: 60, v: 60, bump: 3, rough: 1 });
const asphalt = () => paint(0x24242a, { pattern: 'gravel', u: 40, v: 40, bump: 1.4, rough: 0.9 });

// ---- Cars ----

/** The side of a car, nose to the left, drawn from the middle of the ground under it. */
function car(k: Kit, color: number, { open = false, rider = false, long = 4.3 } = {}): void {
  const m = paint(color, { rough: 0.3, metal: 0.25, bump: 0.3 });
  const h = long / 2;
  k.cutout([[-h, 0.34], [-h + 0.05, 0.72], [-h + 1.15, 0.83], [h - 0.95, 0.85], [h - 0.05, 0.8], [h, 0.36]], 1.66, m, 0, 0, 0, 0.07);
  const dark = paint(0x0b1016, { pattern: 'plain', rough: 0.06, metal: 0.3 });
  if (!open) {
    k.cutout([[-h + 1.1, 0.83], [-h + 1.6, 1.32], [h - 1.55, 1.34], [h - 0.98, 0.84]], 1.42, dark, 0, 0, 0, 0.05);
    k.cutout([[-h + 1.55, 1.31], [-h + 1.65, 1.37], [h - 1.6, 1.39], [h - 1.5, 1.33]], 1.46, m, 0, 0, 0, 0.03);
    for (const x of [-h + 2.05, h - 1.75]) k.box(0.07, 0.5, 1.5, m, x, 1.08, 0);
  }
  const chrome = steel(0xc6c9cc);
  for (const x of [-h, h]) k.box(0.1, 0.12, 1.74, chrome, x, 0.4, 0);
  k.box(long - 0.2, 0.05, 1.8, chrome, 0, 0.56, 0);
  for (const x of [-h + 0.78, h - 0.78]) for (const z of [-0.78, 0.78]) {
    k.tube(0.32, 0.2, paint(0x0c0c0d, { rough: 0.95 }), x, 0.32, z, 'z', 0.32, 26);
    k.tube(0.17, 0.215, chrome, x, 0.32, z, 'z');
  }
  for (const z of [-0.58, 0.58]) {
    k.tube(0.1, 0.05, paint(0xfff3cf, { pattern: 'plain', rough: 0.1, glow: 0.08 }), -h - 0.01, 0.66, z, 'x');
    k.box(0.04, 0.1, 0.22, paint(0xa01818, { pattern: 'plain', rough: 0.2, glow: 0.12 }), h + 0.01, 0.66, z);
  }
  if (rider) for (const z of [-0.35, 0.35]) {
    // Moviegoers. They have been here since the movie started.
    k.ball(0.13, paint(0x15131a), -0.35, 1.08, z, 1.15);
    k.box(0.28, 0.3, 0.36, paint(0x15131a), -0.35, 0.86, z);
  }
}

/** A speaker on a pole. */
function speakerPost(k: Kit, torn = false): Kit {
  k.tube(0.035, 1.2, steel(0x7d8286), 0, 0.6);
  k.box(0.24, 0.42, 0.16, paint(0x7fa8a4, { rough: 0.5, metal: 0.3 }), 0, 1.16, 0.06);
  for (let i = 0; i < 6; i++) if (!torn) k.box(0.17, 0.018, 0.01, paint(0x10171a), 0, 1.04 + i * 0.045, 0.145);
  k.tube(0.02, 0.03, paint(0x222222), 0, 0.985, 0.15, 'z');
  // A thin thing to point at, so there's a bit more of it than there looks.
  k.solid(new THREE.BoxGeometry(0.44, 0.7, 0.3), UNSEEN, 0, 1.12, 0.06);
  return k;
}

// ---- The lot ----

function lot(room: Room): Place {
  const p = new Place(room, 'LOT');
  p.night(gravel());
  p.fog = [0x0b0d1c, 0.022];
  // The snack bar, with the projection booth on its roof.
  const red = paint(0x8c2f26, { pattern: 'siding', u: 5, v: 1.4 });
  const mid = p.x(130);
  p.box(5.7, 2.7, 4, red, mid, 1.35, -2.3);
  p.box(6.1, 0.16, 4.5, paint(0xd9b24a), mid, 2.75, -2.2);
  p.box(2.2, 1.9, 2.2, paint(0x4a4a52, { pattern: 'brick', u: 2, v: 1 }), p.x(82), 3.75, -2.1);
  const beam = p.box(0.62, 0.5, 0.05, glow(0xffe9ae, 1.3), p.x(100), 4, -0.99);
  beam.castShadow = false;
  p.sign(null, [['SNACK BAR', 92, '#ffdf6b']], '#7d1710', 2.9, 0.62, p.x(178), 3.25, -0.4, false, 0.9);
  for (let i = 0; i < 16; i++) p.ball(0.035, glow(i % 2 ? 0xffd26a : 0xff7a4a, 2), p.x(178) - 1.42 + i * 0.19, 3.6, -0.36);
  const door = p.kit(p.x(120), 0, -0.28);
  door.box(0.95, 2.1, 0.08, paint(0x2a1a14), 0, 1.05, 0);
  door.box(0.72, 1.75, 0.06, glow(0xffc65a, 0.75), 0, 1.08, 0.03);
  door.box(0.05, 1.75, 0.09, paint(0x2a1a14), 0, 1.08, 0.04);
  for (const x of [-0.18, 0.18]) door.box(0.06, 0.24, 0.05, steel(), x, 1.05, 0.09);
  p.hot('snackDoor', door.group);
  p.box(0.78, 0.8, 0.06, glow(0xffc65a, 0.55), p.x(76), 1.35, -0.29);
  p.box(0.1, 0.4, 0.08, paint(0x1a1010), p.x(80), 1.15, -0.26);
  p.ball(0.12, paint(0x1a1010), p.x(80), 1.42, -0.26);
  const spill = p.lamp(0xffc060, 9, 9, p.x(118), 2.1, 1);
  p.flicker(spill, null, 0.3);
  const wc = p.kit(p.x(196), 0, -0.28);
  wc.box(1.05, 2.05, 0.08, paint(0x22343a), 0, 1.02, 0);
  wc.box(0.86, 1.9, 0.07, paint(0x5f9a9c, { rough: 0.6 }), 0, 0.98, 0.03);
  wc.sheet(0.44, 0.26, poster(110, 65, lettering([['WC', 56, '#f3efe0']], '#22343a')), 0, 1.5, 0.07);
  wc.box(0.16, 0.24, 0.1, steel(0xb98a3c), 0.55, 1.05, 0.05);
  wc.box(0.03, 0.09, 0.02, paint(0x000000, { pattern: 'plain' }), 0.55, 1.07, 0.105);
  p.hot('restroomDoor', wc.group);
  const ladder = p.kit(p.x(40), 0, -0.05);
  for (const x of [-0.2, 0.2]) ladder.tube(0.025, 3.6, steel(), x, 1.8);
  for (let y = 0.25; y < 3.5; y += 0.3) ladder.tube(0.018, 0.4, steel(), 0, y, 0, 'x');
  p.hot('ladder', ladder.group);
  p.zone('ladder', 0, 0.3);
  p.fence(0, 28, -0.9);
  p.sign('gateRoad', [['OUT', 74, '#f2ead0']], '#2f4a3a', 0.8, 0.42, p.x(12), 1.25, 0.1);
  p.zone('gateRoad', -0.1, 0.6);

  // Mrs. Pell's convertible, one speaker that works and one that doesn't.
  const pell = p.kit(p.x(316), 0, -1.05);
  car(pell, 0x86b8b4, { open: true, long: 3.7 });
  for (const x of [0.15, 1.0]) pell.box(0.18, 0.55, 1.35, paint(0x8c2430, { pattern: 'cloth' }), x, 0.98, 0);
  const pane = pell.box(0.04, 0.42, 1.4, paint(0xaad0d8, { pattern: 'plain', opacity: 0.3, rough: 0.05 }), -0.72, 1.05, 0);
  pane.rotation.z = -0.4;
  p.hot('convertible', pell.group);
  p.seat('pell', -0.95, 0.72);
  const dead = speakerPost(p.kit(p.x(392), 0, 0.1), true);
  const cone = dead.solid(new THREE.ConeGeometry(0.1, 0.09, 20), paint(0xf1ede2, { rough: 1 }), 0, 1.18, 0.16);
  cone.rotation.x = Math.PI / 2;
  const tear = dead.ball(0.085, paint(0x050505), 0, 1.18, 0.12);
  p.hot('deadSpeaker', dead.group);
  p.on('deadSpeaker', (s) => { cone.visible = s === 1; tear.visible = s !== 1; });
  p.hot('speaker', speakerPost(p.kit(p.x(424), 0, 0.1)).group);

  // The wagon. Every part of it answers.
  const z = -1.15;
  const wagon = p.kit(p.x(516), 0, z);
  car(wagon, 0xa3392c);
  wagon.box(3.3, 0.16, 0.02, paint(0x9a6a35, { pattern: 'wood', u: 1, v: 3 }), 0.1, 0.68, 0.875);
  const front = (id: string) => p.zone(id, z + 0.72, 0.36);
  for (const id of ['tire', 'rearTire', 'windshield', 'hood', 'frontDoor', 'backDoor', 'trunk']) front(id);
  const rack = p.kit(p.x(512), 1.44, z);
  for (const s of [-0.55, 0.55]) rack.tube(0.02, 1.6, steel(), 0, 0.06, s, 'x');
  for (let i = -3; i <= 3; i++) rack.tube(0.015, 1.1, steel(), i * 0.24, 0.05, 0, 'z');
  p.hot('roofRack', rack.group);
  const roof = p.zone('roofRack', z, 1.3, 0.1);
  if (roof) roof.position.y = 1.5;
  // Hood: a lid with an engine under it.
  const bay = p.kit(p.x(464), 0.8, z);
  bay.box(0.85, 0.03, 1.3, paint(0x0d0d0f), 0, 0.045, 0);
  bay.box(0.42, 0.1, 0.5, steel(0x5a5d61), 0.06, 0.09, -0.15);
  for (let i = 0; i < 4; i++) bay.tube(0.03, 0.1, steel(0x83878b), -0.08 + i * 0.09, 0.16, -0.05);
  bay.bar(0.014, paint(0xb02018), [-0.3, 0.09, 0.3], [0.3, 0.12, -0.1]);
  const lid = p.kit(p.x(481), 0.86, z);
  lid.box(0.98, 0.04, 1.5, paint(0xa3392c, { rough: 0.3, metal: 0.25 }), -0.49, 0, 0);
  p.on('hood', (s) => { bay.group.visible = s === 1; lid.group.rotation.z = s === 1 ? -1.05 : 0; lid.group.visible = s === 1; });
  p.loose(['fuse', 'headlight'], p.x(462), 0.87, z + 0.36, 1.1);
  // Trunk.
  const hold = p.kit(p.x(572), 0.8, z);
  hold.box(0.95, 0.03, 1.3, paint(0x0b0a0c), 0, 0.055, 0);
  hold.box(0.28, 0.14, 0.4, paint(0x7a5630, { pattern: 'wood' }), -0.28, 0.1, -0.2);
  hold.tube(0.16, 0.06, paint(0x0c0c0d), 0.24, 0.1, -0.25);
  const boot = p.kit(p.x(556), 0.87, z);
  boot.box(1, 0.04, 1.5, paint(0xa3392c, { rough: 0.3, metal: 0.25 }), 0.5, 0, 0);
  p.on('trunk', (s) => { hold.group.visible = boot.group.visible = s === 1; boot.group.rotation.z = 1.15; });
  p.loose(['pickles', 'sardines', 'marshmallows', 'licorice'], p.x(576), 0.88, z + 0.35, 1.15);
  // The front door, and the horn behind it.
  const inside = p.kit(p.x(492), 0, z + 0.86);
  inside.box(1.05, 0.98, 0.02, paint(0x070608, { pattern: 'plain' }), 0, 0.84, 0.012);
  inside.box(0.34, 0.5, 0.05, paint(0x9a5a2a, { pattern: 'cloth' }), 0.22, 0.95, 0.03);
  inside.box(0.5, 0.16, 0.07, paint(0x9a5a2a, { pattern: 'cloth' }), 0.18, 0.65, 0.04);
  const leaf = p.kit(p.x(474), 0, z + 0.88);
  leaf.box(1.0, 0.52, 0.06, paint(0xa3392c, { rough: 0.3, metal: 0.25 }), 0.5, 0.6, 0);
  leaf.box(0.75, 0.38, 0.03, paint(0x9fc4cc, { pattern: 'plain', opacity: 0.25, rough: 0.05 }), 0.5, 1.06, 0);
  const wheel = p.kit(p.x(480), 0.92, z + 0.93);
  wheel.ring(0.16, 0.017, paint(0x1b1512, { rough: 0.3 }), 0, 0, 0);
  wheel.ball(0.05, steel(0xe2c36a), 0, 0, 0.01);
  p.hot('horn', wheel.group);
  p.zone('horn', z + 0.95, 0.2);
  p.on('frontDoor', (s) => { inside.group.visible = leaf.group.visible = wheel.group.visible = s === 1; leaf.group.rotation.y = -1.9; });

  // The screen, big enough to be seen from everywhere.
  const [w, h] = [14, 7];
  const screen = p.kit(p.x(752), 0, -15);
  for (const x of [-5.5, 0, 5.5]) screen.box(0.4, 3, 0.4, paint(0x2b2119, { pattern: 'wood' }), x, 1.5, -0.4);
  screen.box(w + 0.6, h + 0.6, 0.4, paint(0x17141c), 0, 2.4 + h / 2, -0.3);
  const film = picture(p.room, 'screen');
  const face = new THREE.MeshStandardMaterial({ color: 0xffffff, map: film[0], emissive: 0xffffff, emissiveMap: film[0], emissiveIntensity: 0.12, roughness: 1 });
  screen.sheet(w, h, face, 0, 2.4 + h / 2, 0);
  p.hot('screen', screen.group);
  const shine = p.lamp(0xffe3b0, 0, 30, p.x(752), 5.5, -10);
  p.on('screen', (s) => {
    face.map = face.emissiveMap = film[s] ?? film[0];
    face.emissiveIntensity = s ? (s === 4 ? 2.6 : 1.15) : 0.12;
    face.needsUpdate = true;
    shine.intensity = s ? (s === 4 ? 160 : 45) : 0;
    shine.color.set(s === 4 ? 0xffffff : 0xffe3b0);
  });
  p.fence(620, 890, -3.4);
  p.fence(240, 620, -3.4);
  p.sign('swingsPath', [['SWINGS', 66, '#f2ead0']], '#2f4a3a', 1.1, 0.42, p.x(930), 1.25, -0.2);
  p.zone('swingsPath', -0.2, 0.6);
  p.trees(26, -26, 90, 5);

  // Everybody who came to see the movie. They're very quiet.
  const colors = [0x39506e, 0x6b6a35, 0x5d2f4a, 0x2f5a48, 0x74502e, 0x4a4a55];
  for (let i = 0; i < 10; i++) {
    const [x, row] = [-15 + (i % 5) * 7.2 + (i > 4 ? 3 : 0), i > 4 ? 14.5 : 8.8];
    const k = p.kit(x, 0, row, -Math.PI / 2 + ((i * 7) % 5) * 0.02);
    car(k, colors[i % 6], { rider: i % 3 !== 2, long: 4 });
    speakerPost(p.kit(x + 1.6, 0, row - 0.3, Math.PI));
  }
  p.trees(22, 26, 80, 11);
  p.spots = [[-9.4, 2.85, -1.2], [11, 0, 12.2], [-5.5, 0, 6.6], [4.4, 0, 6.2]];
  p.cctv = { from: [0, 2.0, 6.5], to: [0, 2.6, -8] };
  return p;
}

/** The pictures a thing goes through in the flat game: state 0 is whatever is behind it. */
function picture(room: Room, id: string): THREE.Texture[] {
  const o = room.objects.find((r) => r.id === id)!;
  const flat = room.image.slice(o.y, o.y + o.h).map((r) => r.slice(o.x, o.x + o.w));
  return [flat, ...(o.images ?? [])].map((img) => {
    // Twice through a soft lens: it's a projection.
    const small = painted(o.w, o.h, (c) => dots(c, img));
    const t = painted(o.w * 4, o.h * 4, (c, w, h) => { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.filter = 'blur(1.4px)'; c.drawImage(small.image as HTMLCanvasElement, 0, 0, w, h); });
    small.dispose();
    return t;
  });
}
function dots(c: CanvasRenderingContext2D, img: string[]): void {
  const data = c.createImageData(img[0].length, img.length);
  img.forEach((row, y) => [...row].forEach((code, x) => { if (code !== '.') data.data.set([...PALETTE[colorOf(code)], 255], (y * img[0].length + x) * 4); }));
  c.putImageData(data, 0, 0);
}

// ---- The gate ----

function gate(room: Room): Place {
  const p = new Place(room, 'FRONT GATE');
  p.night(gravel());
  const road = p.sheet(7, 130, asphalt(), -10, 0.012, 0);
  road.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 16; i++) { const l = p.sheet(0.16, 1.6, paint(0xc9a13a), -10, 0.02, -30 + i * 4); l.rotation.x = -Math.PI / 2; }
  p.hot('road', road);
  p.zone('road', 0.4, 1.4);
  p.fence(60, 480, -2.4);
  // The phone.
  const phone = p.kit(p.x(104), 0, -0.4);
  phone.box(1.0, 2.2, 0.08, paint(0x2e4a72, { rough: 0.5 }), 0, 1.1, -0.42);
  for (const x of [-0.5, 0.5]) phone.box(0.06, 2.2, 0.9, paint(0x9fbccb, { pattern: 'plain', opacity: 0.22, rough: 0.05 }), x, 1.1, 0);
  phone.box(1.1, 0.3, 1.0, glow(0x3f7fd0, 0.5), 0, 2.3, 0);
  phone.sheet(1.0, 0.24, poster(260, 62, lettering([['CALL', 54, '#fff']], '#2457a0'), 0.9), 0, 2.3, 0.51);
  phone.box(0.42, 0.62, 0.2, paint(0x1c1f24, { rough: 0.35 }), 0, 1.28, -0.28);
  for (let i = 0; i < 12; i++) phone.box(0.045, 0.045, 0.02, steel(), 0.03 + (i % 3) * 0.06, 1.36 - Math.floor(i / 3) * 0.06, -0.17);
  phone.tube(0.032, 0.3, paint(0x0a0a0b, { rough: 0.3 }), -0.14, 1.3, -0.13);
  for (const y of [1.44, 1.16]) phone.ball(0.05, paint(0x0a0a0b, { rough: 0.3 }), -0.14, y, -0.12);
  phone.box(0.12, 0.09, 0.04, steel(0xb9bdc2), 0.1, 1.05, -0.17);
  phone.box(0.07, 0.045, 0.02, paint(0x000000, { pattern: 'plain' }), 0.1, 1.05, -0.148);
  p.hot('phone', phone.group);
  p.zone('phone', -0.5, 0.2);
  const slot = p.zone('coinReturn', -0.5, 0.25, 0.14);
  if (slot) { slot.scale.set(0.5, 0.8, 1); slot.position.set(p.x(104) + 0.1, 1.05, -0.5); }
  p.lamp(0x4f8fff, 2.4, 5, p.x(104), 2.0, 0.5);
  // The marquee.
  const board = p.kit(p.x(212), 0, -1.4);
  for (const x of [-1.6, 1.6]) board.box(0.14, 2.6, 0.14, paint(0x2a2622), x, 1.3, 0);
  board.box(4.5, 2.1, 0.3, paint(0x8c1f1a), 0, 2.75, 0);
  board.sheet(4.2, 1.84, poster(1090, 478, lettering([['NOW SHOWING', 88, '#b3221c'], ['CURSE OF THE LOOSE THREAD', 110, '#14100c'], ['REEL 3 OF 3', 80, '#b3221c'], ['KIDS 1 QUARTER', 86, '#14100c']], '#f6ecc6'), 0.62), 0, 2.75, 0.16);
  const bulbs = [glow(0xffd77a, 2.2), glow(0xff8a4a, 2.2)];
  for (let i = 0; i < 44; i++) {
    const a = i < 15 ? [-2.18 + i * 0.311, 3.78] : i < 30 ? [-2.18 + (i - 15) * 0.311, 1.73] : [i < 37 ? -2.18 : 2.18, 1.9 + ((i - 30) % 7) * 0.28];
    board.ball(0.04, bulbs[i % 2], a[0], a[1], 0.18);
  }
  p.hot('marquee', board.group);
  p.lamp(0xffdf9a, 7, 8, p.x(212), 2.5, 0.6);
  // Mr. Crumb's booth.
  const booth = p.kit(p.x(364), 0, -1.15);
  const wall = paint(0x8c2f26, { pattern: 'siding', u: 2, v: 1 });
  booth.box(2.3, 0.9, 1.6, wall, 0, 0.45, 0);
  for (const x of [-1.02, 1.02]) booth.box(0.26, 1.3, 1.6, wall, x, 1.5, 0);
  booth.box(2.3, 1.3, 0.1, paint(0xd8b86a, { pattern: 'wood', u: 2 }), 0, 1.5, -0.75);
  booth.box(2.7, 0.14, 2, paint(0xd9b24a), 0, 2.2, 0);
  booth.box(2.4, 0.06, 0.5, steel(), 0, 0.93, 0.75);
  booth.sheet(1.7, 0.42, poster(440, 108, lettering([['TICKETS', 96, '#7d1710']], '#e9c45a'), 0.4), 0, 2.45, 0.9);
  p.hot('ticketBooth', booth.group);
  p.zone('ticketWindow', -0.9, 0.5);
  const lamp = p.lamp(0xffd28a, 3.2, 5, p.x(364), 1.95, -0.7);
  p.flicker(lamp, null, 0.25);
  p.seat('crumb', -1.1, 0.72, 1.12);
  booth.box(1.4, 0.04, 0.3, paint(0x5c4327), 0, 1.12, -0.6);
  p.loose(['reel', 'tickets'], p.x(372), 1.0, -0.62, 1.3);
  p.sign('honkSign', [['NO', 60, '#b3221c'], ['HONKING', 50, '#14100c']], '#f0ead8', 0.95, 0.55, p.x(446), 1.15, -0.2);
  p.sign('lotRoad', [['LOT >', 56, '#f2ead0']], '#2f4a3a', 0.85, 0.36, p.x(462), 1.85, -0.7);
  p.zone('lotRoad', -0.8, 0.3, 0.1);
  p.trees(30, 16, 60, 21);
  p.trees(18, -14, 60, 8);
  p.spots = [[-10, 0, -16], [3.2, 0, 10], [-3.5, 0, 6.8], [1.5, 0, 6]];
  p.cctv = { from: [5.6, 4.4, 7], to: [-0.6, 0.9, -0.6] };
  return p;
}

// ---- The snack bar ----

function snackBar(room: Room): Place {
  const p = new Place(room, 'SNACK BAR');
  p.fog = [0x1a120a, 0.03];
  p.sky = [0xffd9a0, 0x4a1c14, 0.42];
  p.walls(2.9, 6.2, paint(0x8a6a44, { pattern: 'wood', u: 7, v: 1 }), paint(0xffffff, { pattern: 'checks', u: 4, v: 4, rough: 0.35, bump: 0.3 }), paint(0x6e665a, { pattern: 'tile', u: 4, v: 4 }), 1.3);
  exit(p, 'lotDoor', 'OUT', -1.3);
  const bill = p.kit(p.x(84), 1.62, -1.27);
  bill.box(0.86, 1.18, 0.03, paint(0x1a1512), 0, 0, 0);
  bill.sheet(0.8, 1.12, poster(240, 336, (c, w, h) => {
    lettering([['NEW!', 60, '#1a1a1a'], ['2-PLY', 92, '#c02a22'], ['', 120, '#000'], ['now with the second ply', 22, '#1a1a1a']], '#f6f1e2')(c, w, h);
    c.fillStyle = '#d9d4c6'; c.fillRect(75, 190, 90, 84); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(120, 190, 45, 14, 0, 0, 7); c.fill(); c.fillStyle = '#6a4a2a'; c.beginPath(); c.ellipse(120, 190, 13, 5, 0, 0, 7); c.fill();
  }), 0, 0, 0.02);
  p.hot('poster', bill.group);
  // The counter.
  const counter = p.kit(p.x(176), 0, 0.15);
  counter.box(3.3, 0.86, 0.6, paint(0x8c241e, { pattern: 'siding', u: 1, v: 1 }), 0, 0.43, 0);
  counter.box(3.45, 0.06, 0.75, steel(0xd6d3cc), 0, 0.89, 0);
  for (let i = -6; i <= 6; i++) counter.box(0.05, 0.8, 0.02, paint(0xd9b24a), i * 0.25, 0.43, 0.305);
  counter.box(0.3, 0.22, 0.24, paint(0x39424a, { rough: 0.4 }), -0.1, 1.03, -0.06).visible = false;
  p.seat('clerk', -0.62, 0.72, 1.12);
  const menu = p.sign('menu', [['HOT DOGS', 34, '#ffd84a'], ['WARM ICE', 34, '#f4efe0'], ['THE SPECIAL', 26, '#e2725a']], '#15100e', 2.0, 0.78, p.x(180), 2.42, -0.5, false, 0.55);
  menu.userData.id = 'menu';
  const cups = p.kit(p.x(132), 0.92, 0.12);
  cups.box(0.34, 0.5, 0.32, paint(0x6fb0c4, { rough: 0.3 }), 0, 0.42, -0.06);
  cups.sheet(0.3, 0.16, poster(120, 64, lettering([['SNO', 50, '#1d5a86']], '#eaf4f8')), 0, 0.55, 0.105);
  for (let i = 0; i < 4; i++) cups.tube(0.075, 0.13, paint(0xf2f0ea, { rough: 1 }), -0.09 + (i % 2) * 0.18, 0.07 + Math.floor(i / 2) * 0.045, 0.1, '', 0.055);
  p.hot('cups', cups.group);
  p.zone('cups', 0.15, 0.3);
  const pop = p.kit(p.x(216), 0.92, 0.1);
  pop.box(0.62, 0.16, 0.5, paint(0xb3221c, { rough: 0.35 }), 0, 0.08, 0);
  pop.box(0.62, 0.14, 0.5, paint(0xb3221c, { rough: 0.35 }), 0, 0.98, 0);
  pop.box(0.58, 0.75, 0.46, paint(0xfff1c0, { pattern: 'plain', opacity: 0.16, rough: 0.05 }), 0, 0.53, 0);
  for (let i = 0; i < 60; i++) pop.ball(0.036, paint(i % 5 ? 0xfff0c2 : 0xecc04e, { rough: 1 }), ((i * 37) % 50) / 100 - 0.25, 0.2 + ((i * 13) % 10) * 0.018 * (1 - Math.abs(((i * 37) % 50) / 50 - 0.5)), ((i * 53) % 36) / 100 - 0.18);
  pop.tube(0.12, 0.1, steel(), 0.06, 0.78, 0, '', 0.14);
  pop.sheet(0.5, 0.12, poster(200, 48, lettering([['POPCORN', 44, '#ffe08a']], '#b3221c'), 0.5), 0, 0.98, 0.255);
  // It blinks. Not when you're sure.
  const looks = [-0.09, 0.07].map((x) => pop.put(eye(0.035), x, 0.4, 0.2));
  p.always((t) => { const seen = Math.sin(t * 0.7) > 0.55 && Math.sin(t * 2.1) > -0.8; for (const e of looks) e.visible = seen; });
  p.hot('popcorn', pop.group);
  p.lamp(0xffd070, 1.6, 3, p.x(216), 1.75, 0.6);
  // The cabinet.
  const cab = p.kit(p.x(280), 0, -0.85);
  const tin = paint(0x9aa39c, { rough: 0.5, metal: 0.3 });
  cab.box(1.3, 0.05, 0.8, tin, 0, 1.88, 0); cab.box(1.3, 0.05, 0.8, tin, 0, 0.05, 0);
  for (const x of [-0.63, 0.63]) cab.box(0.05, 1.85, 0.8, tin, x, 0.96, 0);
  cab.box(1.3, 1.85, 0.04, paint(0x1d1f1e), 0, 0.96, -0.38);
  for (const y of [0.65, 1.22]) cab.box(1.22, 0.03, 0.72, tin, 0, y, 0);
  cab.box(0.2, 0.18, 0.2, paint(0x7a5630, { pattern: 'plain' }), -0.35, 0.76, 0.1);
  const doors = [-1, 1].map((side) => {
    const d = cab.kit(side * 0.65, 0.96, 0.4);
    d.box(0.64, 1.84, 0.03, tin, -side * 0.32, 0, 0);
    d.sheet(0.4, 0.2, poster(120, 60, lettering([[side < 0 ? 'SUP' : 'PLY', 52, '#23261f']], '#aeb5ac')), -side * 0.32, 0.55, 0.018);
    d.box(0.03, 0.2, 0.04, steel(0x4a4a4a), -side * 0.57, 0, 0.03);
    return [d.group, side] as const;
  });
  p.hot('cabinet', cab.group);
  p.on('cabinet', (s) => { for (const [d, side] of doors) d.rotation.y = s === 1 ? side * 2.1 : 0; });
  p.loose(['pickles', 'sardines', 'marshmallows', 'licorice'], p.x(284), 1.24, -0.6, 1.25);
  // Behind you: a few tables, and three old friends in cardboard.
  for (const x of [-2.6, 0.4, 3]) {
    p.tube(0.42, 0.04, paint(0xc9c2b4, { rough: 0.3 }), x, 0.74, 5);
    p.tube(0.04, 0.74, steel(), x, 0.37, 5);
    for (const s of [-0.65, 0.65]) p.tube(0.17, 0.05, paint(0x8c241e, { rough: 0.4 }), x + s, 0.45, 5);
  }
  p.sign(null, [["LET'S ALL", 40, '#ffd84a'], ['STAY IN THE LOBBY', 46, '#f4efe0'], ['FOREVER', 40, '#e2483a']], '#3a1410', 2.8, 0.7, 0, 2.2, 6.08, false, 0.3).rotation.y = Math.PI;
  const tube = p.box(1.6, 0.06, 0.14, glow(0xfff2d8, 2), 0, 2.82, 2.2);
  const light = p.lamp(0xffe6c0, 14, 9, 0, 2.6, 2.2);
  p.flicker(light, tube.material as THREE.MeshStandardMaterial, 0.8);
  p.spots = [[-3.9, 0, 5.5], [3.9, 0, 5.5], [-1.2, 0, 5.1], [1.4, 0, 4.7]];
  return p;
}
/** A door with a sign, at the left of a room. */
function exit(p: Place, id: string, word: string, z: number, color = 0x3b4a56): void {
  const d = p.kit(p.x(28), 0, z);
  d.box(1.12, 2.16, 0.1, paint(0x2a211a), 0, 1.08, 0);
  d.box(0.94, 2.02, 0.1, paint(color, { rough: 0.6 }), 0, 1.02, 0.02);
  d.box(0.56, 0.6, 0.11, paint(0x0c1430, { pattern: 'plain', rough: 0.05 }), 0, 1.45, 0.02);
  d.ball(0.045, steel(0xc9a050), 0.36, 0.98, 0.11);
  d.sheet(0.5, 0.2, poster(150, 60, lettering([[word, 52, '#ffdf6b']], '#5a1410'), 0.9), 0, 2.32, 0.08);
  p.hot(id, d.group);
}

// ---- The restroom ----

function restroom(room: Room): Place {
  const p = new Place(room, 'RESTROOM');
  p.fog = [0x0c1412, 0.05];
  p.sky = [0xb8d8c8, 0x26302a, 0.3];
  p.walls(2.7, 5.4, paint(0x9fb3a4, { pattern: 'tile', u: 8, v: 3, rough: 0.35 }), paint(0x7f8a84, { pattern: 'tile', u: 8, v: 6, rough: 0.25 }), paint(0x6d726c, { pattern: 'grime', u: 3, v: 2 }));
  exit(p, 'restroomOut', 'OUT', 0.02, 0x5f9a9c);
  const glass = p.kit(p.x(84), 1.55, 0.03);
  p.mirror = { glass: glass.sheet(0.86, 1.0, new THREE.MeshBasicMaterial({ color: 0xa8c4be }), 0, 0, 0), from: [p.x(84), 1.5, 0.1], fov: 40 };
  for (const y of [-0.52, 0.52]) glass.box(0.96, 0.05, 0.05, steel(), 0, y, 0);
  for (const x of [-0.46, 0.46]) glass.box(0.05, 1.0, 0.05, steel(), x, 0, 0);
  p.hot('mirror', glass.group);
  const sink = p.kit(p.x(84), 0, 0.26);
  sink.box(0.72, 0.18, 0.5, paint(0xe6e8e2, { rough: 0.2 }), 0, 0.82, 0);
  sink.box(0.52, 0.02, 0.32, paint(0x2b2f2c, { rough: 0.2 }), 0, 0.912, 0.02);
  sink.tube(0.05, 0.75, paint(0xc9ccc6), 0, 0.38, -0.05);
  sink.bar(0.02, steel(), [0, 0.9, -0.2], [0, 1.02, -0.14]);
  sink.bar(0.02, steel(), [0, 1.02, -0.14], [0, 0.99, 0]);
  p.hot('sink', sink.group);
  const drop = p.ball(0.012, paint(0x9fd4e0, { pattern: 'plain', rough: 0.05 }), p.x(84), 0.98, 0.26);
  p.always((t) => { const f = (t * 0.7) % 1; drop.position.y = 0.98 - Math.min(0.07, f * f * 1.2); drop.visible = f < 0.3; });
  const dry = p.kit(p.x(136), 1.28, 0.14);
  dry.box(0.42, 0.5, 0.26, paint(0xe6e2d6, { rough: 0.25 }), 0, 0, 0);
  dry.tube(0.055, 0.03, steel(0xb3221c), 0, 0.05, 0.14, 'z');
  dry.tube(0.07, 0.1, steel(), 0, -0.26, 0.05);
  p.hot('dryer', dry.group);
  // The stalls.
  const blue = paint(0x3c4f86, { rough: 0.5, pattern: 'grime' });
  for (const x of [168, 240, 312]) p.box(0.06, 1.9, 1.3, blue, p.x(x), 1.15, 0.62);
  p.box(4.2, 0.08, 0.08, steel(), p.x(240), 2.12, 1.25);
  const taken = p.kit(p.x(204), 0, 1.25);
  taken.box(1.92, 1.72, 0.05, blue, 0, 1.18, 0);
  taken.tube(0.03, 0.05, steel(), 0.75, 1.1, 0.04, 'z');
  p.hot('stall', taken.group);
  const scratch = p.kit(p.x(204), 1.45, 1.281);
  scratch.sheet(1.2, 0.62, poster(360, 186, lettering([['WRAP UR', 66, '#dfe6ff'], ['MUMMY', 80, '#dfe6ff']], '#3c4f86', 'Special Elite')), 0, 0.12, 0);
  p.hot('graffiti', scratch.group);
  const nope = p.kit(p.x(276), 0, 1.25);
  nope.box(1.92, 1.72, 0.05, blue, 0, 1.18, 0);
  nope.sheet(0.9, 0.42, poster(270, 126, lettering([['NOPE', 110, '#16120a']], '#e5bd3a')), 0, 1.35, 0.03).rotation.z = -0.05;
  p.hot('otherStall', nope.group);
  // Now and then the door that isn't locked isn't quite shut.
  p.always((t) => { nope.group.position.z = 1.25 + Math.max(0, Math.sin(t * 0.23) - 0.93) * 0.7; });
  p.box(2, 0.02, 1.2, paint(0x050608), p.x(276), 0.012, 0.6);
  p.seat('stallMan', 0.85, 0.02);
  p.box(1.1, 0.02, 0.7, paint(0x5f8c96, { pattern: 'plain', rough: 0.02, opacity: 0.6 }), p.x(114), 0.012, 1.8);
  for (let i = 0; i < 4; i++) { p.box(0.5, 0.75, 0.32, paint(0xdfe2da, { rough: 0.2 }), -2.8 + i * 1.1, 0.95, 5.2); }
  const tube = p.box(1.4, 0.05, 0.12, glow(0xd8ffe8, 2), 0.3, 2.64, 2);
  p.flicker(p.lamp(0xc8f0d8, 9, 8, 0.3, 2.4, 2), tube.material as THREE.MeshStandardMaterial, 1);
  p.spots = [[-3.8, 0, 4.7], [3.9, 0, 4.7], [1.6, 0, 4.6], [-1, 0, 4.4]];
  return p;
}

// ---- The projection booth ----

function booth(room: Room): Place {
  const p = new Place(room, 'PROJECTION');
  p.fog = [0x0d0805, 0.05];
  p.sky = [0xc99a60, 0x1c1008, 0.24];
  p.walls(2.6, 4.8, paint(0x6b5138, { pattern: 'brick', u: 6, v: 2 }), paint(0x7a5632, { pattern: 'wood', u: 5, v: 3 }), paint(0x3a2e24, { pattern: 'wood', u: 4, v: 2 }));
  const hatch = p.kit(p.x(32), 0, 0.9);
  hatch.box(1.05, 0.03, 0.9, paint(0x050404, { pattern: 'plain' }), 0, 0.02, 0);
  hatch.box(1.15, 0.08, 0.1, paint(0x4a3420), 0, 0.04, 0.48);
  hatch.box(1.05, 0.9, 0.06, paint(0x6a4a2c, { pattern: 'wood' }), 0, 0.5, -0.5).rotation.x = -0.25;
  for (const x of [-0.22, 0.22]) hatch.tube(0.025, 0.95, steel(), x, 0.45, 0.1);
  for (const y of [0.2, 0.5, 0.8]) hatch.tube(0.018, 0.44, steel(), 0, y, 0.1, 'x');
  p.hot('hatch', hatch.group);
  const shelf = p.kit(p.x(112), 1.7, 0.2);
  for (const y of [-0.42, 0.42]) shelf.box(2.5, 0.05, 0.36, paint(0x54606a, { rough: 0.5 }), 0, y, 0);
  for (const [x, c, n] of [[-0.95, 0xb3221c, '1'], [-0.4, 0x4f9db0, '2'], [0.8, 0x4f7f3a, '4']] as const) {
    shelf.tube(0.29, 0.07, steel(c), x, -0.1, 0, 'z', 0.29, 28);
    for (let i = 0; i < 5; i++) shelf.tube(0.06, 0.075, paint(0x0a0a0a), x + Math.sin(i * 1.257) * 0.16, -0.1 + Math.cos(i * 1.257) * 0.16, 0, 'z');
    shelf.sheet(0.16, 0.16, poster(64, 64, lettering([[n, 60, '#14100c']], '#e8dfc4')), x, 0.3, 0.19);
  }
  shelf.sheet(0.16, 0.16, poster(64, 64, lettering([['3', 60, '#b3221c']], '#e8dfc4')), 0.2, 0.3, 0.19);
  p.hot('shelf', shelf.group);
  p.zone('shelf', 0.2, 0.3);
  const seven = shelf.kit(1.15, -0.1, -0.05);
  seven.tube(0.24, 0.06, paint(0xf4f2ec, { glow: 0.08 }), 0, 0, 0, 'z');
  p.always((_, w) => { seven.group.visible = w.state.flags.tookSeven === false; });
  const note = p.kit(p.x(88), 1.02, 0.03);
  note.sheet(0.4, 0.5, poster(200, 250, lettering([['DO NOT', 40, '#b3221c'], ['run the', 30, '#222'], ['OTHER ONE', 40, '#222'], ['- mgmt', 24, '#222']], '#efe3b8', 'Special Elite')), 0, 0, 0).rotation.z = 0.05;
  note.ball(0.018, steel(0xb3221c), 0, 0.21, 0.01);
  p.hot('note', note.group);
  p.zone('note', 0.05, 0.1);
  // The machine.
  const m = p.kit(p.x(216), 0, 0.95);
  const gray = paint(0x8d9294, { rough: 0.42, metal: 0.4 });
  for (const x of [-0.42, 0.42]) for (const z of [-0.2, 0.2]) m.bar(0.03, paint(0x26282a), [x, 0.85, z], [x * 1.25, 0, z * 1.6]);
  m.box(1.15, 0.72, 0.56, gray, 0, 1.18, 0);
  m.box(1.0, 0.04, 0.02, paint(0xb3221c), 0, 1.42, 0.285);
  for (const [x, c] of [[0.12, 0xff3a2a], [0.24, 0x5aff6a]] as const) m.ball(0.026, glow(c, 1.6), x, 1.32, 0.29);
  m.box(0.05, 0.22, 0.05, steel(), 0.42, 1.12, 0.32).rotation.z = 0.4;
  m.tube(0.11, 0.34, steel(), 0.72, 1.2, 0, 'x');
  m.tube(0.095, 0.02, paint(0xbfe0ff, { pattern: 'plain', rough: 0.03 }), 0.9, 1.2, 0, 'x');
  m.bar(0.03, paint(0x26282a), [-0.3, 1.5, 0], [-0.36, 1.95, 0]);
  m.bar(0.03, paint(0x26282a), [0.3, 1.5, 0], [0.36, 1.95, 0]);
  const reelAt = (color: number, x: number) => {
    const r = m.kit(x, 2.02, 0);
    r.tube(0.36, 0.07, steel(color), 0, 0, 0, 'z', 0.36, 30);
    for (let i = 0; i < 5; i++) r.tube(0.075, 0.075, paint(0x0a0a0a), Math.sin(i * 1.257) * 0.2, Math.cos(i * 1.257) * 0.2, 0, 'z');
    return r.group;
  };
  const take = reelAt(0x9a9ea0, 0.36);
  const on = reelAt(0x4f9db0, -0.36);
  const white = reelAt(0xf6f4ee, -0.36);
  p.hot('projector', m.group);
  p.on('reelOn', (s) => { on.visible = s === 1; });
  p.on('sevenOn', (s) => { white.visible = s === 1; });
  if (!room.objects.some((o) => o.id === 'sevenOn')) white.visible = false;
  const house = m.box(0.42, 0.34, 0.03, paint(0x0a0806, { pattern: 'plain' }), -0.26, 1.18, 0.285);
  const lamp = m.kit(-0.26, 1.06, 0.33);
  lamp.ball(0.1, glow(0xf4ff90, 1.6), 0, 0.1, 0);
  const warm = p.lamp(0xf0ff90, 0, 4, p.x(200), 1.3, 1.6);
  p.on('lamp', (s) => { lamp.group.visible = s === 1; warm.intensity = s === 1 ? 2.2 : 0; house.visible = true; });
  const ray = p.solid(new THREE.CylinderGeometry(0.9, 0.09, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffeeb0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), p.x(216) + 2.4, 1.2, 0.95);
  ray.rotation.z = -Math.PI / 2;
  ray.castShadow = ray.receiveShadow = false;
  let turning = false;
  p.on('beam', (s) => { ray.visible = turning = s === 1; });
  p.always((t, w) => {
    const spin = turning || w.state.flags.sevenRunning;
    if (spin) for (const r of [take, on, white]) r.rotation.z = -t * 3;
  });
  // The gauge that only matters once.
  if (room.objects.some((o) => o.id === 'gauge')) {
    const dial = p.kit(p.x(216), 1.17, 1.25);
    dial.tube(0.095, 0.02, paint(0xf4efe0, { glow: 0.15 }), 0, 0, 0, 'z');
    dial.ring(0.095, 0.012, steel(), 0, 0, 0.01);
    dial.box(0.012, 0.05, 0.004, paint(0xc02018), 0.06, 0.045, 0.014).rotation.z = -0.9;
    const hand = dial.kit(0, 0, 0.018);
    hand.box(0.01, 0.08, 0.004, paint(0x101010), 0, 0.035, 0);
    let aim = 2;
    p.on('gauge', (s) => { aim = [2, 2, 0.6, -0.7, -1.9][s] ?? 2; });
    p.always((t) => { hand.group.rotation.z += (aim + Math.sin(t * 19) * 0.03 - hand.group.rotation.z) * 0.06; });
    p.hot('gauge', dial.group);
    p.zone('gauge', 1.28, 0.1);
  }
  const win = p.kit(p.x(288), 1.7, 0.03);
  win.box(1.3, 1.1, 0.06, paint(0x2a211a), 0, 0, 0);
  win.sheet(1.12, 0.92, new THREE.MeshBasicMaterial({ map: starry(), color: 0xb8c4ff }), 0, 0, 0.035);
  win.box(0.6, 0.34, 0.01, paint(0x17141c), 0.1, 0.02, 0.05);
  win.box(0.04, 0.92, 0.04, paint(0x2a211a), 0, 0, 0.05);
  p.hot('boothWindow', win.group);
  p.tube(0.12, 0.1, paint(0x1c4a34), 0.9, 2.3, 2.6, '', 0.04);
  p.flicker(p.lamp(0xffb060, 4.5, 6, 0.9, 2.1, 2.6), null, 0.5);
  for (let i = 0; i < 7; i++) p.tube(0.3, 0.05, steel([0x6b6f72, 0x8a2f26, 0x3c6a74][i % 3]), 3.2, 0.03 + i * 0.055, 4.1);
  p.box(1.6, 1.1, 0.5, paint(0x5c4327, { pattern: 'wood' }), -2.6, 0.55, 4.4);
  p.spots = [[-3.9, 0, 4.1], [3.9, 0, 3.6], [-1.1, 0, 4.3], [0.8, 0, 4.2]];
  return p;
}

// ---- The playground ----

function playground(room: Room): Place {
  const p = new Place(room, 'PLAYGROUND');
  p.night(paint(0x3c5230, { pattern: 'gravel', u: 50, v: 50, bump: 2.5, rough: 1 }));
  p.fog = [0x070b10, 0.045];
  p.fence(0, 480, -3);
  p.sign('lotPath', [['< LOT', 64, '#f2ead0']], '#2f4a3a', 0.95, 0.42, p.x(20), 1.25, 0);
  p.zone('lotPath', 0, 0.5);
  const red = paint(0xa8332a, { rough: 0.45 });
  const sw = p.kit(p.x(120), 0, -0.8);
  for (const x of [-1.75, 1.75]) for (const z of [-0.8, 0.8]) sw.bar(0.045, red, [x, 2.2, 0], [x * 1.08, 0, z]);
  sw.tube(0.05, 3.6, red, 0, 2.2, 0, 'x');
  const seats = [-0.8, 0.8].map((x) => {
    const s = sw.kit(x, 2.2, 0);
    for (const c of [-0.22, 0.22]) s.tube(0.01, 1.6, steel(), c, -0.8, 0);
    s.box(0.52, 0.04, 0.24, paint(0xc79a3a, { pattern: 'wood' }), 0, -1.6, 0);
    return s.group;
  });
  // One of them has company.
  p.always((t) => { seats[0].rotation.x = Math.sin(t * 1.9) * 0.05; seats[1].rotation.x = Math.sin(t * 1.55) * (0.24 + 0.1 * Math.sin(t * 0.13)); });
  p.hot('swings', sw.group);
  p.zone('swings', -0.8, 0.6);
  // The floodlight, on until somebody finds the breaker.
  const pole = p.kit(p.x(224), 0, -1.6);
  pole.tube(0.06, 3.3, steel(0x4b5054), 0, 1.65);
  pole.box(1.3, 0.06, 0.06, steel(0x4b5054), 0.6, 3.25, 0);
  pole.box(0.5, 0.34, 0.3, paint(0x24272a), 1.15, 3.1, 0.1);
  const pane = new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xfff0c0, emissiveIntensity: 3 });
  const bulb = pole.sheet(0.42, 0.26, pane, 1.15, 3.05, 0.27);
  bulb.rotation.x = 0.5;
  p.hot('floodlight', pole.group);
  p.zone('floodlight', -1.4, 0.5, 0.3);
  const flood = p.put(new THREE.SpotLight(0xffedc0, 90, 16, 0.75, 0.6, 1.6), p.x(264), 3.1, -1.1);
  flood.target.position.set(p.x(264), 0, 0.8);
  p.group.add(flood.target);
  p.on('darkness', (s) => { flood.intensity = s ? 0 : 90; pane.emissiveIntensity = s ? 0.02 : 3; });
  const flies = p.kit(p.x(268), 0, -0.5);
  const spark = glow(0xeaff70, 5);
  const dotsOf = Array.from({ length: 26 }, () => { const b = flies.ball(0.014, spark); b.castShadow = false; return b; });
  p.always((t) => dotsOf.forEach((b, i) => {
    b.position.set(Math.sin(t * 0.4 + i * 2.1) * 0.75, 1.25 + Math.sin(t * 0.6 + i * 1.3) * 0.5, Math.cos(t * 0.33 + i * 1.7) * 0.5);
    b.visible = Math.sin(t * 1.7 + i * 5) > -0.3;
  }));
  flies.lamp(0xdcff70, 1.4, 4, 0, 1.3, 0.3);
  p.hot('fireflies', flies.group);
  p.zone('fireflies', -0.4, 0.8);
  p.always((_, w) => { flies.group.visible = w.state.objects.darkness === 1 && inPlace(w.ix, w.state, 'fireflies') && w.state.objects.fireflies !== 0 && !w.state.flags.caught; });
  // Jolly Jim's slide. You go in at the back of his smile.
  const sl = p.kit(p.x(400), 0, -0.6);
  for (const z of [-0.22, 0.22]) sl.tube(0.035, 1.9, steel(0x6fb0b4), -1.02, 0.95, z);
  for (let y = 0.3; y < 1.9; y += 0.27) sl.tube(0.022, 0.44, steel(0x6fb0b4), -1.02, y, 0, 'z');
  const chute = sl.box(2.5, 0.05, 0.62, red, 0.15, 0.95, 0);
  chute.rotation.z = -0.75;
  for (const z of [-0.33, 0.33]) sl.box(2.5, 0.2, 0.04, red, 0.15, 1.02, z).rotation.z = -0.75;
  const jim = sl.kit(-0.82, 2.18, 0.1, 0.35);
  jim.ball(0.42, paint(0xf0ebe0, { rough: 0.4 }), 0, 0, 0, 1.05);
  for (const x of [-0.36, 0.36]) jim.ball(0.17, paint(0xd8862a, { rough: 1 }), x, 0.16, -0.05);
  jim.ball(0.075, paint(0xc8261e, { rough: 0.2 }), 0, -0.02, 0.42);
  for (const x of [-0.15, 0.15]) jim.put(eye(0.08, 0x3a78c2), x, 0.12, 0.34);
  jim.ball(0.24, paint(0x1a0405, { pattern: 'plain' }), 0, -0.2, 0.22, 0.55);
  for (let i = 0; i < 9; i++) jim.box(0.034, 0.05, 0.02, paint(0xfff8e6, { rough: 0.2 }), -0.16 + i * 0.04, -0.13 - Math.abs(i - 4) * 0.004, 0.42 - Math.abs(i - 4) * 0.012);
  jim.tube(0.14, 0.26, paint(0x3a78c2), 0, 0.5, 0, '', 0.02);
  p.hot('slide', sl.group);
  p.zone('slide', -0.6, 0.6);
  const back = p.sign('backPath', [['BACK', 74, '#14100c']], '#e8e2d0', 0.8, 0.42, p.x(462), 1.7, -0.7);
  back.userData.id = 'backPath';
  p.box(1.0, 2.1, 0.05, paint(0x04050a, { pattern: 'plain' }), p.x(462), 1.05, -1.3);
  p.zone('backPath', -0.8, 0.4);
  p.trees(16, -9, 40, 31);
  p.trees(26, 13, 46, 17);
  // A merry-go-round nobody is on. It turns anyway.
  const merry = p.kit(1.5, 0, 9.5);
  merry.tube(1.3, 0.08, paint(0x3f6f8c, { rough: 0.5 }), 0, 0.32, 0, '', 1.3, 24);
  for (let i = 0; i < 6; i++) merry.bar(0.025, steel(), [Math.sin(i * 1.047) * 1.15, 0.35, Math.cos(i * 1.047) * 1.15], [0, 1, 0]);
  p.always((t) => { merry.group.rotation.y = t * 0.22; });
  p.spots = [[-5.5, 0, 12], [1.5, 0.36, 9.5], [-3, 0, 7.2], [2, 0, 6.2]];
  p.cctv = { from: [-6, 4.6, 6.4], to: [0.6, 0.8, -0.8] };
  return p;
}

// ---- Behind the screen ----

function behind(room: Room): Place {
  const p = new Place(room, 'BEHIND SCREEN');
  p.night(gravel());
  p.fog = [0x05060c, 0.07];
  p.back = 3;
  const plank = paint(0x5a432c, { pattern: 'wood', u: 9, v: 2 });
  // The boards, with somebody missing from them.
  const [cx, w] = [p.x(200), 12];
  const shape = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, 6], [-w / 2, 6]].map(([a, b]) => new THREE.Vector2(a, b)));
  const gone = new THREE.Path();
  const outline: [number, number][] = [[-0.2, 0.55], [-0.04, 0.55], [0, 1.1], [0.04, 0.55], [0.2, 0.55], [0.26, 1.3], [0.24, 1.62], [0.58, 1.72], [0.56, 1.94], [0.2, 1.98], [0.1, 2.05], [0.19, 2.22], [0.12, 2.42], [-0.12, 2.42], [-0.19, 2.22], [-0.1, 2.05], [-0.2, 1.98], [-0.56, 1.94], [-0.58, 1.72], [-0.24, 1.62], [-0.26, 1.3]];
  outline.forEach(([a, b], i) => (i ? gone.lineTo(a, b) : gone.moveTo(a, b)));
  gone.closePath();
  shape.holes.push(gone);
  const g = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 9, uv.getY(i) / 4);
  p.solid(g, plank, cx, 0, -0.12);
  const glare = p.sheet(3, 4, new THREE.MeshBasicMaterial({ color: 0x24305c }), cx, 1.6, -0.9);
  glare.castShadow = false;
  const through = p.put(new THREE.SpotLight(0x9db4ff, 26, 9, 0.7, 0.5, 1.5), cx, 2.4, -2.2);
  through.target.position.set(cx - 0.3, 0.6, 2.4);
  p.group.add(through.target);
  p.on('screen', (s) => { (glare.material as THREE.MeshBasicMaterial).color.set(s ? 0xffe2a8 : 0x24305c); through.color.set(s ? 0xffdc98 : 0x9db4ff); through.intensity = s ? 70 : 26; });
  p.zone('hole', 0, 0.2);
  for (const x of [-4.2, -1.4, 3.1]) p.box(0.24, 6, 0.3, paint(0x2e2a28, { pattern: 'wood' }), x, 3, 0.1);
  p.bar(0.07, paint(0x2e2a28), [-4, 5, 0.2], [-1.4, 0.1, 0.3]);
  p.box(1.0, 2.2, 0.06, paint(0x0a0f24, { pattern: 'plain' }), p.x(16), 1.1, 0.05);
  p.sign('playPath', [['OUT', 74, '#f2ead0']], '#2f4a3a', 0.7, 0.36, p.x(18), 2.0, 0.2, false);
  p.zone('playPath', 0.15, 0.2);
  // The breaker box.
  const box = p.kit(p.x(96), 1.45, 0.16);
  const tin = paint(0x7fa39c, { rough: 0.45, metal: 0.35 });
  box.box(0.95, 1.15, 0.22, tin, 0, 0, 0);
  const guts = box.kit(0, 0, 0.115);
  guts.box(0.84, 1.04, 0.01, paint(0x15171a), 0, 0, 0);
  for (const [x, t] of [[-0.21, 'PLAY'], [0.21, 'BOOTH']] as const) guts.sheet(0.34, 0.16, poster(130, 62, lettering([[t, 50, '#14100c']], '#efe9d6', 'Special Elite')), x, 0.36, 0.008);
  const lever = guts.kit(-0.21, 0, 0.02);
  lever.box(0.16, 0.42, 0.03, paint(0x2b2e31), 0, 0, 0);
  const grip = lever.box(0.09, 0.2, 0.09, paint(0xc02a22, { rough: 0.3 }), 0, 0.1, 0.05);
  p.on('playSwitch', (s) => { grip.position.y = s ? -0.1 : 0.1; });
  const socket = guts.kit(0.21, -0.02, 0.02);
  socket.box(0.16, 0.42, 0.03, paint(0x2b2e31), 0, 0, 0);
  for (const y of [-0.13, 0.13]) socket.box(0.08, 0.05, 0.07, steel(0xd9b35a), 0, y, 0.04);
  const fuse = socket.kit(0, -0.14, 0.09);
  fuse.group.add(thing('fuse'));
  fuse.group.scale.setScalar(1.35);
  p.on('fuseSocket', (s) => { fuse.group.visible = s === 1; });
  const lid = box.kit(-0.48, 0, 0.13);
  lid.box(0.96, 1.16, 0.03, tin, 0.48, 0, 0);
  lid.sheet(0.5, 0.5, poster(150, 150, lettering([['!', 84, '#14100c'], ['ZAP', 54, '#b3221c']], '#e5bd3a')), 0.48, 0.1, 0.018);
  p.hot('breakers', box.group);
  p.zone('playSwitch', 0.32, 0.12);
  p.zone('fuseSocket', 0.32, 0.12);
  p.on('breakers', (s) => { lid.group.rotation.y = s === 1 ? -2.3 : 0; guts.group.visible = s === 1; });
  p.bar(0.025, paint(0x9a1f18), [p.x(96) + 0.2, 2, 0.12], [p.x(96) + 0.6, 5.5, 0.1]);
  // The crate. Somebody is home.
  const crate = p.kit(p.x(284), 0, 0.6);
  const wood = paint(0x8a6236, { pattern: 'wood', u: 1, v: 1 });
  for (const y of [0.1, 0.72]) crate.box(1.5, 0.2, 0.9, wood, 0, y, 0);
  for (const x of [-0.66, 0.66]) crate.box(0.18, 0.86, 0.94, wood, x, 0.43, 0);
  crate.box(1.3, 0.8, 0.05, paint(0x030303, { pattern: 'plain' }), 0, 0.42, 0.1);
  const home = [-0.12, 0.12].map((x) => crate.put(eye(0.055, 0xd8a020, 0.7), x, 0.42, 0.26));
  p.always((t) => { const shut = Math.sin(t * 0.9) > 0.97 || Math.sin(t * 2.3 + 1) > 0.985; for (const e of home) e.scale.y = shut ? 0.004 : 0.055; });
  p.hot('crate', crate.group);
  p.zone('crate', 0.7, 0.8);
  p.trees(24, 11, 30, 41);
  p.spots = [[-3.5, 0, 10], [4, 0, 8], [-1.8, 0, 5.8], [1.2, 0, 5.2]];
  p.cctv = { from: [4.3, 3.4, 5], to: [-0.7, 0.9, 0.2] };
  return p;
}

// ---- Inside the film ----

function tomb(room: Room): Place {
  const p = new Place(room, 'REEL THREE');
  p.mono = 1;
  p.fog = [0x181818, 0.035];
  p.sky = [0xffffff, 0x777777, 0.5];
  p.walls(3.2, 6, paint(0x9c9484, { pattern: 'brick', u: 6, v: 3 }), paint(0xa89c84, { pattern: 'gravel', u: 8, v: 5 }), paint(0x6a6458, { pattern: 'brick', u: 4, v: 3 }));
  for (const x of [70, 258]) {
    p.tube(0.3, 3.2, paint(0xb8b0a0, { pattern: 'siding', u: 8, v: 1 }), p.x(x), 1.6, 0.35);
    for (const y of [0.15, 3.05]) p.box(0.85, 0.3, 0.85, paint(0xc8c0b0), p.x(x), y, 0.35);
  }
  const glyphs = p.kit(p.x(164), 2.05, 0.03);
  glyphs.box(4.0, 1.3, 0.05, paint(0x8a8272), 0, 0, 0);
  glyphs.sheet(3.8, 1.12, poster(912, 269, (c, w, h) => {
    c.fillStyle = '#c9c0ac'; c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = '#2a251c'; c.lineWidth = 9;
    c.beginPath(); c.ellipse(90, 110, 52, 28, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(90, 110, 13, 0, 7); c.fill();
    c.beginPath(); c.ellipse(265, 125, 48, 26, 0.3, 0, 7); c.fill(); c.beginPath(); c.arc(312, 86, 19, 0, 7); c.fill(); c.fillRect(250, 145, 8, 45); c.fillRect(275, 145, 8, 45);
    c.beginPath(); c.arc(445, 115, 48, 0, 7); c.stroke(); c.fillRect(441, 80, 8, 70);
    c.beginPath(); c.arc(630, 115, 50, 0, 7); c.stroke(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(630 + Math.sin(i * 1.257) * 27, 115 + Math.cos(i * 1.257) * 27, 9, 0, 7); c.fill(); }
    for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x < 120; x += 4) c.lineTo(760 + x, 85 + k * 32 + Math.sin(x / 7) * 9); c.stroke(); }
    for (let i = 0; i < 26; i++) c.fillRect(50 + i * 32, 218 + (i % 3) * 8, 17, 7);
  }), 0, 0, 0.03);
  p.hot('hieroglyphs', glyphs.group);
  const torch = p.kit(p.x(40), 1.35, 0.25);
  torch.bar(0.04, paint(0x3a3226), [0, -0.3, 0], [0, 0.18, 0.1]);
  torch.tube(0.08, 0.12, steel(), 0, 0.22, 0.11, '', 0.11);
  const flame = torch.ball(0.1, glow(0xffffff, 3), 0, 0.42, 0.12, 2);
  const fire = p.lamp(0xffffff, 10, 9, p.x(40), 1.95, 0.75);
  p.always((t) => { const n = 1 + Math.sin(t * 11) * 0.12 + Math.sin(t * 23) * 0.09; fire.intensity = 10 * n; flame.scale.set(1, 2 * n, 1); });
  p.hot('torch', torch.group);
  p.zone('torch', 0.3, 0.3);
  const coffin = p.kit(p.x(164), 0, 0.55);
  const stone = paint(0xb8ae98, { pattern: 'grime' });
  coffin.box(3.3, 0.8, 0.12, stone, 0, 0.45, 0.42); coffin.box(3.3, 0.8, 0.12, stone, 0, 0.45, -0.42);
  for (const x of [-1.6, 1.6]) coffin.box(0.12, 0.8, 0.9, stone, x, 0.45, 0);
  coffin.box(3.2, 0.1, 0.8, paint(0x0a0a0a), 0, 0.3, 0);
  for (let i = 0; i < 9; i++) coffin.box(0.16, 0.42, 0.03, paint(0x4a4436), -1.36 + i * 0.34, 0.45, 0.49);
  const lid = coffin.kit(0, 0.95, 0);
  lid.box(3.4, 0.16, 1.05, stone, 0, 0, 0);
  lid.solid(new THREE.CapsuleGeometry(0.3, 1.7, 6, 16), paint(0xd8ceb4), 0.2, 0.08, 0).rotation.z = Math.PI / 2;
  lid.ball(0.26, paint(0xd8ceb4), -1.2, 0.14, 0);
  p.on('sarcophagus', (s) => { lid.group.visible = s === 1; });
  p.hot('sarcophagus', coffin.group);
  // Where the wall stops, there's a row of people eating popcorn.
  const out = p.kit(p.x(302), 0, 0.4);
  out.sheet(1.2, 2.5, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 1.35, -0.3).rotation.y = -0.35;
  for (const [x, y] of [[-0.35, 0.55], [0.05, 0.42], [0.4, 0.6]]) { out.ball(0.15, paint(0x060606), x, y + 0.42, 0.1, 1.15); out.ball(0.27, paint(0x060606), x, y, 0.1, 1); }
  p.hot('audience', out.group);
  p.lamp(0xffffff, 7, 8, p.x(296), 1.6, 1.3);
  p.box(1.7, 1.5, 0.8, stone, -2.8, 0.75, 5.3);
  for (const x of [0, 1.6, 3.2]) { p.tube(0.25, 0.7, paint(0xa89c84), x, 0.35, 5.3, '', 0.16); p.ball(0.18, paint(0x8a8272), x, 0.78, 5.3); }
  p.spots = [[-4, 0, 5.3], [3.9, 0, 5.2], [-1.4, 0, 5.2], [1.1, 0, 4.9]];
  return p;
}

// ---- Places that only exist once a night has gone wrong ----

const nowhere = (room: Room): Place => {
  const p = new Place(room, '- - - -');
  p.fog = [0x000000, 0.4];
  p.sky = [0, 0, 0];
  return p;
};
const everywhere = (room: Room): Place => {
  const p = nowhere(room);
  p.fog = [0xffffff, 1];
  p.bleach = 6;
  return p;
};

function eyes(room: Room): Place {
  const p = nowhere(room);
  p.fog = [0x000000, 0.02];
  p.label = 'CRATE';
  const r = dice(77);
  const pairs = Array.from({ length: 64 }, (_, i) => {
    const far = i ? 1.2 + r() * 3.4 : 1.7;
    const a = i ? (r() - 0.5) * 1.9 : 0;
    const k = p.kit(Math.sin(a) * far, i ? 0.3 + r() * 2.1 : 1.25, 3 - Math.cos(a) * far);
    const size = i ? 0.03 + r() * 0.05 : 0.08;
    const both = [-1, 1].map((s) => k.put(eye(size, 0xd8a020, 1.1), s * size * 1.5, 0, 0));
    const seed = r() * 9;
    p.always((t) => { for (const e of both) e.scale.y = Math.sin(t * 1.1 + seed) > 0.96 ? 0.004 : size; });
    return k.group;
  });
  p.on('moreEyes', (s) => pairs.forEach((g, i) => { g.visible = i < [1, 7, 22, 64][s]; }));
  return p;
}

function highway(room: Room): Place {
  const p = new Place(room, 'HIGHWAY 9');
  p.night(paint(0x1e2a1c, { pattern: 'gravel', u: 40, v: 40, rough: 1 }), 170);
  p.fog = [0x06070c, 0.03];
  const road = p.sheet(7, 160, asphalt(), 0, 0.02, -40);
  road.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 26; i++) p.sheet(0.18, 1.8, paint(0xd0a83e), 0, 0.03, 2 - i * 4).rotation.x = -Math.PI / 2;
  for (const x of [-9, 9]) for (let i = 0; i < 12; i++) p.tube(0.09, 6, paint(0x1a1512), x, 3, -i * 9);
  const car1 = p.kit(0, 0, -70);
  for (const x of [-0.75, 0.75]) car1.ball(0.17, glow(0xfff4d0, 7), x, 0.8, 0);
  car1.box(2.2, 1.7, 0.5, paint(0x020203, { pattern: 'plain' }), 0, 1.0, -0.4);
  const beam = car1.put(new THREE.PointLight(0xfff0cc, 0, 60, 1.2), 0, 1, 1.2);
  let want = -70;
  p.on('headlights', (s) => { want = [-90, -60, -22, -2.2][s]; car1.group.visible = s > 0; beam.intensity = s * 14; if (s < 2) car1.group.position.z = want; });
  p.always(() => { car1.group.position.z += (want - car1.group.position.z) * 0.02; });
  p.cctv = { from: [0.4, 1.4, 5], to: [0, 1.1, -20] };
  return p;
}

function bedroom(room: Room): Place {
  const p = new Place(room, 'YOUR ROOM');
  p.fog = [0x04060f, 0.06];
  p.sky = [0x4a5c9a, 0x0a0810, 0.45];
  p.walls(2.6, 5, paint(0x35406a, { pattern: 'cloth', u: 6, v: 3 }), paint(0x4a3826, { pattern: 'wood', u: 5, v: 3 }), paint(0x2c3048));
  const win = p.kit(-2.6, 1.6, 0.03);
  win.box(1.5, 1.5, 0.05, paint(0xd8d4c8), 0, 0, 0);
  win.sheet(1.3, 1.3, new THREE.MeshBasicMaterial({ map: starry() }), 0, 0, 0.03);
  for (const [w, h] of [[0.05, 1.3], [1.3, 0.05]]) win.box(w, h, 0.05, paint(0xd8d4c8), 0, 0, 0.03);
  const moon = p.put(new THREE.SpotLight(0x8fa8ff, 40, 9, 0.6, 0.6, 1.4), -2.8, 2.6, 0.2);
  moon.target.position.set(-0.4, 0, 3);
  p.group.add(moon.target);
  p.box(3, 0.06, 0.4, paint(0x6a4a2c, { pattern: 'wood' }), 0.9, 1.3, 0.2);
  [0x7d2a2a, 0x2a5a5c, 0x2f4a2c, 0xa04a2a, 0x3c3a6a].forEach((c, i) => p.box(0.11, 0.4 + (i % 3) * 0.05, 0.26, paint(c), -0.2 + i * 0.13, 1.55, 0.2));
  const post = speakerPost(p.kit(1.35, 0.35, 0.14));
  post.group.children[0].visible = false;
  p.bar(0.01, paint(0x111111), [1.35, 1.32, 0.2], [1.2, 0.7, 0.42]);
  const bead = post.ball(0.022, glow(0xff2a1a, 5), 0.07, 0.99, 0.16);
  const red = p.lamp(0xff3020, 0, 4, 1.4, 1.5, 0.7);
  p.on('speakerGlow', (s) => { bead.visible = s === 1; red.intensity = s ? 1.6 : 0; });
  p.box(2.2, 0.5, 1.6, paint(0x3f5490, { pattern: 'cloth', u: 3, v: 3 }), -2.9, 0.4, 1.8);
  p.ball(0.4, paint(0xd8dcea, { pattern: 'cloth' }), -3.6, 0.72, 1.4, 0.4);
  p.cctv = { from: [-1.6, 1.0, 3.5], to: [0.7, 1.3, 0] };
  return p;
}

function kitchen(room: Room): Place {
  const p = new Place(room, 'TWO TOWNS OVER');
  p.fog = [0x0c0804, 0.03];
  p.sky = [0xffd8a0, 0x2a1a0c, 0.35];
  p.walls(2.8, 5, paint(0xb08a52, { pattern: 'tile', u: 5, v: 2 }), paint(0x6a5636, { pattern: 'tile', u: 5, v: 4 }), paint(0x8a7a5a));
  const pane = new THREE.MeshBasicMaterial({ color: 0x18244c });
  p.box(2.1, 1.5, 0.08, paint(0x7a5630, { pattern: 'wood' }), 0, 1.75, 0.02);
  p.sheet(1.9, 1.3, pane, 0, 1.75, 0.07);
  for (const [w, h] of [[0.06, 1.3], [1.9, 0.06]]) p.box(w, h, 0.05, paint(0x7a5630), 0, 1.75, 0.09);
  p.box(2.3, 0.3, 0.08, paint(0xb3322a, { pattern: 'cloth', u: 4 }), 0, 2.38, 0.14);
  p.box(9, 0.9, 0.7, paint(0xd8c49a, { pattern: 'wood', u: 6 }), 0, 0.45, 0.35);
  p.box(9, 0.05, 0.76, steel(0xcfd0cc), 0, 0.92, 0.36);
  for (const x of [-2.7, 2.7]) p.box(1.9, 0.9, 0.4, paint(0xa87a42, { pattern: 'wood', u: 2 }), x, 2.15, 0.2);
  p.bar(0.02, steel(), [0, 0.94, 0.12], [0, 1.2, 0.2]);
  // Somebody washing up.
  p.ball(0.15, paint(0x5a3a22), 0.02, 1.56, 0.95, 1.15);
  p.solid(new THREE.CapsuleGeometry(0.22, 0.45, 6, 14), paint(0x8c3a30, { pattern: 'cloth', u: 3, v: 3 }), 0.02, 1.1, 0.95);
  p.box(0.4, 0.8, 0.26, paint(0x2f3c5c, { pattern: 'cloth' }), 0.02, 0.4, 0.95);
  p.lamp(0xffd090, 5, 6, 1.6, 2.4, 2);
  const outside = p.put(new THREE.SpotLight(0xffffff, 0, 14, 0.8, 0.5, 1), 0, 2, -1.5);
  outside.target.position.set(0, 1, 4);
  p.group.add(outside.target);
  let level = 0;
  p.on('kitchenLight', (s) => { level = s; });
  p.always(() => {
    p.bleach += ([0, 0.5, 1.6, 4][level] - p.bleach) * 0.02;
    pane.color.setHSL(0.63, 0.5 * Math.max(0, 1 - level), [0.17, 2, 4, 8][level]);
    outside.intensity = [0, 80, 200, 420][level];
  });
  p.cctv = { from: [0.3, 1.55, 4.2], to: [0, 1.45, 0] };
  return p;
}

/** The ride home. `extras` says who's in the mirror. */
function ride(room: Room): Place {
  const p = new Place(room, 'REAR VIEW');
  p.night(asphalt());
  p.fog = [0x05060c, 0.05];
  p.box(9, 0.5, 1.1, paint(0x5a2620, { rough: 0.5 }), 0, 0.72, 1.1);
  const wheel = p.kit(-0.75, 1.02, 1.9);
  wheel.ring(0.34, 0.03, paint(0x14100e, { rough: 0.3 }), 0, 0, 0);
  wheel.box(0.62, 0.05, 0.03, paint(0x14100e), 0, 0, 0);
  wheel.group.rotation.x = -0.35;
  for (const x of [0.25, 0.62]) p.tube(0.11, 0.03, glow(0xd8c48a, 0.35), x, 1.02, 1.66, 'z');
  for (const x of [-2.1, 2.1]) p.bar(0.09, paint(0x1a1010), [x, 0.8, 1.5], [x * 0.82, 2.5, 2.2]);
  p.box(5, 0.14, 0.6, paint(0x1a1010), 0, 2.45, 2.1);
  const lines = Array.from({ length: 9 }, () => p.sheet(0.16, 1.7, paint(0xd0a83e, { glow: 0.3 }), 0.9, 0.03, 0));
  p.always((t) => lines.forEach((l, i) => { l.rotation.x = -Math.PI / 2; l.position.z = -36 + ((i * 4 + t * 14) % 36); }));
  p.box(1.62, 0.58, 0.05, paint(0x0a0a0c, { rough: 0.3 }), 0.2, 2.02, 1.72);
  // The mirror, and whoever is in it: a back seat a little way behind the camera.
  p.mirror = { glass: p.sheet(1.5, 0.47, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.2, 2.02, 1.752), from: [0.2, 1.35, 9], to: [0.2, 1.22, 12], fov: 27 };
  p.box(4, 1.35, 0.4, paint(0x5a2620, { pattern: 'cloth', u: 3 }), 0.2, 0.68, 12.7);
  p.lamp(0xffb890, 6, 6, 0.2, 2.2, 10);
  p.extras = (w) => {
    const s = w.state.objects.mirrorGlass ?? 0;
    const kids = w.ix.game.actors.filter((a) => a.kid && !(a.id in w.state.lost)).map((a) => a.id);
    return [...kids, ...(s === 2 || (s === 1 && w.state.flags.lostOne) ? ['mummy'] : [])].map((id, i) => ({ id, at: [0.2 + (1.5 - i) * 0.62 - 0.1, 0, 12.2], turn: Math.PI }));
  };
  p.put(new THREE.SpotLight(0xfff0c8, 60, 26, 0.5, 0.7, 1.2), 0, 1, 0).target.position.set(0, 0, -12);
  p.lamp(0xffb070, 0.7, 3, 0.3, 1.3, 2.3);
  p.cctv = { from: [0.15, 1.72, 3.7], to: [0.1, 1.62, 0] };
  return p;
}

function title(room: Room): Place {
  const p = new Place(room, '');
  p.night(gravel());
  p.fog = [0x080a16, 0.02];
  p.box(10.4, 5.2, 0.4, paint(0x17141c), 0, 4.1, -9.3);
  for (const x of [-4, 0, 4]) p.box(0.35, 2, 0.35, paint(0x2b2119), x, 1, -9.4);
  p.sheet(10, 4.8, poster(1500, 720, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, w * 0.6);
    g.addColorStop(0, '#4a0f12'); g.addColorStop(1, '#0a0205');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [t, s, y, col] of [['DRIVE-IN', 270, 0.27, '#ffd84a'], ['of the', 100, 0.52, '#f4efe0'], ['DAMNED', 290, 0.76, '#e2382a']] as const) {
      c.font = `${s}px Creepster, Impact`; c.fillStyle = '#000'; c.fillText(t, w / 2 + 8, h * y + 9); c.fillStyle = col; c.fillText(t, w / 2, h * y);
    }
  }, 0.95), 0, 4.1, -9.07);
  p.lamp(0xff9a70, 60, 26, 0, 4, -4);
  for (let i = 0; i < 5; i++) { const k = p.kit(-7 + i * 3.5, 0, -1.5 + (i % 2) * 0.6, -Math.PI / 2); car(k, [0x39506e, 0x6b6a35, 0xa3392c, 0x2f5a48, 0x5d2f4a][i], { rider: true, long: 4 }); }
  p.trees(20, -22, 60, 5);
  p.cctv = { from: [0, 2.1, 6.4], to: [0, 3.0, -9] };
  return p;
}

const SETS: Record<string, (room: Room) => Place> = { lot, gate, snackBar, restroom, booth, playground, behind, tomb, dark: nowhere, white: everywhere, eyes, highway, bedroom, kitchen, ride, title };

/** Whether somebody has built a set for a room. */
export const staged = (id: string): boolean => id in SETS || /^glare\d$/.test(id);

/** Rooms with a camera on the monitor, laid out like the map on it: x and y in percent. */
export const CAMERAS: [id: string, x: number, y: number][] = [
  ['gate', 12, 62], ['booth', 34, 26], ['snackBar', 34, 50], ['restroom', 34, 80], ['lot', 57, 64], ['playground', 82, 50], ['behind', 82, 24], ['tomb', 58, 24],
];

/** Builds the set for a room. One nobody has built yet, from a mod say, hangs its flat picture in the dark. */
export function build(room: Room, find: (id: string) => Room): Place {
  const glare = /^glare(\d)$/.exec(room.id);
  if (glare) {
    // The lot again, with more and more light in it.
    const p = lot({ ...find('lot'), id: room.id });
    p.bleach = [0.7, 1.4, 2.4, 3.6][Number(glare[1]) - 1];
    p.cctv = { from: [p.x(752), 1.5, 4.5], to: [p.x(752), 3.6, -15] };
    return p;
  }
  const set = SETS[room.id];
  if (set) return set(room);
  const p = nowhere(room);
  const flat = painted(room.image[0].length, room.image.length, (c) => dots(c, room.image));
  flat.magFilter = THREE.NearestFilter;
  p.sheet(room.image[0].length * S, room.image.length * S, new THREE.MeshBasicMaterial({ map: flat, fog: false }), 0, 1.6, 0);
  for (const o of room.objects) p.zone(o.id, 0.05, 0.1);
  p.cctv = { from: [0, 1.6, 4.4], to: [0, 1.6, 0] };
  return p;
}
