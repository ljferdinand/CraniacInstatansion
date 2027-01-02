/**
 * The remastered games: the same nights as hand-set pixels, four for each one there used to be, with people traced from people.
 * It only looks at the World. Every rule, puzzle and line is the original's, so a night can change its looks halfway.
 *
 * Everything is put together on one small screen of 640 by 400 dots, and only then made as large as the page wants it.
 */
import jersey from '@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2';
import jerseyBig from '@fontsource/jersey-15/files/jersey-15-latin-400-normal.woff2';
import { actorRoom, inPlace, inventory } from '../../core/logic.ts';
import { DOOMED, type World, pose } from '../../core/world.ts';
import { PALETTE, ROOM_TOP, colorOf } from '../../format/screen.ts';
import type { Deck, Page, View } from '../view.ts';
import { effectsOf } from './effects.ts';
import { creatureOf } from './pixel/creatures.ts';
import { Live, type Sheet, sheet } from './pixel/live.ts';
import { picture } from './pixel/old.ts';
import { S, STUFF } from './pixel/paint.ts';
import script from './pixel/painter.worker';
import { ROOM, ROW, type Spot, bigKey, bigThing, bigWord, board, lastRow, panel, pointer, spotAt } from './pixel/panel.ts';
import type { Light } from './pixel/rooms/art.ts';
import { artsOf } from './pixel/rooms/index.ts';
import { Studio } from './pixel/studio.ts';
import { type Speaker, balloon, caption, finale, mix } from './pixel/words.ts';
import { roleOf } from './roto/cast.ts';
import { Walker } from './roto/walker.ts';
import { Score } from './sound/score.ts';

const [WIDE, TALL] = [320, 200];
const PLAIN: Light = { tint: '#dcd8f0', shade: '#a8a0e0', rim: '#ffe9c0', from: 1 };
/** Seconds one picture takes to turn into the next. */
const FADE = 0.32;
const TICK = 1 / 15;
/** The least time between two pictures, and between two drawings of somebody who walks, and of somebody who doesn't. Real rotoscoping stands still on twos. */
const [SHOT, ONES, TWOS] = [1 / 31, 1 / 24, 1 / 12];
/** Below this many pixels across, letters are half again as large. */
const SMALL = 620;

export class Remastered implements View {
  readonly sound = new Score();
  /** The picture and the marquee stay. The keys and the case become buttons. */
  readonly deck: Deck = {
    rows: 152,
    top: 0,
    key: (name, names, look, down, w, h) => {
      const dot = Math.max(1, Math.floor(Math.min(w / bigWord(names), h / 42)));
      return bigKey(name, look, down, Math.round(w / dot), Math.round(h / dot));
    },
    thing: bigThing,
    click: () => this.sound.effect('click'),
  };
  /** What's on the page, and the small screen behind it. */
  private readonly canvas = document.createElement('canvas');
  private readonly out = this.canvas.getContext('2d', { alpha: false })!;
  private readonly screen = sheet(WIDE * S, TALL * S);
  private readonly g = this.screen.getContext('2d')!;
  private readonly watch = new ResizeObserver(() => this.resize());
  private readonly studio = new Studio(script);
  private stage: HTMLElement | null = null;
  private page: Page | null = null;
  private now: World | null = null;
  /** How many pixels of the page's canvas each dot takes. */
  private times = 2;
  private big = false;

