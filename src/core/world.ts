/**
 * Runs a game one frame at a time: walking, talking, the camera and the mouse.
 * Movement and camera follow ScummVM's SCUMM v6 engine step for step, so a run ends up
 * looking the same in both players. No browser APIs here; tests run it directly.
 */
import type { Facing, Game, Line, Moment, Point, Room, Step, Image } from '../format/types.ts';
import {
  COLOR, INV_ARROW_X, INV_COLS, INV_COL_W, INV_SLOTS, INV_Y, KID_GAP, ROOM_H, ROOM_TOP, TALK_BASE, TALK_PER_CHAR,
  TICKS_PER_FRAME, VERB_COLS, VERB_COL_W, VERB_Y, WALK_SPEED,
} from '../format/screen.ts';
import { heard } from '../format/spoken.ts';
import { paginate } from '../format/text.ts';
import { SYLLABLE_FRAMES, babble } from './synth.ts';
import {
  type Command, type State, Index, actorRoom, applyStep, arrival, beat, doomOf, findRule, isWon, inPlace, inventory, isMoot, needsSecond, newState, nextKid, test, ticking,
} from './logic.ts';
import { type Mind, addBond, choose, friendOf, newMind, notice } from './talk.ts';

type Script = Generator<void, void, void>;

export interface Body {
  id: string;
  room: string;
  x: number;
  y: number;
  face: Facing;
  /** Frames spent on the current walk, for the walking pictures. */
  steps: number;
  leg: { from: Point; to: Point; dx: number; dy: number; fx: number; fy: number } | null;
}

/** What the player hears about it when they can no longer win. */
export type Warn = 'quiet' | 'tell' | 'undo';
export const DOOMED = 'You can no longer win.';
/** Sixtieths of a second from the last word of a page to the next page. */
const BREATH = 12;

export interface Save {
  state: State;
  mind?: Mind;
  bodies: Pick<Body, 'id' | 'room' | 'x' | 'y' | 'face'>[];
}

/** Left edge of an actor's picture. SCUMM's mirrored pictures land one pixel further right. */
export const actorLeft = (b: Body, img: Image): number => b.x - img[0].length / 2 + (b.face === 'W' ? 1 : 0);

/** The picture an actor shows right now. */
export function pose(world: World, b: Body): Image {
  const { costume } = world.ix.actor(b.id);
  const set = (b.face === 'N' ? costume.N : b.face === 'S' ? costume.S : costume.E) ?? costume.S;
  if (b.leg) return set.walk[(b.steps >> 1) % set.walk.length];
  if (world.speech?.who === b.id && (world.frame >> 1) % 2) return set.talk;
  return set.stand;
}

export class World {
  readonly ix: Index;
  state: State;
  /** What the kids know and feel, and what's been said. */
  mind: Mind;
  readonly bodies = new Map<string, Body>();
  room: Room;
  cameraX = 160;
  mouse = { x: 160, y: 100 };
  /** Speech on screen, or null. */
  speech: { who: string; text: string; color: number; ticks: number } | null = null;
  /** Says a page of speech out loud, and tells how many sixtieths of a second that takes. Without it, nothing is spoken. */
  speak: ((who: string, text: string) => number) | null = null;
  /** The syllable somebody starts on this frame, for the sound of talking. */
  syllable: { who: string; which: number } | null = null;
  /** What's left of the page being spoken. */
  private babble: { who: string; frame: number; sounds: (number | null)[] } | null = null;
  /** Everything said so far. ScummVM leaves out what isn't `present`: said by somebody who isn't in the room, or while whoever the camera follows is gone. */
  readonly transcript: { text: string; color: number; present: boolean }[] = [];
  verb = 'walk';
  first: string | null = null;
  second: string | null = null;
  /** The player is waiting for a second object. */
  wantsSecond = false;
  /** A cutscene or an action is running and the mouse is off. */
  locked = true;
  frame = 0;
  /** The command being carried out, and every one that has been since this World began, oldest first. */
  doing: Command | null = null;
  readonly did: Command[] = [];
  /** What a view without a classic screen is pointing at. Undefined means the mouse decides. */
  private aimed: string | null | undefined;

