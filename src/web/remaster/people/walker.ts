/** Somebody in the picture: follows where the game says they are, sixty times a second instead of fifteen, and keeps them breathing in between. */
import type { Facing } from '../../../format/types.ts';
import { Pen, drift, jitter } from '../brush.ts';
import type { Light } from '../rooms/art.ts';
import { type Gesture, type Joint, type Pose, type View, gestured, mixed, reachOf, standing, walking } from './bones.ts';
import type { Role } from './cast.ts';
import type { Mood } from './faces.ts';
import { person } from './person.ts';

const VIEW: Record<Facing, View> = { S: 'front', N: 'back', E: 'side', W: 'side' };
const ARMS: Joint[] = ['u0', 'f0', 's0', 'u1', 'f1', 's1'];
/** Room for a hot dog costume with its arms out, in room units around the feet. */
const PAD = { x: 34, up: 76, down: 8 };
/** How long somebody is seen from the front while they turn around, in seconds. */
const TURN = 0.09;

/** One drawing at a time, off screen, so that light can be put along the edge of the whole figure. */
let sheet: { figure: CanvasRenderingContext2D; rim: CanvasRenderingContext2D } | null = null;
function sheets(w: number, h: number) {
  const make = () => {
    const c = document.createElement('canvas');
    return c.getContext('2d')!;
  };
  sheet ??= { figure: make(), rim: make() };
  for (const g of [sheet.figure, sheet.rim]) {
    if (g.canvas.width !== w || g.canvas.height !== h) { g.canvas.width = w; g.canvas.height = h; }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
  }
  return sheet;
}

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
  /** A foot came down. */
  onStep?: (x: number) => void;
}

export class Walker {
  x: number;
  y: number;
  private from: { x: number; y: number };
  private to: { x: number; y: number };
  private face: Facing;
  private turned = -1;
  private before: Facing;
  private phase = 0;
  private stride = 0;
  private arms: Partial<Pose> | null = null;
  private drag = 0;
  private pull = 0;
  private energy = 0;
  private readonly who: number;

