/** Game rules without any timing or graphics. The player, the solver and the tests share this. */
import type { Actor, Clock, Cond, Doom, Game, RoomObject, Rule, Spot, Step, Verb } from '../format/types.ts';
import { KID_SPREAD } from '../format/screen.ts';

export interface State {
  ego: string;
  /** Where every kid is, and any other character a rule has moved. */
  rooms: Record<string, string>;
  flags: Record<string, boolean>;
  objects: Record<string, number>;
  /** Who holds what, in the order things were picked up. */
  held: { object: string; by: string }[];
  /** Things a rule removed from the game. */
  gone: string[];
  hidden: string[];
  /** Kids who are gone for good, and which of the game's losses took them. */
  lost: Record<string, string>;
  ended: string | null;
  /** Which of the game's endings that was, if it has names for them. */
  ending: string | null;
  /** Beats each clock has gone through. */
  clocks: Record<string, number>;
  /** The music has stopped for good. */
  hush: boolean;
  /** A tune that plays whatever the room. */
  tune: string | null;
  /** Verbs that are no longer on the screen. */
  dropped: string[];
}

export interface Command {
  verb: string;
  a: string;
  b?: string;
}

export class Index {
  readonly game: Game;
  readonly verbs = new Map<string, Verb>();
  readonly actors = new Map<string, Actor>();
  readonly objects = new Map<string, RoomObject & { room: string }>();

  constructor(game: Game) {
    this.game = game;
    for (const v of game.verbs) this.verbs.set(v.id, v);
    for (const a of game.actors) this.actors.set(a.id, a);
    for (const r of game.rooms) for (const o of r.objects) this.objects.set(o.id, { ...o, room: r.id });
  }

  verb(id: string): Verb {
    return must(this.verbs.get(id), 'verb', id);
  }
  actor(id: string): Actor {
    return must(this.actors.get(id), 'actor', id);
  }
  object(id: string): RoomObject & { room: string } {
    return must(this.objects.get(id), 'object', id);
  }
  room(id: string) {
    return must(this.game.rooms.find((r) => r.id === id), 'room', id);
  }
  thing(id: string): Actor | RoomObject {
    return this.actors.get(id) ?? this.object(id);
  }
  traits(id: string): string[] {
    return this.thing(id).traits;
  }
  kids(): Actor[] {
    return this.game.actors.filter((a) => a.kid);
  }
}

function must<T>(value: T | undefined, kind: string, id: string): T {
  if (value === undefined) throw new Error(`Unknown ${kind}: ${id}`);
  return value;
}

export function newState(ix: Index): State {
  const state: State = {
    ego: ix.game.start.kid,
    rooms: {},
    flags: {},
    objects: {},
    held: [],
    gone: [],
    hidden: [],
    lost: {},
    ended: null,
    ending: null,
    clocks: {},
    hush: false,
    tune: null,
    dropped: [],
  };
  for (const k of ix.kids()) state.rooms[k.id] = k.at.room;
  for (const f of ix.game.flags) state.flags[f] = false;
  for (const o of ix.objects.values()) state.objects[o.id] = o.state ?? 0;
  for (const c of ix.game.clocks ?? []) state.clocks[c.id] = 0;
  return state;
}

export const holder = (s: State, object: string) => s.held.find((h) => h.object === object)?.by;
export const inventory = (s: State, kid: string) => s.held.filter((h) => h.by === kid).map((h) => h.object);

export function actorRoom(ix: Index, s: State, id: string): string | null {
  if (s.hidden.includes(id)) return null;
  return s.rooms[id] ?? ix.actor(id).at.room;
}

/** Where a kid ends up on entering a room at a spot: each a little further in than the last. */
export function arrival(ix: Index, kid: string, at: Spot): Spot {
  const nth = ix.kids().findIndex((k) => k.id === kid);
  return { ...at, x: at.x + nth * (at.face === 'W' ? -KID_SPREAD : KID_SPREAD) };
}

/** Whether an object is showing in its room. */
export function inPlace(ix: Index, s: State, id: string): boolean {
  const o = ix.object(id);
  if (o.offstage || holder(s, id) || s.gone.includes(id)) return false;
  return !o.within || (s.objects[o.within.object] === o.within.state && inPlace(ix, s, o.within.object));
}

export function test(ix: Index, s: State, conds: Cond[] | undefined): boolean {
  return (conds ?? []).every((c) => {
    if ('flag' in c) return s.flags[c.flag] === c.is;
    if ('state' in c) return s.objects[c.state] === c.is;
    if ('kid' in c) return (s.ego === c.kid) === c.is;
    if ('actor' in c) return (actorRoom(ix, s, c.actor) === c.in) === c.is;
    return (holder(s, c.has) === s.ego) === c.is;
  });
}