  private script: Script | null;
  private cameraDest = 160;
  private cameraChasing = false;
  /** A cutscene is looking somewhere else, so the camera ignores the kid. */
  private cutaway = false;
  /** With `undo`, the game as it was just before the command that ruined it. */
  before: Save | null = null;
  warn: Warn;
  /** The player has been told, or chose not to be. */
  private doomed = false;
  /** The game before the latest command, until it's ruined. */
  private last: Save | null = null;
  /** First inventory slot on screen. */
  invTop = 0;

  constructor(game: Game, save?: Save, warn: Warn = 'tell') {
    this.ix = new Index(game);
    this.warn = warn;
    this.state = newState(this.ix);
    this.mind = newMind(this.ix);
    for (const a of game.actors) {
      this.bodies.set(a.id, { id: a.id, room: a.at.room, x: a.at.x, y: a.at.y, face: a.at.face, steps: 0, leg: null });
    }
    if (save) {
      // A save may be older than some of what a state holds now.
      const { flags, objects, clocks } = this.state;
      const kept = structuredClone(save.state);
      this.state = { ...this.state, ...kept, flags: { ...flags, ...kept.flags }, objects: { ...objects, ...kept.objects }, clocks: { ...clocks, ...kept.clocks } };
      if (save.mind) this.mind = structuredClone(save.mind);
      for (const b of save.bodies) Object.assign(this.bodies.get(b.id)!, b);
    }
    this.doomed = !!doomOf(this.ix, this.state);
    this.room = this.ix.room(this.ego.room);
    this.lookAtEgo();
    this.script = save ? null : this.opening();
    this.locked = !save;
  }

  /** Everything needed to carry on later. Only complete while the player is free to act. */
  save(): Save {
    return {
      state: structuredClone(this.state),
      mind: structuredClone(this.mind),
      bodies: [...this.bodies.values()].map(({ id, room, x, y, face }) => ({ id, room, x, y, face })),
    };
  }

  get ego(): Body {
    return this.bodies.get(this.state.ego)!;
  }

  /** The tune that should be playing. */
  get tune(): string | undefined {
    if (isWon(this.ix, this.state) && this.ix.game.finale) return this.ix.game.finale;
    return this.state.tune ?? (this.state.hush ? undefined : this.room.tune);
  }

  /** Nothing is happening and the player can act. */
  get idle(): boolean {
    return !this.script && !this.speech && [...this.bodies.values()].every((b) => !b.leg) && !this.cameraMoving;
  }

  private get cameraMoving(): boolean {
    return this.cameraChasing || Math.abs(this.cameraDest - this.cameraX) >= 8;
  }

  /** A cutscene is looking at another place than where the kid is. */
  get elsewhere(): boolean {
    return this.cutaway;
  }

  /** Left edge of the visible part of the room. */
  get scroll(): number {
    return ((this.cameraX >> 3) - 20) * 8;
  }

  tick(): void {
    this.frame++;
    if (this.speech && (this.speech.ticks -= TICKS_PER_FRAME) <= 0) this.speech = null;
    if (this.script?.next().done) this.script = null;
    this.talk();
    for (const b of this.bodies.values()) if (b.leg) this.stepWalk(b);
    this.moveCamera();
    this.hover();
  }

  private talk(): void {
    this.syllable = null;
    if (!this.speech || !this.babble) return;
    const { who, sounds, frame } = this.babble;
    const which = frame % SYLLABLE_FRAMES ? null : sounds[frame / SYLLABLE_FRAMES];
    this.babble.frame++;
    if (which != null) this.syllable = { who, which };
  }

  // ---- Input ----

  moveMouse(x: number, y: number): void {
    this.mouse = { x, y };
    this.aimed = undefined;
    this.hover();
  }

  /** Point at something, or at nothing, wherever it would be on the classic screen. It lasts until the next `aim` or `moveMouse`. */
  aim(id: string | null): void {
    this.aimed = id;
    this.hover();
  }

