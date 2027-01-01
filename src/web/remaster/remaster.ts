/**
 * Drive-In Remastered: the same nights, painted and inked, with people who walk like people and speak in balloons.
 * It only looks at the World. Every rule, puzzle and line is the original's, so a night can change its looks halfway.
 */
import { actorRoom, inPlace, inventory } from '../../core/logic.ts';
import { DOOMED, type World, pose } from '../../core/world.ts';
import { ROOM_TOP, colorOf, PALETTE } from '../../format/screen.ts';
import type { Room } from '../../format/types.ts';
import type { Page, View } from '../view.ts';
import { Pen, lighter } from './brush.ts';
import { type Speaker, balloon, caption, finale } from './bubbles.ts';
import { ready } from './fonts.ts';
import { ROOM, ROW, type Spot, board, lastRow, panel, pointer, spotAt } from './panel.ts';
import { roleOf } from './people/cast.ts';
import { Walker } from './people/walker.ts';
import { picture } from './pixels.ts';
import type { Art, Light } from './rooms/art.ts';
import { arts } from './rooms/index.ts';
import { Score } from './sound/score.ts';
import { effectsOf } from './effects.ts';

const [WIDE, TALL] = [320, 200];
/** Sharper than this is wasted on lines this thick. */
const SHARPEST = 5;
const PLAIN: Light = { tint: '#dcd8f0', rim: '#ffe9c0', from: 1 };
/** Seconds one picture takes to turn into the next. */
const FADE = 0.28;
const TICK = 1 / 15;

/** The painted layers of a place, ready to slide past each other. The nearest one has everything on it that only changes when somebody changes it. */
interface Backdrop {
  room: Room;
  art: Art | null;
  layers: { canvas: HTMLCanvasElement; depth: number }[];
  states: string;
  /** The nearest layer without anything on it. */
  bare: HTMLCanvasElement | null;
}

export class Remastered implements View {
  readonly sound = new Score();
  private readonly canvas = document.createElement('canvas');
  private readonly g = this.canvas.getContext('2d')!;
  private readonly watch = new ResizeObserver(() => this.resize());
  private stage: HTMLElement | null = null;
  private page: Page | null = null;
  private now: World | null = null;
  /** Pixels to a room unit. */
  private scale = 3;
  private set = false;

  private readonly backdrops = new Map<string, Backdrop>();
  private front: HTMLCanvasElement | null = null;
  private walkers = new Map<string, Walker>();
  private room = '';
  private camera = { from: 0, to: 0, at: 0 };
  /** The last picture before a cut, while it fades. */
  private old: { canvas: HTMLCanvasElement; since: number } | null = null;
  private frame = -1;
  private ticked = 0;
  private pace = TICK;
  private last = 0;
  private speech: { it: World['speech']; since: number } | null = null;
  private acted = { count: 0, since: -9 };
  private ended = 0;
  private top = 0;
  private carried = '';
  private mouse: { x: number; y: number; touch: boolean } | null = null;
  private pressed = false;
  private at = new Map<string, Speaker>();
  private noticed: ReturnType<typeof effectsOf> | null = null;

