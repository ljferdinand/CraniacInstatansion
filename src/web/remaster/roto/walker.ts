/**
 * Somebody in the picture. Follows where the game says they are, sixty times a second instead of fifteen, and picks what they're doing
 * from the traced recordings: a walk that goes exactly as far as they do, ways of standing around, and ways of talking with your hands.
 */
import type { Facing } from '../../../format/types.ts';
import type { Glow } from '../pixel/rooms/art.ts';
import { S } from '../pixel/paint.ts';
import { type Clip, type Points, between, frame, joined, lengthOf } from './bones.ts';
import type { Role } from './cast.ts';
import { Drape } from './drape.ts';
import { type Drawn, Figure, type Light, SHEET } from './figure.ts';
import type { Mood } from './head.ts';
import { blend, chance, cloud, rgb } from './ramps.ts';

/** Radians to the right of straight at us. */
const YAW: Record<Facing, number> = { S: 0.33, E: 1.08, W: -1.08, N: 2.79 };
/** Two of the points in a recording. */
const [HEAD, NOSE] = [13, 23];
const LEG = 44;
/** How high heads are, in pixels. */
const CROWN = 100;
/** Seconds one way of standing takes to become another. */
const BLEND = 0.28;
/** Nobody is drawn more often than this. Feet stay put in between, as they would on film. */
const FASTEST = 1 / 24;

export interface Talking {
  open: number;
  wide: number;
}
export interface Moment {
  /** In seconds. */
  t: number;
  dt: number;
  /** What the mouth is doing, or null when they aren't talking. */
  talk: Talking | null;
  /** What's being said, for hands to go with. */
  line: string | null;
  /** Where to look, in the room. */
  look: { x: number; y: number } | null;
  /** Just now doing something with their hands. */
  busy: boolean;
  /** How long each drawing may stay up, for machines that need the rest. */
  hold?: number;
  /** A foot came down. */
  onStep?: (x: number) => void;
}