  click(x: number, y: number, right = false): void {
    this.moveMouse(x, y);
    if (this.locked) return;
    const verb = this.verbAt(x, y);
    if (verb) return this.chooseVerb(verb);
    const arrow = this.arrowAt(x, y);
    if (arrow) {
      this.invTop += arrow * INV_COLS;
      return;
    }
    if (right) this.selectVerb('whatis');
    const target = this.thingAt(x, y);
    if (target) return this.pick(target);
    if (y < ROOM_TOP || y >= ROOM_TOP + ROOM_H) {
      this.script = null;
      this.hover();
      return;
    }
    this.walk({ x: x + this.scroll, y: y - ROOM_TOP });
  }

  /** Walk to a point in the room. */
  walk(to: Point): void {
    if (this.locked) return;
    // Interrupt whatever walk the last command started.
    this.script = null;
    this.selectVerb('walk');
    this.walkTo(this.ego, to);
  }

  /** A whole command at once, as if its verb and things had been clicked one by one. */
  order({ verb, a, b }: Command): void {
    this.chooseVerb(verb);
    this.pick(a);
    if (b) this.pick(b);
  }

  chooseVerb(verb: string): void {
    if (this.locked || this.state.dropped.includes(verb)) return;
    this.selectVerb(verb);
    if (verb === 'newkid') {
      this.script = null;
      this.state.ego = nextKid(this.ix, this.state);
      this.invTop = 0;
      this.lookAtEgo();
      this.selectVerb('walk');
    }
  }

  /** Something happened to the game instead of in it. Any click cuts it short, and it changes nothing but what has been said. */
  moment(id: Moment): void {
    const steps = this.ix.game.moments?.[id];
    if (steps && this.idle && !this.locked && !this.wantsSecond) this.script = this.run(steps);
  }

  /** Skip the line being spoken. */
  skip(): void {
    this.speech = null;
  }

  private selectVerb(verb: string): void {
    this.verb = verb;
    this.first = this.second = null;
    this.wantsSecond = false;
  }

  /** Click on something: the first or the second thing of a command, which starts once it's complete. */
  pick(target: string): void {
    if (this.locked) return;
    this.script = null;
    if (this.wantsSecond) {
      if (target === this.first) return;
      this.second = target;
    } else {
      this.first = target;
      if (needsSecond(this.ix, this.verb, target)) {
        this.wantsSecond = true;
        return;
      }
    }
    this.script = this.perform({ verb: this.verb, a: this.first!, ...(this.second ? { b: this.second } : {}) });
  }

  private hover(): void {
    if (this.script || this.locked) return;
    const target = this.aimed === undefined ? this.thingAt(this.mouse.x, this.mouse.y) : this.aimed && this.inReach(this.aimed) ? this.aimed : null;
    if (this.wantsSecond) this.second = target === this.first ? null : target;
    else this.first = target;
  }

  verbAt(x: number, y: number): string | null {
    const row = Math.floor((y - VERB_Y) / 8);
    const col = Math.floor(x / VERB_COL_W);
    const v = row >= 0 ? this.ix.game.verbs[row * VERB_COLS + col] : undefined;
    return v && !this.state.dropped.includes(v.id) && y < INV_Y && x - col * VERB_COL_W < v.name.length * 8 ? v.id : null;
  }

  /** The furthest the inventory scrolls: just enough to show the last thing. */
  private get invMax(): number {
    const rows = Math.ceil(inventory(this.state, this.state.ego).length / INV_COLS);
    return Math.max(0, rows * INV_COLS - INV_SLOTS);
  }

  /** Whether there is more inventory above (-1) or below (1) what's showing. */
  canScroll(way: -1 | 1): boolean {
    return way < 0 ? this.invTop > 0 : this.invTop < this.invMax;
  }

  arrowAt(x: number, y: number): -1 | 1 | null {
    if (x < INV_ARROW_X || x >= INV_ARROW_X + 8 || y < INV_Y) return null;
    const way = y < INV_Y + 8 ? -1 : 1;
    return this.canScroll(way) ? way : null;
  }