  constructor() {
    Object.assign(this.canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', imageRendering: 'auto', cursor: 'none', touchAction: 'none', background: '#0d0716', borderRadius: '6px' });
    this.canvas.setAttribute('aria-label', 'Drive-In of the Damned, remastered: a point-and-click adventure');
    void ready.then(() => {
      this.set = true;
      this.backdrops.clear();
      this.front = null;
    });
    this.canvas.addEventListener('pointermove', (e) => this.point(e));
    this.canvas.addEventListener('pointerleave', () => { this.mouse = null; });
    this.canvas.addEventListener('pointerdown', (e) => this.press(e));
    this.canvas.addEventListener('pointerup', () => { this.pressed = false; });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('wheel', (e) => {
      if (!this.now || !this.mouse || this.mouse.y < ROOM) return;
      e.preventDefault();
      this.scroll(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
  }

  show(stage: HTMLElement, world: World, page: Page): void {
    this.stage = stage;
    this.page = page;
    stage.insertBefore(this.canvas, stage.querySelector('#cover'));
    this.watch.observe(stage);
    this.resize();
    this.world(world);
  }

  hide(): void {
    this.watch.disconnect();
    this.canvas.remove();
    this.sound.room('', undefined);
    this.stage = this.page = this.now = null;
    this.walkers.clear();
  }

  world(world: World): void {
    this.now = world;
    this.walkers.clear();
    this.speech = null;
    this.frame = -1;
    this.room = '';
    this.top = 0;
    this.carried = '';
    this.ended = 0;
    this.acted = { count: world.did.length, since: -9 };
    this.noticed = null;
  }

  private resize(): void {
    if (!this.stage) return;
    const wide = this.stage.clientWidth;
    if (!wide) return;
    const scale = Math.min(SHARPEST, (wide * Math.min(3, window.devicePixelRatio || 1)) / WIDE);
    if (Math.abs(scale - this.scale) < 0.001 && this.canvas.width > 300) return;
    this.scale = scale;
    this.canvas.width = Math.round(WIDE * scale);
    this.canvas.height = Math.round(TALL * scale);
    this.backdrops.clear();
    this.front = null;
    this.old = null;
  }

  // ---- The mouse ----

  private place(e: PointerEvent): { x: number; y: number; touch: boolean } {
    const box = this.canvas.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * WIDE, y: ((e.clientY - box.top) / box.height) * TALL, touch: e.pointerType === 'touch' };
  }
  /** A point in the picture, as the classic screen counts. The camera may be a little behind. */
  private classic({ x, y }: { x: number; y: number }): [number, number] {
    return [Math.round(x + this.camera.at - this.now!.scroll), Math.max(0, Math.min(ROOM - 1, Math.floor(y))) + ROOM_TOP];
  }

  private point(e: PointerEvent): void {
    this.mouse = this.place(e);
    this.hover();
  }
  private hover(): void {
    const world = this.now;
    if (!world || !this.mouse || !this.page?.open) return;
    if (this.mouse.y < ROOM) return world.moveMouse(...this.classic(this.mouse));
    const spot = spotAt(world, this.top, this.mouse.x, this.mouse.y);
    world.aim(spot && 'thing' in spot ? spot.thing : null);
  }

  private press(e: PointerEvent): void {
    e.preventDefault();
    const world = this.now;
    if (!world || !this.page) return;
    this.mouse = this.place(e);
    if (!this.page.open) return this.page.press();
    if (world.locked) return world.skip();
    this.pressed = true;
    const right = e.button === 2;
    if (this.mouse.y < ROOM) return world.click(...this.classic(this.mouse), right);
    const spot = spotAt(world, this.top, this.mouse.x, this.mouse.y);
    if (!spot) return;
    this.sound.effect('click');
    if ('verb' in spot) world.chooseVerb(spot.verb);
    else if ('scroll' in spot) this.scroll(spot.scroll);
    else {
      if (right) world.chooseVerb('whatis');
      world.pick(spot.thing);
    }
  }
  private scroll(way: -1 | 1): void {
    const count = inventory(this.now!.state, this.now!.state.ego).length;
    this.top = Math.max(0, Math.min(lastRow(count), this.top + way * ROW));
  }

  // ---- Pictures that stay ----

  private sheet(w: number, h: number): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * this.scale);
    c.height = Math.ceil(h * this.scale);
    return c;
  }
  private pen(canvas: HTMLCanvasElement, seed: number): Pen {
    const g = canvas.getContext('2d')!;
    g.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    return new Pen(g, seed);
  }

  private backdrop(world: World): Backdrop {
    const { room } = world;
    let b = this.backdrops.get(room.id);
    if (!b || b.room !== room) {
      const art = arts[room.id] ?? null;
      const wide = room.image[0].length;
      const layers = (art?.layers ?? [{ depth: 1, paint: (p: Pen) => picture(p.g, room.image, 0, 0) }]).map(({ depth, paint }, i) => {
        const w = Math.ceil(WIDE + (wide - WIDE) * depth);
        const canvas = this.sheet(w, ROOM);
        const p = this.pen(canvas, 7 + i);
        paint(p, w);
        p.paper(w, ROOM, 0.05);
        return { canvas, depth };
      });
      b = { room, art, layers, states: '', bare: null };
      // A few places back, so that going to and fro is quick, and a phone's memory still holds.
      this.backdrops.set(room.id, b);
      if (this.backdrops.size > 3) this.backdrops.delete(this.backdrops.keys().next().value!);
    } else if ([...this.backdrops.keys()].at(-1) !== room.id) {
      this.backdrops.delete(room.id);
      this.backdrops.set(room.id, b);
    }
    // Then whatever is lying, standing or hanging there now.
    const here = room.objects.filter((o) => o.images?.[world.state.objects[o.id] - 1] && inPlace(world.ix, world.state, o.id)).reverse();
    const states = here.map((o) => `${o.id}${world.state.objects[o.id]}`).join();
    if (states !== b.states) {
      const near = b.layers[b.layers.length - 1];
      if (!b.bare) {
        b.bare = this.sheet(near.canvas.width / this.scale, ROOM);
        b.bare.getContext('2d')!.drawImage(near.canvas, 0, 0);
      }
      const p = this.pen(near.canvas, 50);
      p.g.save();
      p.g.setTransform(1, 0, 0, 1, 0, 0);
      p.g.clearRect(0, 0, near.canvas.width, near.canvas.height);
      p.g.drawImage(b.bare, 0, 0);
      p.g.restore();
      for (const o of here) {
        const state = world.state.objects[o.id];
        const paint = b.art?.objects?.[o.id];
        if (paint) paint(new Pen(p.g, 50), state);
        else picture(p.g, o.images![state - 1], o.x, o.y);
      }
      b.states = states;
    }
    return b;
  }

  // ---- Every frame ----

  draw(world: World, ms: number): void {
    if (!this.set || !this.stage || !this.canvas.width) return;
    const { g, scale } = this;
    const t = ms / 1000;
    const dt = Math.min(0.1, Math.max(0, t - this.last));
    this.last = t;

    // The game moves in steps. Everything on screen goes smoothly from one to the next.
    if (world.frame !== this.frame) {
      const steps = this.frame < 0 ? 1 : world.frame - this.frame;
      const took = (t - this.ticked) / Math.max(1, steps);
      if (this.frame >= 0 && took > 0.001 && took < 0.3) this.pace += (took - this.pace) * 0.2;
      this.ticked = t;
      this.advance(world, t);
      this.frame = world.frame;
    }
    const part = Math.min(1, (t - this.ticked) / Math.max(0.008, Math.min(TICK * 1.1, this.pace)));

    const { ix, state, room } = world;
    const back = this.backdrop(world);
    const { art } = back;
    const light = art?.light ?? PLAIN;
    this.camera.at = this.camera.from + (this.camera.to - this.camera.from) * part;
    const cam = this.camera.at;
    if (this.mouse && this.page?.open && this.mouse.y < ROOM && !world.locked) this.hover();

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.save();
    g.beginPath();
    g.rect(0, 0, this.canvas.width, Math.round(ROOM * scale));
    g.clip();
    g.fillStyle = '#000';
    g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    for (const { canvas, depth } of back.layers) g.drawImage(canvas, Math.round(-cam * depth * scale), 0);
    const boil = Math.floor(t * 7) % 3;
    const into = (seed: number) => {
      g.setTransform(scale, 0, 0, scale, Math.round(-cam * scale), 0);
      return new Pen(g, seed);
    };
    const states: Record<string, number> = {};
    for (const o of room.objects) states[o.id] = inPlace(ix, state, o.id) ? state.objects[o.id] ?? 0 : 0;
    art?.live?.(into(3 + boil), t, states);

    // Everybody who is here, furthest away first.
    const present = [...world.bodies.values()].filter((b) => actorRoom(ix, state, b.id) === room.id);
    for (let j = 0; j < present.length; j++) for (let i = 0; i < present.length; i++) if (present[j].y < present[i].y) [present[i], present[j]] = [present[j], present[i]];
    this.at.clear();
    const said = world.speech && this.speech?.it === world.speech ? world.speech : null;
    const speaker = said ? this.walkers.get(said.who) : undefined;
    for (const b of present) {
      const actor = ix.actor(b.id);
      const role = roleOf(actor);
      const walker = this.walkers.get(b.id) ?? new Walker(b.id, b);
      this.walkers.set(b.id, walker);
      const talking = said?.who === b.id;
      const moment = {
        t, dt,
        talk: talking ? this.mouth(t) : null,
        line: talking ? said!.text.trim() : null,
        look: speaker && !talking ? { x: speaker.x, y: speaker.y - 46 } : b.id !== state.ego && !said ? this.walkers.get(state.ego)! : this.mouse && this.mouse.y < ROOM && !world.locked ? { x: this.mouse.x + cam, y: this.mouse.y } : null,
        busy: b.id === state.ego && t - this.acted.since < 0.55 && !b.leg,
        onStep: (x: number) => this.sound.step(art?.air, (x - cam) / WIDE),
      };
      const p = into(20);
      if (!role) {
        const img = pose(world, b);
        walker.move(part, moment, ROLELESS);
        picture(g, img, walker.x - img[0].length / 2, walker.y - img.length, b.face === 'W');
        if (b.id === 'stallMan') this.shoes(p, walker.x, walker.y, talking, t);
        this.at.set(b.id, { x: walker.x - cam, y: walker.y - img.length + 12, top: walker.y - img.length, color: colorFor(actor.color), here: true });
        continue;
      }
      walker.move(part, moment, role);
      if (!art?.noShadows && !role.look.above) p.shadow(walker.x, walker.y - 0.3, 12.5, 2.7, 0.62 * (light.ground ?? 0.55));
      const { mouth, top } = walker.draw(g, scale, role, light, moment);
      this.at.set(b.id, { x: mouth.x - cam, y: mouth.y, top, color: colorFor(actor.color), here: mouth.x - cam > -4 && mouth.x - cam < WIDE + 4 });
    }
    art?.over?.(into(9 + boil), t, states);
    g.restore();

    // From one place to the next.
    if (this.old) {
      const age = (t - this.old.since) / FADE;
      if (age >= 1) this.old = null;
      else {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = 1 - age * age * (3 - 2 * age);
        g.drawImage(this.old.canvas, 0, 0);
        g.globalAlpha = 1;
      }
    }

    g.setTransform(scale, 0, 0, scale, 0, 0);
    this.words(world, t);
    this.below(world, t);
    if (this.mouse && !this.mouse.touch) pointer(new Pen(g, 5), this.mouse.x, this.mouse.y, world.locked || !this.page?.open, !!(world.wantsSecond ? world.second : world.first) && !world.locked, t);
  }

  /** The game moved on by a tick, or by a few. */
  private advance(world: World, t: number): void {
    const cut = world.room.id !== this.room;
    if (cut) {
      if (this.room) {
        // Keep the last picture of the place before.
        const keep = document.createElement('canvas');
        [keep.width, keep.height] = [this.canvas.width, Math.round(ROOM * this.scale)];
        keep.getContext('2d')!.drawImage(this.canvas, 0, 0);
        this.old = { canvas: keep, since: t };
      }
      this.room = world.room.id;
      this.walkers.clear();
      this.sound.room(world.room.id, arts[world.room.id]?.air);
    }
    const jump = cut || Math.abs(world.scroll - this.camera.to) > 40;
    this.camera.from = jump ? world.scroll : this.camera.to;
    this.camera.to = world.scroll;
    for (const [id, walker] of this.walkers) {
      const b = world.bodies.get(id);
      if (b && actorRoom(world.ix, world.state, id) === world.room.id) walker.tick(b, t);
      else this.walkers.delete(id);
    }
    if (world.speech !== (this.speech?.it ?? null)) this.speech = world.speech && { it: world.speech, since: t };
    if (world.did.length !== this.acted.count) this.acted = { count: world.did.length, since: t };
    if (world.state.ended && !this.ended) this.ended = t;
    // Something new goes where it can be seen.
    const mine = inventory(world.state, world.state.ego);
    const key = `${world.state.ego} ${mine.join()}`;
    if (key !== this.carried) {
      const [who] = this.carried.split(' ');
      this.top = who === world.state.ego ? lastRow(mine.length) : 0;
      this.carried = key;
    }
    const heard = effectsOf(world, this.noticed);
    this.noticed = heard;
    for (const e of heard.play) this.sound.effect(e);
  }

  private mouth(t: number): { open: number; wide: number } {
    const heard = this.sound.mouth();
    if (heard) return heard;
    // Nobody can be heard, so the lips make something up.
    const open = Math.max(0, Math.sin(t * 17) * 0.5 + Math.sin(t * 11.3) * 0.35 + 0.15);
    return { open, wide: Math.sin(t * 6.1) };
  }

  private words(world: World, t: number): void {
    const { speech } = this;
    if (!speech?.it || speech.it !== world.speech) return;
    const p = new Pen(this.g, 12);
    const { who, text } = speech.it;
    const age = t - speech.since;
    const plain = text.replace(/\s+/g, ' ').trim();
    if (world.state.ended && who === 'narrator') return finale(p, world.state.ended, !world.state.ending || world.state.ending === 'theEnd', t - this.ended, world.room.id);
    if (who === 'narrator') return caption(p, plain, age, { low: world.room.id === 'title', alarm: plain === DOOMED, heard: /^["“].*["”]$/.test(plain) });
    const at = this.at.get(who);
    if (at?.here) return balloon(p, plain, at, age);
    // Said by somebody who isn't in the picture: from whichever side they'd be on.
    const b = world.bodies.get(who);
    const right = b && b.room === world.room.id ? b.x - this.camera.at > WIDE / 2 : true;
    balloon(p, plain, { x: right ? 250 : 70, y: 74, top: 58, color: colorFor(world.ix.actor(who).color), here: false }, age);
  }

  private below(world: World, t: number): void {
    const { g, scale } = this;
    if (!this.front) {
      this.front = this.sheet(WIDE, TALL);
      const p = this.pen(this.front, 31);
      board(p);
      p.g.globalCompositeOperation = 'source-over';
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const y = Math.round(ROOM * scale);
    g.drawImage(this.front, 0, y, this.front.width, this.front.height - y, 0, y, this.front.width, this.front.height - y);
    g.setTransform(scale, 0, 0, scale, 0, 0);
    const spot: Spot | null = this.mouse && this.page?.open ? spotAt(world, this.top, this.mouse.x, this.mouse.y) : null;
    panel(new Pen(g, 6), world, this.top, { spot, pressed: this.pressed }, t);
  }

  /** All anybody has ever seen of the man in the stall. */
  private shoes(p: Pen, x: number, y: number, talking: boolean, t: number): void {
    const tap = talking ? Math.max(0, Math.sin(t * 12)) * 1.5 : 0;
    for (const [d, up] of [[-4.6, tap], [4.4, 0]]) {
      p.shadow(x + d, y, 5, 1.2, 0.5);
      p.box(x + d - 2.2, y - 6.4, 5, 4, { fill: '#4a5fa8', shade: '#2c3a78', w: 0.6 });
      p.shape([x + d - 2.8, y - 3.2, x + d + 1.4, y - 3.6, x + d + 5, y - 1.4 - up, x + d + 5, y - up * 0.8, x + d - 3, y], { fill: '#8a5638', shade: '#54302c', lit: '#c48a5c', w: 0.8, soft: false });
    }
  }
}

const ROLELESS = { look: null as never, gait: { label: '', stride: 28, lift: 10, knee: 40, swing: 0, elbow: 0, pump: 0, sway: 0, out: 0 }, lively: 0 };
const colorFor = (n: number): string => lighter(`#${(PALETTE[n] ?? PALETTE[colorOf('1')]).map((v) => v.toString(16).padStart(2, '0')).join('')}`, 0.15);