export const matches = (ix: Index, pattern: string | undefined, id: string | undefined): boolean => {
  if (pattern === undefined || id === undefined) return pattern === id;
  if (pattern === '*') return true;
  if (pattern.startsWith('#')) return ix.traits(id).includes(pattern.slice(1));
  return pattern === id;
};

export function findRule(ix: Index, s: State, cmd: Command): Rule | undefined {
  return ix.game.rules.find(
    (r) => r.verb === cmd.verb && matches(ix, r.a, cmd.a) && matches(ix, r.b, cmd.b) && test(ix, s, r.when),
  );
}

/** Whether a verb wants a second object after this first one. */
export function needsSecond(ix: Index, verb: string, a: string): boolean {
  const v = ix.verb(verb);
  return !!v.prep && (v.promptOn ?? []).some((t) => ix.traits(a).includes(t));
}

/** Whether a step is about a kid who isn't there any more, and so doesn't happen. */
export const isMoot = (s: State, step: Step): boolean => {
  const who = 'say' in step ? step.say : 'talk' in step ? step.who : 'walk' in step ? step.walk : 'face' in step ? step.face
    : 'hide' in step ? step.hide : 'place' in step ? step.place : null;
  return who !== null && who in s.lost;
};

/** Apply the lasting effect of one step. Branches are the caller's job. */
export function applyStep(ix: Index, s: State, step: Step, cmd?: Command): void {
  if (isMoot(s, step)) return;
  if ('set' in step) s.flags[step.set] = step.to;
  else if ('state' in step) s.objects[step.state] = step.to;
  else if ('take' in step) {
    if (holder(s, step.take)) throw new Error(`${step.take} is already in someone's pocket`);
    s.held.push({ object: step.take, by: s.ego });
    s.objects[step.take] = 0;
  } else if ('lose' in step) {
    s.held = s.held.filter((h) => h.object !== step.lose);
    s.gone.push(step.lose);
    // It may never have been picked up, so take down its picture too.
    s.objects[step.lose] = 0;
  } else if ('handOver' in step) {
    s.held = s.held.map((h) => (h.object === cmd?.a && cmd.b ? { ...h, by: cmd.b } : h));
  } else if ('goto' in step) s.rooms[s.ego] = step.goto;
  else if ('hide' in step) {
    if (!s.hidden.includes(step.hide)) s.hidden.push(step.hide);
  }
  else if ('place' in step) {
    s.rooms[step.place] = step.room;
    s.hidden = s.hidden.filter((id) => id !== step.place);
  }
  else if ('end' in step) {
    s.ended = step.end;
    s.ending = step.as ?? null;
  } else if ('hush' in step) {
    s.hush = true;
    s.tune = null;
  } else if ('tune' in step) s.tune = step.tune;
  else if ('lost' in step) {
    const gone = s.ego;
    s.ego = nextKid(ix, s);
    s.lost[gone] = step.as;
    if (!s.hidden.includes(gone)) s.hidden.push(gone);
    s.held = s.held.map((h) => (h.by === gone ? { ...h, by: s.ego } : h));
  }
  else if ('rewind' in step) s.clocks[step.rewind] = 0;
  else if ('drop' in step && !s.dropped.includes(step.drop)) s.dropped.push(step.drop);
}

/** Whether the game is over and the player won. */
export const isWon = (ix: Index, s: State): boolean =>
  !!s.ended && (ix.game.endings?.find((e) => e.id === s.ending)?.good ?? true);

/** The choice that made this game impossible to win, if there was one. */
export const doomOf = (ix: Index, s: State): Doom | undefined =>
  s.ended ? undefined : ix.game.dooms?.find((d) => test(ix, s, d.when));

/** Clocks that are running. */
export const ticking = (ix: Index, s: State): Clock[] =>
  s.ended ? [] : (ix.game.clocks ?? []).filter((c) => s.clocks[c.id] < c.beats.length && test(ix, s, c.when));

/** Moves a clock on, and returns what happens. */
export const beat = (s: State, c: Clock): Step[] => c.beats[s.clocks[c.id]++];

export function runSteps(ix: Index, s: State, steps: Step[], cmd?: Command): void {
  for (const step of steps) {
    if (s.ended) return;
    if ('if' in step) runSteps(ix, s, test(ix, s, step.if) ? step.then : (step.else ?? []), cmd);
    else applyStep(ix, s, step, cmd);
  }
}

/** Whose turn it is after this kid, passing over any who are lost. The last one left stays. */
export function nextKid(ix: Index, s: State): string {
  const kids = ix.kids().map((k) => k.id);
  const at = kids.indexOf(s.ego);
  return [...kids.slice(at + 1), ...kids.slice(0, at)].find((k) => !(k in s.lost)) ?? s.ego;
}