  /** Whether something is in the room on screen, or carried by the kid being played. */
  inReach(id: string): boolean {
    if (this.ix.actors.has(id)) return id !== this.state.ego && actorRoom(this.ix, this.state, id) === this.room.id;
    return inventory(this.state, this.state.ego).includes(id) || (this.room.objects.some((o) => o.id === id && !o.scenery) && inPlace(this.ix, this.state, id));
  }

  thingAt(x: number, y: number): string | null {
    if (y >= INV_Y) {
      const slot = Math.floor((y - INV_Y) / 8) * INV_COLS + Math.floor(x / INV_COL_W);
      const item = slot < INV_SLOTS ? inventory(this.state, this.state.ego)[slot + this.invTop] : undefined;
      return item && x % INV_COL_W < this.ix.object(item).name.length * 8 ? item : null;
    }
    const ry = y - ROOM_TOP;
    if (ry < 0 || ry >= ROOM_H) return null;
    const strip = (x + this.scroll) >> 3;
    for (const a of this.ix.game.actors) {
      const b = this.bodies.get(a.id)!;
      if (a.id === this.state.ego || actorRoom(this.ix, this.state, a.id) !== this.room.id) continue;
      const img = pose(this, b);
      // ScummVM counts an actor's strips to a pixel past the picture, whichever way it faces.
      const left = b.x - img[0].length / 2;
      const height = a.costume.S.stand.length;
      if (strip >= left >> 3 && strip <= (left + img[0].length + 1) >> 3 && ry >= b.y - height && ry <= b.y) return a.id;
    }
    const rx = x + this.scroll;
    const hit = this.room.objects.find(
      (o) => !o.scenery && inPlace(this.ix, this.state, o.id) && rx >= o.x && rx < o.x + o.w && ry >= o.y && ry < o.y + o.h);
    return hit?.id ?? null;
  }

  /** The line above the verbs, e.g. "Give jar of pickles to snack clerk". */
  sentence(): string {
    const name = (id: string | null) => (id ? this.ix.thing(id).name : '');
    const v = this.ix.verb(this.verb);
    return `${v.name} ${name(this.first)} ${this.wantsSecond ? v.prep : ''} ${name(this.second)}`;
  }

  // ---- Commands ----

  private *opening(): Script {
    yield* this.run(this.ix.game.start.do);
    // Whatever is there from the start is no news to anybody.
    notice(this.ix, this.state, this.mind);
    this.unlock();
  }

  private *perform(cmd: Command): Script {
    this.doing = cmd;
    const spot = this.approach(cmd);
    if (spot) {
      this.walkTo(this.ego, spot);
      while (this.ego.leg) yield;
      this.ego.face = spot.face;
    }
    this.locked = true;
    this.did.push(cmd);
    const running = ticking(this.ix, this.state);
    // Once a clock is ticking, the choice to go back to is the one that started it.
    if (!this.doomed && !(running.length && this.last)) this.last = this.save();
    const rule = findRule(this.ix, this.state, cmd);
    if (rule) yield* this.run(rule.do, cmd);
    for (const c of ticking(this.ix, this.state)) if (running.includes(c)) yield* this.run(beat(this.state, c));
    const news = this.state.ended ? null : notice(this.ix, this.state, this.mind);
    if (news && this.ix.game.aside) yield* this.discuss(this.ix.game.aside, news.who, this.state.ego, news.fact);
    if (!this.doomed && doomOf(this.ix, this.state)) {
      this.doomed = true;
      this.before = this.last;
      if (this.warn !== 'quiet') yield* this.say('narrator', DOOMED);
    }
    this.unlock();
  }

  private unlock(): void {
    this.doing = null;
    if (this.state.ended) return;
    this.locked = false;
    this.selectVerb('walk');
  }

  /** Where to stand for a command: by the second thing if it's in the room, else by the first. */
  private approach(cmd: Command): (Point & { face: Facing }) | null {
    if (this.ix.verb(cmd.verb).far) return null;
    const mine = inventory(this.state, this.state.ego);
    const target = [cmd.b, cmd.a].find((id) => id && !mine.includes(id));
    if (!target) return null;
    const actor = this.ix.actors.get(target);
    if (!actor?.kid) return (actor ?? this.ix.object(target)).stand!;
    const other = this.bodies.get(target)!;
    const left = this.ego.x <= other.x;
    return { x: other.x + (left ? -KID_GAP : KID_GAP), y: other.y, face: left ? 'E' : 'W' };
  }