  constructor(id: string, at: { x: number; y: number; face: Facing }) {
    this.x = at.x;
    this.y = at.y;
    this.from = this.to = { x: at.x, y: at.y };
    this.face = this.before = at.face;
    this.who = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 97, 7);
  }

  /** The game moved on by a tick. */
  tick(at: { x: number; y: number; face: Facing }, t: number): void {
    const jump = Math.abs(at.x - this.to.x) > 14 || Math.abs(at.y - this.to.y) > 9;
    this.from = jump ? { x: at.x, y: at.y } : this.to;
    this.to = { x: at.x, y: at.y };
    if (at.face !== this.face) {
      this.before = this.face;
      this.face = at.face;
      this.turned = jump ? -1 : t;
    }
  }

  /** Where they are now, some way between the last two ticks. */
  move(part: number, m: Moment, role: Role): void {
    const [x, y] = [this.from.x + (this.to.x - this.from.x) * part, this.from.y + (this.to.y - this.from.y) * part];
    const [dx, dy] = [x - this.x, y - this.y];
    const far = Math.abs(dx) > 20;
    this.x = x;
    this.y = y;
    const side = this.face === 'E' || this.face === 'W';
    const gone = far ? 0 : side ? Math.hypot(dx, dy * 0.6) : Math.hypot(dx, dy) * 1.8;
    const going = this.from.x !== this.to.x || this.from.y !== this.to.y;
    const before = this.phase;
    this.phase += gone / reachOf(role.gait);
    if (going && Math.floor(before * 2) !== Math.floor(this.phase * 2)) m.onStep?.(x);
    this.stride += ((going ? 1 : 0) - this.stride) * (1 - Math.exp(-m.dt * (going ? 16 : 10)));
    if (this.stride < 0.02 && !going) {
      this.stride = 0;
      this.phase = 0;
    }
    // Loose hair is on a spring.
    const speed = far || !m.dt ? 0 : dx / m.dt;
    const want = side ? -Math.min(3.4, Math.abs(speed) * 0.034) : Math.sin(this.phase * 2 * Math.PI) * 0.9 * this.stride;
    const dt = Math.min(m.dt, 0.04);
    this.pull += ((want - this.drag) * 130 - this.pull * 11) * dt;
    this.drag += this.pull * dt;
  }

  private mood(m: Moment, view: View, mirrored: boolean): Mood {
    const beat = 3.4;
    const n = Math.floor((m.t + this.who * 0.37) / beat);
    const into = (m.t + this.who * 0.37) / beat - n - 0.3 - 0.25 * jitter(n, this.who);
    const blink = into > 0 && into < 0.045 ? 1 : 0;
    let [lookX, lookY] = [drift(m.t * 0.45, this.who) * 0.5, 0];
    if (m.look) {
      const away = Math.max(-1, Math.min(1, (m.look.x - this.x) / 60));
      lookX = view === 'side' ? Math.max(-0.4, away * (mirrored ? -1 : 1)) : away;
      lookY = Math.max(-0.8, Math.min(1, (m.look.y - (this.y - 48)) / 60));
    }
    return { open: m.talk?.open ?? 0, wide: m.talk?.wide ?? 0, blink, lookX, lookY, brow: m.talk ? 0.35 + drift(m.t * 2.2, this.who + 5) * 0.9 : drift(m.t * 0.3, this.who + 9) * 0.25, drag: this.drag };
  }

  private gesture(m: Moment, role: Role): Gesture {
    if (m.busy) return 'reach';
    if (m.line === null) {
      // Standing around has its own repertoire.
      const n = Math.floor(m.t / 7 + this.who * 0.61);
      const what = jitter(n, this.who);
      return what > 0.62 ? 'hip' : what < -0.72 && role.lively > 0.6 ? 'cross' : 'rest';
    }
    const n = Math.floor(m.t / 1.5 + this.who * 0.3);
    if (Math.abs(jitter(n, this.who + 40)) > role.lively) return 'rest';
    if (m.line.endsWith('?') && n % 2) return 'shrug';
    if (m.line.endsWith('!') && n % 2) return jitter(n, this.who) > 0.2 ? 'both' : 'point';
    return (['open', 'both', 'rest', 'open', 'point', 'chin'] as const)[Math.floor((jitter(n, this.who + 3) * 0.5 + 0.5) * 5.99)];
  }

  /** Paints them at x and y in the picture, `scale` pixels to a room unit. */
  draw(g: CanvasRenderingContext2D, scale: number, role: Role, light: Light, m: Moment): { mouth: { x: number; y: number }; top: number } {
    const { look, gait } = role;
    const facing = this.turned >= 0 && m.t - this.turned < TURN ? between(this.before, this.face) : this.face;
    const view = VIEW[facing];
    const mirrored = facing === 'W';
    let still = gestured(standing(gait, view, m.t, this.who), this.gesture(m, role), view, m.t + this.who, 0.4 + role.lively * 0.6);
    // Arms take a moment to get where they're going.
    const quick = 1 - Math.exp(-m.dt * 11);
    if (this.arms) for (const j of ARMS) still[j] = this.arms[j]! + (still[j] - this.arms[j]!) * quick;
    this.arms = Object.fromEntries(ARMS.map((j) => [j, still[j]]));
    const s = this.stride * this.stride * (3 - 2 * this.stride);
    const pose = s > 0 ? mixed(still, walking(gait, view, this.phase), s) : still;
    // Whoever talks nods along a little.
    this.energy += ((m.talk ? 1 : 0) - this.energy) * quick;
    pose.turn += Math.sin(m.t * 5.3) * 2.2 * this.energy + (m.talk?.open ?? 0) * -1.5;

    const cut = look.above ? (look.bandages ? 0 : 53 - look.above) : 0;
    const [w, h] = [Math.ceil(PAD.x * 2 * scale), Math.ceil((PAD.up + PAD.down) * scale)];
    const { figure, rim } = sheets(w, h);
    figure.setTransform(mirrored ? -scale : scale, 0, 0, scale, PAD.x * scale, (PAD.up + cut) * scale);
    const pen = new Pen(figure, 11 + this.who + (Math.floor(m.t * 8) % 3) * 7);
    const b = person(pen, look, pose, view, this.mood(m, view, mirrored), light, m.t, mirrored);
    // Light along one edge: the figure, less itself moved over a little.
    const off = Math.max(1, scale * 0.75);
    rim.drawImage(figure.canvas, 0, 0);
    rim.globalCompositeOperation = 'destination-out';
    rim.drawImage(figure.canvas, -light.from * off, off * 0.55);
    rim.globalCompositeOperation = 'source-in';
    rim.fillStyle = light.rim;
    rim.fillRect(0, 0, w, h);

    const high = look.above ? PAD.up * scale : h;
    const [left, top] = [this.x * scale - PAD.x * scale, (this.y - PAD.up) * scale];
    g.save();
    g.setTransform(1, 0, 0, 1, g.getTransform().e, g.getTransform().f);
    g.drawImage(figure.canvas, 0, 0, w, high, left, top, w, high);
    g.globalAlpha = 0.72;
    g.drawImage(rim.canvas, 0, 0, w, high, left, top, w, high);
    g.restore();
    const headX = b.head.at[0] + (view === 'side' ? 3.5 : 0);
    return { mouth: { x: this.x + (mirrored ? -headX : headX), y: this.y + cut + b.head.at[1] - 3 }, top: this.y + cut + b.head.at[1] - 15 };
  }
}

/** Halfway through turning around. */
function between(a: Facing, b: Facing): Facing {
  if ((a === 'E' && b === 'W') || (a === 'W' && b === 'E')) return 'S';
  if ((a === 'S' && b === 'N') || (a === 'N' && b === 'S')) return 'E';
  return b;
}