const wrap = (a: number) => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;
const hex = (c: readonly number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const ease = (t: number) => t * t * (3 - 2 * t);
const mixes = new Map<string, Light>();
/** The light of a place, and of whatever lamp is nearest. In a few steps, so that colors change like drawings do. */
export function lightAt(light: Light, lamps: readonly Glow[] | undefined, x: number, side: number): Light {
  let [best, much] = [null as Glow | null, 0];
  for (const l of lamps ?? []) {
    const m = (l.power ?? 1) * Math.max(0, 1 - Math.abs(x - l.x) / l.r);
    if (m > much) [best, much] = [l, m];
  }
  const n = Math.round(Math.min(1, much) * 5);
  if (!best || !n) return light;
  const key = `${light.tint}${light.shade}${best.color}${n}${side}`;
  let c = mixes.get(key);
  if (!c) {
    const glow = blend(rgb(best.color), [255, 255, 255], 0.45);
    c = { ...light, tint: hex(blend(rgb(light.tint), glow, n * 0.15)), shade: hex(blend(rgb(light.shade ?? light.tint), glow, n * 0.05)), rim: hex(blend(rgb(light.rim), rgb(best.color), n * 0.16)), from: side };
    mixes.set(key, c);
  }
  return c;
}

let figure: Figure | null = null;
const dots = new Uint32Array(SHEET.w * SHEET.h);

export class Walker {
  x: number;
  y: number;
  private from: { x: number; y: number };
  private to: { x: number; y: number };
  private face: Facing;
  private yaw: number;
  private phase = 0;
  private going = false;
  /** What they were doing, while they start doing something else. */
  private key = '';
  private last: Points | null = null;
  private before: Points | null = null;
  private changed = -9;
  private since = 0;
  private drag = 0;
  private pull = 0;
  private turn = 0;
  private nod = 0;
  private reach = 0;
  private side = 1;
  private readonly who: number;
  private readonly canvas: HTMLCanvasElement | null;
  private drawn: Drawn | null = null;
  private drawnAt = -9;
  /** A cape, and how far its owner has gone since it was last drawn. */
  private readonly drape = new Drape();
  private gone = { x: 0, z: 0 };

  constructor(id: string, at: { x: number; y: number; face: Facing }) {
    this.x = at.x;
    this.y = at.y;
    this.from = this.to = { x: at.x, y: at.y };
    this.face = at.face;
    this.who = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 97, 7);
    this.yaw = YAW[at.face] * ((at.face === 'S' || at.face === 'N') && this.who % 2 ? -1 : 1);
    this.canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
    if (this.canvas) [this.canvas.width, this.canvas.height] = [SHEET.w, SHEET.h];
  }

  /** The game moved on by a tick. */
  tick(at: { x: number; y: number; face: Facing }): void {
    const jump = Math.abs(at.x - this.to.x) > 14 || Math.abs(at.y - this.to.y) > 9;
    this.from = jump ? { x: at.x, y: at.y } : this.to;
    this.to = { x: at.x, y: at.y };
    this.face = at.face;
    if (jump) this.yaw = this.aim();
  }
  /** Which way to end up. Facing us or the wall, people keep the side they came from. */
  private aim(): number {
    const y = YAW[this.face];
    return (this.face === 'S' || this.face === 'N') && this.yaw < 0 ? -y : y;
  }

  /** Where they are now, some way between the last two ticks. */
  move(part: number, m: Moment, role: Role | null): void {
    const [x, y] = [this.from.x + (this.to.x - this.from.x) * part, this.from.y + (this.to.y - this.from.y) * part];
    const [dx, dy] = [x - this.x, y - this.y];
    const far = Math.abs(dx) > 20;
    [this.x, this.y] = [x, y];
    if (!role) return;
    if (far || Math.abs(dy) > 9) this.drape.drop();
    this.gone.x += dx * S;
    this.gone.z += dy * S * 1.8;
    const side = this.face === 'E' || this.face === 'W';
    // Up and down in the picture is further than it looks.
    const gone = (far ? 0 : side ? Math.hypot(dx, dy * 0.6) : Math.hypot(dx, dy * 1.8)) * S;
    this.going = this.from.x !== this.to.x || this.from.y !== this.to.y;
    const before = this.phase;
    this.phase += gone / (role.walk === 'jog' ? 100 : lengthOf(role.walk).stride * LEG);
    if (this.going && Math.floor(before * 2) !== Math.floor(this.phase * 2)) m.onStep?.(x);
    this.yaw = wrap(this.yaw + wrap(this.aim() - this.yaw) * (1 - Math.exp(-m.dt * 13)));
    // Loose hair is on a spring.
    const speed = far || !m.dt ? 0 : dx / m.dt;
    const want = side ? -Math.min(3.4, Math.abs(speed) * 0.034) : this.going ? Math.sin(this.phase * 2 * Math.PI) * 0.9 : 0;
    const dt = Math.min(m.dt, 0.04);
    this.pull += ((want - this.drag) * 130 - this.pull * 11) * dt;
    this.drag += this.pull * dt;
    // Heads follow whatever there is to look at, as far as necks go.
    let [turn, nod] = [0, 0];
    if (m.look && !this.going) {
      const there = Math.atan2(m.look.x - this.x, 46);
      turn = Math.max(-0.75, Math.min(0.75, wrap(there - this.yaw)));
      if (this.face === 'N') turn *= 0.5;
      nod = Math.max(-0.3, Math.min(0.35, (m.look.y - (this.y - 52)) / 130));
    }
    const quick = 1 - Math.exp(-m.dt * 7);
    this.turn += (turn - this.turn) * quick;
    this.nod += (nod + (m.talk ? (m.talk.open - 0.3) * -0.12 : 0) - this.nod) * (1 - Math.exp(-m.dt * 12));
    this.reach += ((m.busy ? 1 : 0) - this.reach) * (1 - Math.exp(-m.dt * (m.busy ? 16 : 8)));
  }

  private mood(m: Moment): Mood {
    const beat = 3.4;
    const at = (m.t + this.who * 0.37) / beat;
    const into = at - Math.floor(at) - 0.3 - 0.25 * chance(Math.floor(at), this.who);
    const stray = (rate: number, seed: number) => cloud(m.t * rate, seed, this.who) * 2 - 1;
    let [lookX, lookY] = [stray(0.45, 1) * 0.6, 0];
    if (m.look) [lookX, lookY] = [Math.max(-1, Math.min(1, (m.look.x - this.x) / 50)), Math.max(-0.8, Math.min(1, (m.look.y - (this.y - 52)) / 50))];
    return { open: m.talk?.open ?? 0, wide: m.talk?.wide ?? 0, blink: into > 0 && into < 0.045 ? 1 : 0, lookX, lookY, brow: m.talk ? 0.35 + stray(2.2, 5) * 0.9 : stray(0.3, 9) * 0.25 };
  }

  /** The traced frame for right now. */
  private points(m: Moment, role: Role): Points {
    const at = (clip: Clip, seconds: number, once = false): Points => {
      const { count, seconds: all } = lengthOf(clip);
      const f = Math.max(0, (seconds * count) / all);
      return between(frame(clip, Math.floor(f), once), frame(clip, Math.floor(f) + 1, once), f - Math.floor(f));
    };
    const calm: Clip[] = role.look.grown || role.look.bandages ? ['waitOld', 'waitShift', 'waitIdle'] : ['waitShift', 'waitIdle', 'wait', 'waitIdle'];
    let key: string;
    let now: () => Points;
    if (this.going) {
      key = 'walk';
      now = () => at(role.walk, this.phase * lengthOf(role.walk).seconds);
    } else {
      const turn = Math.floor(m.t / 9 + this.who * 0.61);
      const stand = calm[Math.floor(chance(turn, this.who, 3) * calm.length)];
      key = stand;
      now = () => at(stand, m.t + this.who);
      if (m.line !== null && role.lively > 0.1) {
        const n = Math.floor((m.t - this.since) / 3.2);
        const pick = chance(n, this.who + m.line.length, 5);
        const act: Clip = m.line.endsWith('?') && n === 0 ? 'shrug' : m.line.endsWith('!') ? (pick > 0.66 ? 'argue' : pick > 0.3 ? 'tell' : 'tellMore') : (['talk', 'talkTo', 'tell', 'talk', 'tellMore'] as const)[Math.floor(pick * 4.99)];
        key = `${m.line} ${act}`;
        const [legs, begun] = [now, act === 'shrug' ? this.since : 0];
        now = () => joined(legs(), at(act, m.t - begun + (act === 'shrug' ? 0 : this.who), act === 'shrug'), Math.min(1, 0.25 + role.lively));
      }
    }
    if (key !== this.key) {
      const same = this.key.startsWith(m.line ?? '\n');
      [this.before, this.changed, this.key] = [this.last, m.t, key];
      if (!same) this.since = m.t;
    }
    const u = (m.t - this.changed) / (key === 'walk' ? BLEND * 0.5 : BLEND);
    return (this.last = this.before && u < 1 ? between(this.before, now(), ease(Math.max(0, u))) : now());
  }

  /** Draws them at x and y in the picture, with the room's left edge at `ox` pixels. */
  draw(g: CanvasRenderingContext2D | null, ox: number, role: Role, light: Light, lamps: readonly Glow[] | undefined, m: Moment): { mouth: { x: number; y: number }; top: number } {
    const { look } = role;
    if (!this.drawn || m.t - this.drawnAt >= Math.max(FASTEST, m.hold ?? 0) - 0.004 || m.t < this.drawnAt) {
      const moved = { dt: m.t - this.drawnAt, ...this.gone };
      this.gone = { x: 0, z: 0 };
      this.drawnAt = m.t;
      // A lamp only changes sides once it's well past.
      let near = 1e9;
      for (const l of lamps ?? []) if (Math.abs(l.x - this.x) < Math.min(near, l.r)) { near = Math.abs(l.x - this.x); if (near > 7) this.side = Math.sign(l.x - this.x); }
      const lit = lightAt(light, lamps, this.x, near < 1e9 ? this.side : light.from);
      figure ??= new Figure();
      const right = Math.sin(this.yaw) > 0 ? 1 : 0;
      const points = this.points(m, role);
      // Actors cheat toward the camera. People in recordings didn't know where it would be, so half of where they looked is kept, and never the back of a head.
      const [nose, head] = [points[NOSE], points[HEAD]];
      const aside = Math.atan2(nose[0] - head[0], nose[2] - head[2]);
      const most = 1.02 + Math.max(0, Math.abs(this.yaw) - 1.1) * 3;
      const turn = Math.max(-most, Math.min(most, this.yaw + aside * 0.5 + this.turn)) - this.yaw - aside;
      this.drawn = figure.draw(dots, look, points, this.yaw, this.mood(m), lit, {
        drag: this.drag, t: m.t, turn, nod: this.nod, hanging: { drape: this.drape, moved },
        ...(this.reach > 0.03 ? { reach: { arm: right, much: this.reach, to: [0.1, 0.02, 0.86] as [number, number, number] } } : {}),
      });
      if (this.canvas) {
        const to = this.canvas.getContext('2d')!;
        to.putImageData(new ImageData(new Uint8ClampedArray(dots.buffer), SHEET.w, SHEET.h), 0, 0);
      }
    }
    // Whoever is behind a counter is cut off by it.
    const cut = look.above ? CROWN - look.above * S : 0;
    const [left, top] = [Math.round(this.x * S) + ox - SHEET.x, Math.round(this.y * S) - SHEET.y + cut];
    const high = look.above ? SHEET.y - cut : SHEET.h;
    if (g && this.canvas) g.drawImage(this.canvas, 0, 0, SHEET.w, high, left, top, SHEET.w, high);
    return { mouth: { x: this.x + (this.drawn.mouth[0] - SHEET.x) / S, y: this.y + (this.drawn.mouth[1] - SHEET.y + cut) / S }, top: this.y + (this.drawn.top - SHEET.y + cut) / S };
  }
}