  private *run(steps: Step[], cmd?: Command): Script {
    for (const step of steps) {
      if (this.state.ended) return;
      if ('if' in step) {
        yield* this.run(test(this.ix, this.state, step.if) ? step.then : (step.else ?? []), cmd);
        continue;
      }
      if (isMoot(this.state, step)) continue;
      applyStep(this.ix, this.state, step, cmd);
      if ('take' in step) this.invTop = this.invMax;
      this.invTop = Math.min(this.invTop, this.invMax);
      if ('say' in step) yield* this.say(step.say === 'ego' ? this.state.ego : step.say, step.line, step.aloud);
      else if ('talk' in step) {
        const { ego } = this.state;
        const friend = friendOf(this.ix, this.state);
        const it = cmd && this.ix.actors.has(cmd.a) ? cmd.a : null;
        const who = step.who === 'ego' ? ego : step.who === 'friend' ? friend : step.who === 'it' ? it : step.who;
        if (who) yield* this.discuss(step.talk, who, step.who !== 'ego' ? ego : it && this.ix.actor(it).kid ? it : friend);
      } else if ('bond' in step) {
        const to = step.to === 'it' ? cmd?.a : step.to === 'other' ? cmd?.b : step.to;
        if (to) addBond(this.mind, this.state.ego, to, step.bond);
      } else if ('wait' in step) for (let t = 0; t < step.wait; t += TICKS_PER_FRAME) yield;
      else if ('walk' in step) {
        const b = this.bodies.get(step.walk === 'ego' ? this.state.ego : step.walk)!;
        this.walkTo(b, step.to, !this.ix.actor(b.id).kid);
        while (b.leg) yield;
      } else if ('face' in step) this.bodies.get(step.face === 'ego' ? this.state.ego : step.face)!.face = step.to;
      else if ('goto' in step) {
        Object.assign(this.ego, { room: step.goto, ...arrival(this.ix, this.state.ego, step.at), leg: null });
        this.lookAtEgo();
        yield;
      } else if ('lost' in step) {
        this.cutaway = false;
        this.invTop = 0;
        this.lookAtEgo();
        yield;
      } else if ('place' in step) {
        Object.assign(this.bodies.get(step.place)!, { room: step.room, x: step.at.x, y: step.at.y, face: step.at.face, leg: null });
      } else if ('cut' in step) {
        this.cutaway = true;
        this.room = this.ix.room(step.cut);
        this.cameraX = this.cameraDest = this.clampCamera(step.x);
        this.cameraChasing = false;
        yield;
      } else if ('back' in step) {
        this.cutaway = false;
        this.lookAtEgo();
        yield;
      } else if ('end' in step) {
        if (this.last && !isWon(this.ix, this.state)) this.before = this.last;
        for (;;) yield* this.say('narrator', step.end);
      }
    }
  }

  /** Says something put together from whatever pieces fit. */
  private *discuss(talk: string, who: string, you: string | null, news?: string): Script {
    for (const part of this.ix.game.talks!.find((t) => t.id === talk)!.parts) {
      const piece = choose(this.ix, this.state, this.mind, talk, part, { who, you, news });
      if (!piece) continue;
      yield* this.say(who, piece.line);
      if (piece.last) return;
    }
  }

  private *say(who: string, line: Line, aloud = false): Script {
    const color = who === 'narrator' ? COLOR.narrator : this.ix.actor(who).color;
    const whole = typeof line === 'string' ? line : line[this.state.ego];
    const words = heard(who, whole, aloud);
    const inRoom = (id: string) => actorRoom(this.ix, this.state, id) === this.room.id;
    for (const [i, text] of paginate(whole).entries()) {
      this.speech = { who, text, color, ticks: TALK_BASE + TALK_PER_CHAR * text.length };
      // Whoever plays the sound says how long it takes, and the words stay up until it's over.
      if (words[i] && this.speak) this.speech.ticks = Math.max(this.speech.ticks, this.speak(who, words[i]) + BREATH);
      this.babble = who !== 'narrator' && this.ix.actor(who).voice ? { who, frame: 0, sounds: babble(text) } : null;
      this.transcript.push({ text, color, present: (this.cutaway || inRoom(this.state.ego)) && (who === 'narrator' || inRoom(who)) });
      while (this.speech) yield;
    }
  }