  private front: Sheet | null = null;
  private walkers = new Map<string, Walker>();
  private room = '';
  private camera = { from: 0, to: 0, at: 0 };
  /** The last picture before a cut, while it goes. */
  private old: { canvas: Sheet; since: number } | null = null;
  private frame = -1;
  private ticked = 0;
  private pace = TICK;
  private last = 0;
  /** How long a picture takes to make, lately, in seconds. */
  private cost = 0.004;
  private dirty = true;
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
    // The pictures bring their own letters, dot by dot. These are for the page's buttons.
    for (const [name, file] of [['Jersey 10', jersey], ['Jersey 15', jerseyBig]]) void new FontFace(name, `url(${file})`).load().then((f) => (document.fonts as unknown as Set<FontFace>).add(f), () => undefined);
    Object.assign(this.canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', imageRendering: 'auto', cursor: 'none', touchAction: 'none', background: '#0b0616' });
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
    this.canvas.setAttribute('aria-label', `${world.ix.game.title}, remastered: a point-and-click adventure`);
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
    const wide = this.stage?.clientWidth;
    if (!wide) return;
    this.big = wide < SMALL;
    // Whole dots first, and then a little smaller, which keeps them all the same size and their edges clean.
    const times = Math.max(1, Math.min(4, Math.ceil((wide * (window.devicePixelRatio || 1)) / this.screen.width - 0.02)));
    if (times === this.times && this.canvas.width === this.screen.width * times) return;
    this.times = times;
    [this.canvas.width, this.canvas.height] = [this.screen.width * times, this.screen.height * times];
    this.out.imageSmoothingEnabled = false;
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

  // ---- Every frame ----

  draw(world: World, ms: number): void {
    if (!this.stage || !this.canvas.width) return;
    const t = ms / 1000;
    this.studio.prepare(world.ix.game, world.room.id);

    // The game moves in steps. Everything on screen goes smoothly from one to the next.
    if (world.frame !== this.frame) {
      const steps = this.frame < 0 ? 1 : world.frame - this.frame;
      const took = (t - this.ticked) / Math.max(1, steps);
      if (this.frame >= 0 && took > 0.001 && took < 0.3) this.pace += (took - this.pace) * 0.2;
      this.ticked = t;
      this.advance(world, t);
      this.frame = world.frame;
    }
    if (this.mouse && this.page?.open && this.mouse.y < ROOM && !world.locked) this.hover();
    const since = t - this.last;
    if (since >= SHOT - 0.004 || since < 0) {
      const begun = performance.now();
      this.last = t;
      this.compose(world, t, Math.min(0.1, Math.max(0, since)));
      this.cost += ((performance.now() - begun) / 1000 - this.cost) * 0.05;
      this.dirty = true;
    }
    if (!this.dirty && !this.mouse) return;
    this.dirty = false;
    const { out, times } = this;
    out.drawImage(this.screen, 0, 0, this.canvas.width, this.canvas.height);
    if (this.mouse && !this.mouse.touch) pointer(out, this.mouse.x, this.mouse.y, times, world.locked || !this.page?.open, !!(world.wantsSecond ? world.second : world.first) && !world.locked, t);
  }

  private compose(world: World, t: number, dt: number): void {
    const { g } = this;
    const [w, h] = [WIDE * S, ROOM * S];
    const part = Math.min(1, (t - this.ticked) / Math.max(0.008, Math.min(TICK * 1.1, this.pace)));
    this.camera.at = this.camera.from + (this.camera.to - this.camera.from) * part;
    const { room } = world;
    const game = world.ix.game.id;
    const art = artsOf(game)[room.id];
    const layers = art ? this.studio.layers(game, room.id, room.image[0].length) : [];
    if (!layers) this.leader(t);
    else {
      g.save();
      g.beginPath();
      g.rect(0, 0, w, h);
      g.clip();
      this.stageUp(world, t, dt, part, layers);
      g.restore();
      // From one place to the next, dot by dot.
      if (this.old) {
        const age = (t - this.old.since) / FADE;
        if (age >= 1) this.old = null;
        else {
          dissolve(this.old.canvas, age);
          g.drawImage(this.old.canvas, 0, 0);
        }
      }
    }
    if (layers) this.words(world, t);
    this.below(world, t);
  }

  /** While a place is being painted: what was there before, or else the start of a reel. */
  private leader(t: number): void {
    const { g } = this;
    if (this.old) {
      this.old.since = t;
      return void g.drawImage(this.old.canvas, 0, 0);
    }
    const [x, y, r] = [WIDE / 2, ROOM / 2, 34];
    const l = new Live(g, 0);
    l.box(0, 0, WIDE, ROOM, '#171024');
    const turn = (t * 1.2) % 1;
    for (let j = -r * S; j <= r * S; j++) for (let i = -r * S; i <= r * S; i += 2) if (Math.hypot(i, j) < r * S && (Math.atan2(i, -j) / Math.PI / 2 + 1) % 1 < turn) l.box(x + i / S, y + j / S, 1, 0.5, '#2c2144');
    l.box(0, y, WIDE, 0.5, '#6a5688').box(x, 0, 0.5, ROOM, '#6a5688');
    for (const q of [r, r - 5]) for (let i = 0; i < 400; i++) l.dot(x + Math.cos(i) * q, y + Math.sin(i) * q, '#cbb6dc', 1, 2);
  }

  private stageUp(world: World, t: number, dt: number, part: number, layers: Sheet[]): void {
    const { g } = this;
    const { ix, state, room } = world;
    const art = artsOf(ix.game.id)[room.id];
    const light = art?.light ?? PLAIN;
    const ox = -Math.round(this.camera.at * S);
    // The camera stands on whole dots too.
    const cam = -ox / S;
    g.fillStyle = '#000';
    g.fillRect(0, 0, WIDE * S, ROOM * S);
    if (!art) picture(g, room.image, ox, 0);
    layers.forEach((c, i) => g.drawImage(c, -Math.round(cam * art.layers[i].depth * S), 0));
    // Then whatever is lying, standing or hanging there now.
    const states: Record<string, number> = {};
    for (const o of room.objects) states[o.id] = inPlace(ix, state, o.id) ? state.objects[o.id] ?? 0 : 0;
    for (const o of [...room.objects].reverse()) {
      const img = o.images?.[states[o.id] - 1];
      if (!img) continue;
      const thing = art?.objects?.[o.id] ? this.studio.thing(ix.game.id, room.id, o.id, states[o.id], [o.x, o.y, o.w, o.h], room.image[0].length) : null;
      if (thing) g.drawImage(thing.c, thing.x + ox, thing.y);
      else picture(g, img, o.x * S + ox, o.y * S);
    }
    const live = new Live(g, ox);
    art?.live?.(live, t, states);

    // Everybody who is here, furthest away first.
    const present = [...world.bodies.values()].filter((b) => actorRoom(ix, state, b.id) === room.id);
    for (let j = 0; j < present.length; j++) for (let i = 0; i < present.length; i++) if (present[j].y < present[i].y) [present[i], present[j]] = [present[j], present[i]];
    this.at.clear();
    const said = world.speech && this.speech?.it === world.speech ? world.speech : null;
    const speaker = said ? this.walkers.get(said.who) : undefined;
    // On a slow machine, drawings stay up longer.
    const slow = Math.max(1, Math.min(2.5, this.cost / 0.02));
    for (const b of present) {
      const actor = ix.actor(b.id);
      // A game's own creature first: two games may use one name for different people.
      const creature = creatureOf(ix.game.id, b.id);
      const role = creature ? null : roleOf(actor);
      const walker = this.walkers.get(b.id) ?? new Walker(b.id, b);
      this.walkers.set(b.id, walker);
      const talking = said?.who === b.id;
      const moment = {
        t, dt,
        talk: talking ? this.mouth(t) : null,
        line: talking ? said!.text.trim() : null,
        look: speaker && !talking ? { x: speaker.x, y: speaker.y - 54 } : b.id !== state.ego && !said && this.walkers.get(state.ego) ? { x: this.walkers.get(state.ego)!.x, y: this.walkers.get(state.ego)!.y - 54 } : this.mouse && this.mouse.y < ROOM && !world.locked ? { x: this.mouse.x + cam, y: this.mouse.y } : null,
        busy: b.id === state.ego && t - this.acted.since < 0.55 && !b.leg,
        hold: (b.leg ? ONES : TWOS) * slow,
        onStep: (x: number) => this.sound.step(art?.air, (x - cam) / WIDE),
      };
      if (!role) {
        const img = pose(world, b);
        walker.move(part, moment, null);
        if (creature) {
          const to = moment.look ? Math.max(-1, Math.min(1, (moment.look.x - walker.x) / 50)) : 0;
          const { mouth, top } = creature(live, walker.x, walker.y, { t, open: moment.talk ? moment.talk.open : null, to, dark: states.gloom === 1 });
          this.at.set(b.id, { x: mouth[0] - cam, y: mouth[1], top, color: colorFor(actor.color), here: true });
          continue;
        }
        picture(g, img, Math.round((walker.x - img[0].length / 2) * S) + ox, Math.round((walker.y - img.length) * S), b.face === 'W');
        if (b.id === 'stallMan') shoes(live, walker.x, walker.y, talking, t);
        this.at.set(b.id, { x: walker.x - cam, y: walker.y - img.length + 12, top: walker.y - img.length, color: colorFor(actor.color), here: true });
        continue;
      }
      walker.move(part, moment, role);
      // Nobody is drawn who can't be seen.
      const near = walker.x - cam > -46 && walker.x - cam < WIDE + 46;
      if (near && !art?.noShadows && !role.look.above) ground(g, walker.x * S + ox, walker.y * S, light.ground ?? 0.55);
      const { mouth, top } = walker.draw(near ? g : null, ox, role, light, art?.lamps, moment);
      this.at.set(b.id, { x: mouth.x - cam, y: mouth.y, top, color: colorFor(actor.color), here: mouth.x - cam > -4 && mouth.x - cam < WIDE + 4 });
    }
    art?.over?.(live, t, states);
  }

  /** The game moved on by a tick, or by a few. */
  private advance(world: World, t: number): void {
    const cut = world.room.id !== this.room;
    if (cut) {
      if (this.room) {
        // Keep the last picture of the place before.
        const keep = sheet(WIDE * S, ROOM * S);
        keep.getContext('2d')!.drawImage(this.screen, 0, 0);
        this.old = { canvas: keep, since: t };
      }
      this.room = world.room.id;
      this.walkers.clear();
      this.sound.room(world.room.id, artsOf(world.ix.game.id)[world.room.id]?.air);
    }
    const jump = cut || Math.abs(world.scroll - this.camera.to) > 40;
    this.camera.from = jump ? world.scroll : this.camera.to;
    this.camera.to = world.scroll;
    for (const [id, walker] of this.walkers) {
      const b = world.bodies.get(id);
      if (b && actorRoom(world.ix, world.state, id) === world.room.id) walker.tick(b);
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
    const { speech, g, big } = this;
    if (!speech?.it || speech.it !== world.speech) return;
    const { who, text } = speech.it;
    const age = t - speech.since;
    const plain = text.replace(/\s+/g, ' ').trim();
    if (world.state.ended && who === 'narrator') return finale(g, world.state.ended, !world.state.ending || world.state.ending === 'theEnd', t - this.ended, world.room.id, world.ix.game.id);
    if (who === 'narrator') return caption(g, plain, age, big, { low: world.room.id === 'title', alarm: plain === DOOMED, heard: /^["“].*["”]$/.test(plain) });
    const at = this.at.get(who);
    if (at?.here) return balloon(g, plain, at, age, big);
    // Said by somebody who isn't in the picture: from whichever side they'd be on.
    const b = world.bodies.get(who);
    const right = b && b.room === world.room.id ? b.x - this.camera.at > WIDE / 2 : true;
    balloon(g, plain, { x: right ? 250 : 70, y: 74, top: 58, color: colorFor(world.ix.actor(who).color), here: false }, age, big);
  }

  private below(world: World, t: number): void {
    this.front ??= board();
    this.g.drawImage(this.front, 0, ROOM * S);
    const spot: Spot | null = this.mouse && this.page?.open ? spotAt(world, this.top, this.mouse.x, this.mouse.y) : null;
    panel(this.g, world, this.top, { spot, pressed: this.pressed }, t, this.big);
  }
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const holes: CanvasPattern[] = [];
/** Takes dots out of a picture, more of them the older it gets, in an order that never looks like noise. */
function dissolve(c: Sheet, age: number): void {
  const g = c.getContext('2d')!;
  const n = Math.min(15, Math.floor(age * 16));
  if (!holes[n]) {
    const tile = sheet(8, 8);
    const to = tile.getContext('2d')!;
    for (let i = 0; i < 16; i++) if (BAYER[i] <= n) to.fillRect((i & 3) * 2, (i >> 2) * 2, 2, 2);
    holes[n] = g.createPattern(tile, 'repeat')!;
  }
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = holes[n];
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'source-over';
}

const grounds = new Map<number, Sheet>();
/** What somebody takes away from the ground they stand on. */
function ground(g: CanvasRenderingContext2D, x: number, y: number, dark: number): void {
  let c = grounds.get(dark);
  if (!c) {
    c = sheet(54, 14);
    const to = c.getContext('2d')!;
    to.fillStyle = '#08051a';
    for (let j = 0; j < 14; j++) for (let i = 0; i < 54; i++) {
      const d = Math.hypot((i - 26.5) / 27, (j - 6.5) / 6.6);
      // Solid in the middle, and a weave around it.
      if (d > 1 || (d > 0.78 && (i + j) & 1)) continue;
      to.globalAlpha = dark * (d < 0.5 ? 0.85 : 0.6);
      to.fillRect(i, j, 1, 1);
    }
    grounds.set(dark, c);
  }
  g.drawImage(c, Math.round(x) - 27, Math.round(y) - 8);
}

/** All anybody has ever seen of the man in the stall. */
function shoes(l: Live, x: number, y: number, talking: boolean, t: number): void {
  const tap = talking && Math.sin(t * 12) > 0 ? 1 : 0;
  for (const [d, up] of [[-5, tap], [4.5, 0]]) {
    l.put(`shoe ${up}`, 0, 0, 14, 12, (p) => {
      p.fill([3, 0, 9, 0, 9, 6, 3, 6], STUFF.teal, (_, __, u) => 5 - u * 2, { ink: true });
      p.fill([2, 5, 8, 5, 12.5, 7.5 - up, 13, 10 - up, 2, 10], STUFF.wood, (_, __, u, v) => 5.5 - v * 2.4 - u * 0.6, { ink: true, edge: 1 }).line([5, 6, 7.5, 6.5], STUFF.cream, 6).box(2, 9.5, 5, 0.5, STUFF.night, 1);
    }, { dx: x + d - 7, dy: y - 10.5 });
  }
}

const colorFor = (n: number): string => mix(`#${(PALETTE[n] ?? PALETTE[colorOf('1')]).map((v) => v.toString(16).padStart(2, '0')).join('')}`, '#ffffff', 0.15);