  // ---- Movement: Actor::calcMovementFactor and Actor::actorWalkStep ----

  private walkTo(b: Body, to: Point, anywhere = false): void {
    const { x1, y1, x2, y2 } = this.room.walk;
    const dest = anywhere ? to : { x: Math.min(x2, Math.max(x1, to.x)), y: Math.min(y2, Math.max(y1, to.y)) };
    const diffX = dest.x - b.x;
    const diffY = dest.y - b.y;
    if (!diffX && !diffY) {
      b.leg = null;
      return;
    }
    let dy = diffY ? Math.sign(diffY) * WALK_SPEED.y * 65536 : 0;
    let dx = diffY ? Math.trunc((dy * diffX) / diffY) : WALK_SPEED.y * 65536 * diffX;
    if (Math.abs(Math.trunc(dx / 65536)) > WALK_SPEED.x) {
      dx = Math.sign(diffX) * WALK_SPEED.x * 65536;
      dy = Math.trunc((dx * diffY) / diffX);
    }
    b.leg = { from: { x: b.x, y: b.y }, to: dest, dx, dy, fx: 0, fy: 0 };
    b.face = Math.abs(diffY) * 3 > Math.abs(diffX) ? (diffY > 0 ? 'S' : 'N') : diffX > 0 ? 'E' : 'W';
  }

  private stepWalk(b: Body): void {
    const leg = b.leg!;
    b.steps++;
    const advance = (pos: number, frac: number, delta: number, from: number, to: number): [number, number] => {
      const sum = pos * 65536 + frac + (delta >> 8) * 255;
      const next = Math.floor(sum / 65536);
      return [Math.abs(next - from) > Math.abs(to - from) ? to : next, sum - next * 65536];
    };
    [b.x, leg.fx] = advance(b.x, leg.fx, leg.dx, leg.from.x, leg.to.x);
    [b.y, leg.fy] = advance(b.y, leg.fy, leg.dy, leg.from.y, leg.to.y);
    if (b.x === leg.to.x && b.y === leg.to.y) {
      b.leg = null;
      b.steps = 0;
    }
  }

  // ---- Camera: ScummEngine::setCameraFollows and ScummEngine::moveCamera ----

  private clampCamera(x: number): number {
    return Math.min(this.room.image[0].length - 160, Math.max(160, x));
  }

  private lookAtEgo(): void {
    if (this.room.id !== this.ego.room) this.room = this.ix.room(this.ego.room);
    else {
      const strip = (this.ego.x >> 3) - (this.scroll >> 3);
      if (this.frame && strip >= 10 && strip <= 30) return;
      if (this.frame && Math.abs(this.ego.x - this.cameraX) <= 160) {
        this.cameraDest = this.clampCamera(this.ego.x);
        return;
      }
    }
    this.cameraX = this.cameraDest = this.clampCamera(this.ego.x);
    this.cameraChasing = false;
  }

  private moveCamera(): void {
    this.cameraX &= ~7;
    const strip = (this.ego.x >> 3) - (this.scroll >> 3);
    if (!this.cutaway && (strip < 10 || strip > 30)) this.cameraChasing = true;
    if (this.cameraChasing) this.cameraDest = this.ego.x;
    this.cameraDest = this.clampCamera(this.cameraDest);
    const before = this.cameraX;
    if (this.cameraX < this.cameraDest) this.cameraX += 8;
    if (this.cameraX > this.cameraDest) this.cameraX -= 8;
    if (this.cameraX >> 3 === this.ego.x >> 3 || this.cameraX === before) this.cameraChasing = false;
  }
}
