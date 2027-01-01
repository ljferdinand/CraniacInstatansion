/**
 * Proves a game can be won, and that no choice makes it unwinnable except those the game owns up to: its
 * dooms, and endings that aren't good ones.
 *
 * Trying every kid in every room with every item would take billions of situations. But kids can
 * walk back and forth, hand things to each other, and open and close a trunk as often as they like,
 * so situations that differ only in those ways are counted as one. What's left is the story: which
 * flags are set, what's been found and used, and which kids are cut off from the rest.
 */
import type { Clock, Cond, Game, Rule, Step } from '../format/types.ts';
import {
  type Command, type State, Index, actorRoom, beat, doomOf, findRule, holder, inPlace, isWon, matches, needsSecond, newState, nextKid, runSteps, test, ticking,
} from './logic.ts';

/** `null` means switching to the next kid. */
export type Move = Command | null;

export interface Solution {
  /** A list of commands that wins, or null if there is none. If the game names a good ending, it's the first one it names: the one every run has. */
  moves: Move[] | null;
  /** Commands leading to a situation the player can never win from, though no doom says so, or null if there is none. */
  deadEnd: Move[] | null;
  /** Commands that might find no rule to answer them. */
  unanswered: Command[];
  situations: number;
  /** Commands that bring about each doom and each named ending that can be reached. */
  dooms: Map<string, Move[]>;
  endings: Map<string, Move[]>;
  /** Commands that lose the first kid, for each way that can happen. */
  losses: Map<string, Move[]>;
  /** The same after losing a kid, or null if nobody can be lost or nobody can win after. */
  without: Move[] | null;
  /** Commands leading to a doom that isn't one, because the player could still win. Only looked for with `pastDoom`. */
  falseAlarm: Move[] | null;
}

/** Much faster than structuredClone, and a state is never deeper than this. */
const copy = (s: State): State => ({
  ...s, rooms: { ...s.rooms }, flags: { ...s.flags }, objects: { ...s.objects }, clocks: { ...s.clocks },
  lost: { ...s.lost }, held: [...s.held], gone: [...s.gone], hidden: [...s.hidden], dropped: [...s.dropped],
});

/** A command with every rule that could answer it, in order. */
interface Option {
  cmd: Command;
  rules: Rule[];
  /** Switches that could change the answer. */
  switches: Switch[];
}

/** Something a kid can open and close, or turn on and off, without changing anything else. */
interface Switch {
  object: string;
  /** What to do to it in state 0 and in state 1, and what that changes. */
  flips: { cmd: Command; sets: { state: string; to: number }[] }[];
}

/** One step of the story: a kid, a place, what they need or must not carry, and what they do. */
interface Deed {
  kid: string;
  room: string;
  cmd: Command;
  /** What this kid needs to have on them, and what they must not. */
  carry: string[];
  leave: string[];
  settings: [Switch, number][];
  /** Not a deed at all, but standing around until this clock has done its worst. */
  waiting?: Clock;
}

/** Kids who can all go to the same rooms. */
interface Group {
  kids: string[];
  rooms: string[];
}

/** Whether steps change the situation, rather than only talk about it. */
const lasting = (steps: Step[]): boolean =>
  steps.some((s) => ('if' in s ? lasting(s.then) || lasting(s.else ?? [])
    : !['say', 'talk', 'bond', 'wait', 'walk', 'face', 'cut', 'back', 'tune'].some((k) => k in s)));
const moves = (steps: Step[]): boolean => steps.some((s) => 'goto' in s || ('if' in s && (moves(s.then) || moves(s.else ?? []))));
const loses = (steps: Step[]): boolean => steps.some((s) => 'lost' in s || ('if' in s && (loses(s.then) || loses(s.else ?? []))));
const handsOver = (steps: Step[]): boolean => steps.some((s) => 'handOver' in s);
const conditions = (steps: Step[]): Cond[] =>
  steps.flatMap((s) => ('if' in s ? [...s.if, ...conditions(s.then), ...conditions(s.else ?? [])] : []));
const allConditions = (r: Rule): Cond[] => [...(r.when ?? []), ...conditions(r.do)];

export function solve(game: Game, { limit = 200_000, pastDoom = false } = {}): Solution {
  const ix = new Index(game);
  const kids = ix.kids().map((k) => k.id);
  const isItem = (id: string) => ix.objects.has(id) && ix.traits(id).includes('item');

  // ---- What can be said and what answers it ----

  const things = [...ix.actors.keys(), ...ix.objects.keys()].filter((id) => !ix.objects.get(id)?.scenery);
  const options: Option[] = [];
  const unanswered: Command[] = [];
  const consider = (cmd: Command) => {
    const rules: Rule[] = [];
    for (const r of game.rules) {
      if (r.verb !== cmd.verb || !matches(ix, r.a, cmd.a) || !matches(ix, r.b, cmd.b)) continue;
      rules.push(r);
      if (!r.when?.length) break;
    }
    // The last one listed has to work whatever the situation.
    if (cmd.verb !== 'walk' && (!rules.length || rules.at(-1)!.when?.length)) unanswered.push(cmd);
    if (rules.some((r) => lasting(r.do))) options.push({ cmd, rules, switches: [] });
  };
  for (const { id: verb } of game.verbs) {
    if (verb === 'newkid') continue;
    for (const a of things) {
      if (!needsSecond(ix, verb, a)) consider({ verb, a });
      else for (const b of things) if (b !== a) consider({ verb, a, b });
    }
  }
  const items = things.filter(isItem);
  const give = (item: string, kid: string): Command | undefined =>
    options.toSorted((x, y) => Number(y.cmd.verb === 'give') - Number(x.cmd.verb === 'give')).find((o) => o.cmd.a === item && o.cmd.b === kid && handsOver(o.rules[0].do) && !o.rules[0].when?.length)?.cmd;
  if (kids.length > 1) for (const i of items) for (const k of kids) if (!give(i, k)) throw new Error(`Kids can't hand ${i} to ${k}`);
  // Handing things over is built into how situations are grouped, so it isn't a step of the story.
  const story = options.filter((o) => !o.rules.some((r) => handsOver(r.do)));

  const switches: Switch[] = [];
  for (const { id } of ix.objects.values()) {
    const flips = [0, 1].flatMap((now) => {
      const found = story.flatMap(({ cmd, rules }) => {
        const [when] = rules[0].when ?? [];
        if (cmd.a !== id || cmd.b || rules[0].when?.length !== 1 || !('state' in when) || when.state !== id || when.is !== now) return [];
        const steps = rules[0].do.filter((s) => lasting([s]));
        const sets = steps.flatMap((s) => ('state' in s ? [s] : []));
        return sets.length === steps.length && sets.some((s) => s.state === id && s.to === 1 - now) ? [{ cmd, sets }] : [];
      });
      return found.slice(0, 1);
    });
    const [on, off] = flips.map((f) => f.sets.map((s) => s.state).sort().join());
    if (flips.length === 2 && on === off && flips[1].sets.every((s) => s.to === 0) && ix.object(id).state === undefined) switches.push({ object: id, flips });
  }
  const flipping = new Set(switches.flatMap((w) => w.flips.map((f) => JSON.stringify(f.cmd))));
  const deeds = story.filter((o) => !flipping.has(JSON.stringify(o.cmd)));
  /** What an object's being there, or a rule's fitting, could depend on. */
  const surroundings = (id: string | undefined): string[] => {
    const within = id && ix.objects.get(id)?.within?.object;
    return within ? [within, ...surroundings(within)] : [];
  };
  for (const o of deeds) {
    const seen = [...surroundings(o.cmd.a), ...surroundings(o.cmd.b), ...o.rules.flatMap(allConditions).flatMap((c) => ('state' in c ? [c.state] : []))];
    o.switches = switches.filter((w) => w.flips[0].sets.some((s) => seen.includes(s.state)));
  }
  const watchedFlags = [...(game.dooms ?? []), ...(game.clocks ?? [])].flatMap((x) => x.when).flatMap((c) => ('flag' in c ? [c.flag] : []));
  /** What a rule changes for good, apart from one flag. */
  const effects = (r: Rule, but: string) => JSON.stringify(r.do.filter((s) => lasting([s]) && !('set' in s && s.set === but)));
  const about = (r: Rule, f: string) => allConditions(r).some((c) => 'flag' in c && c.flag === f);
  /** Flags that only change what's said, like a radio being on: wherever a rule asks about one, the rule that answers otherwise does the same. */
  const idle = game.flags.filter((f) => !watchedFlags.includes(f) && options.every(({ rules }) => rules.every((r, i) => {
    if (!about(r, f)) return true;
    const rest = (r.when ?? []).filter((c) => !('flag' in c && c.flag === f));
    if (conditions(r.do).some((c) => 'flag' in c && c.flag === f)) return !lasting(r.do) || r.do.every((s) => !lasting([s]) || ('set' in s && s.set === f));
    // The next rule that is sure to fit whenever this one would, but for the flag.
    const other = rules.slice(i + 1).find((x) => (x.when ?? []).every((c) => JSON.stringify(rest).includes(JSON.stringify(c)) || ('flag' in c && c.flag === f)));
    return !!other && effects(other, f) === effects(r, f) && rules.slice(i + 1, rules.indexOf(other)).every((x) => effects(x, f) === effects(r, f));
  })));
  /** Flags that make a kid think twice: the first try only sets it. Trying twice counts as one step. */
  const second = new Map<Option, string>();
  for (const f of game.flags) {
    if (idle.includes(f) || watchedFlags.includes(f)) continue;
    const asking = options.filter((o) => o.rules.some((r) => about(r, f)));
    if (asking.length !== 1) continue;
    const [first] = asking[0].rules;
    const steps = first.do.filter((s) => lasting([s]));
    if (first.when?.length === 1 && about(first, f) && steps.length === 1 && 'set' in steps[0] && steps[0].set === f) second.set(asking[0], f);
  }
  const forgotten = [...idle, ...second.values()];

  const present = (s: State, id: string): boolean => {
    if (ix.actors.has(id)) return id !== s.ego && actorRoom(ix, s, id) === s.rooms[s.ego];
    return holder(s, id) === s.ego || (ix.object(id).room === s.rooms[s.ego] && inPlace(ix, s, id));
  };
  const answer = (s: State, { cmd, rules }: Option): Rule | undefined =>
    present(s, cmd.a) && (!cmd.b || present(s, cmd.b)) ? rules.find((r) => test(ix, s, r.when)) : undefined;
  const after = (s: State, cmd: Command, rule: Rule): State => {
    const next = copy(s);
    runSteps(ix, next, rule.do, cmd);
    return next;
  };
  const doors = story.filter((o) => o.rules.some((r) => moves(r.do)));

  // ---- Where a kid can stroll without changing anything ----

  const doorConds = [...new Map(doors.flatMap((o) => o.rules.flatMap(allConditions)).map((c) => [JSON.stringify(c), c])).values()];
  if (doorConds.some((c) => 'has' in c)) throw new Error('A way between rooms can’t depend on what a kid carries');
  if (doors.some((o) => o.switches.length)) throw new Error('A way between rooms can’t depend on a switch');
  const doorObjects = new Set(doors.map((o) => o.cmd.a).filter((id) => ix.objects.has(id)));
  for (const id of doorObjects) if (ix.object(id).within) doorObjects.add(ix.object(id).within!.object);
  const elsewhere = (s: State, kid: string) => JSON.stringify([
    { ...s.flags, ...Object.fromEntries(idle.map((f) => [f, false])) }, s.objects, s.held.map((h) => h.object + h.by).sort(), s.gone.toSorted(), s.hidden.toSorted(), s.ended, { ...s.rooms, [kid]: '' },
  ]);
  /** Rooms one stroll away, with the command that gets there. */
  const strolls = (s: State, kid: string, room: string): { room: string; cmd: Command }[] => {
    const here: State = { ...s, ego: kid, rooms: { ...s.rooms, [kid]: room } };
    const before = elsewhere(here, kid);
    return doors.flatMap((o) => {
      const rule = answer(here, o);
      if (!rule || !moves(rule.do)) return [];
      const next = after(here, o.cmd, rule);
      return elsewhere(next, kid) === before && next.rooms[kid] !== room ? [{ room: next.rooms[kid], cmd: o.cmd }] : [];
    });
  };
  const areaCache = new Map<string, string[]>();
  const left = (s: State): string[] => kids.filter((k) => !(k in s.lost));
  /** Every room this kid can stroll to and back from. */
  const area = (s: State, kid: string): string[] => {
    const here: State = { ...s, ego: kid };
    let key = `${kid} ${s.rooms[kid]} `;
    for (const c of doorConds) key += test(ix, here, [c]) ? 1 : 0;
    for (const id of doorObjects) key += `,${s.objects[id]}${s.gone.includes(id) ? 'x' : ''}`;
    let found = areaCache.get(key);
    if (!found) {
      const ways = new Map<string, string[]>();
      const queue = [s.rooms[kid]];
      for (const room of queue) {
        ways.set(room, strolls(s, kid, room).map((w) => w.room));
        for (const next of ways.get(room)!) if (!queue.includes(next)) queue.push(next);
      }
      const home = new Set([s.rooms[kid]]);
      for (let grew = true; grew; ) {
        grew = false;
        for (const [room, next] of ways) if (!home.has(room) && next.some((n) => home.has(n))) grew = !!home.add(room);
      }
      found = [...home].sort();
      areaCache.set(key, found);
    }
    return found;
  };

  const groupCache = new Map<string, Group[]>();
  const circleCache = new WeakMap<Group[], Map<string, string[]>>();
  const doorFlags = doorConds.flatMap((c) => ('flag' in c ? [c.flag] : []));
  const doorStates = [...doorObjects, ...doorConds.flatMap((c) => ('state' in c ? [c.state] : []))];
  const doorActors = doorConds.flatMap((c) => ('actor' in c ? [c.actor] : []));
  const watched = game.rules.flatMap(allConditions).flatMap((c) => ('actor' in c && kids.includes(c.actor) ? [c] : []));
  /** Kids who can go to all the same places. */
  const groups = (s: State): Group[] => {
    // Whatever decides who can stroll where. Few of these ever change, so most answers are already known.
    let key = '';
    for (const k of kids) key += `${k in s.lost ? '' : s.rooms[k]},`;
    for (const f of doorFlags) key += s.flags[f] ? 1 : 0;
    for (const o of doorStates) key += `,${s.objects[o]}${s.gone.includes(o) ? 'x' : ''}`;
    for (const a of doorActors) key += `,${actorRoom(ix, s, a)}`;
    const known = groupCache.get(key);
    if (known) return known;
    const out: Group[] = [];
    groupCache.set(key, out);
    for (const k of left(s)) {
      const rooms = area(s, k);
      if (watched.some((c) => c.actor === k && rooms.length > 1 && rooms.includes(c.in))) {
        throw new Error(`A rule asks if ${k} is in a room they can stroll out of, which the solver can't follow`);
      }
      const same = out.find((g) => g.rooms.join() === rooms.join());
      if (same) same.kids.push(k);
      else out.push({ kids: [k], rooms });
    }
    return out;
  };
  /** For each kid, everybody they can meet, and so share things with. */
  const circles = (s: State, all = groups(s)): Map<string, string[]> => {
    const known = circleCache.get(all);
    if (known) return known;
    const out = new Map<string, string[]>();
    circleCache.set(all, out);
    const roams = new Map(all.flatMap((g) => g.kids.map((k) => [k, g.rooms] as const)));
    for (const g of all) {
      const met = [...new Set(out.values())].filter((c) => c.some((k) => roams.get(k)!.some((r) => g.rooms.includes(r))));
      const circle = [...met.flat(), ...g.kids].sort((a, b) => kids.indexOf(a) - kids.indexOf(b));
      for (const k of circle) out.set(k, circle);
    }
    return out;
  };
  /** Whether anybody can get to a switch. */
  const inReach = (all: Group[], w: Switch): boolean => {
    const o = ix.object(w.object);
    const inside = o.within && switches.find((x) => x.object === o.within!.object);
    return all.some((g) => g.rooms.includes(o.room)) && (!o.within || (!!inside && inReach(all, inside)));
  };
  const set = (s: State, w: Switch, to: number) => {
    if (s.objects[w.object] !== to) for (const x of w.flips[1 - to].sets) s.objects[x.state] = x.to;
  };
  /** Turns a situation into the same one with everybody back in the first room they can reach, one kid holding the bags, and everything shut. */
  const settle = (s: State): State => {
    const out = s;
    const all = groups(s);
    const friends = circles(s, all);
    for (const g of all) for (const k of g.kids) out.rooms[k] = g.rooms[0];
    out.held = s.held.map((h) => ({ object: h.object, by: friends.get(h.by)![0] }));
    for (const w of switches) if (inReach(all, w)) set(out, w, 0);
    for (const f of forgotten) out.flags[f] = false;
    out.held.sort((a, b) => (a.object < b.object ? -1 : 1));
    out.gone.sort();
    out.hidden.sort();
    out.ego = left(s)[0];
    return out;
  };

  // ---- Every situation in the story ----

  /** What could be done in each room. Anything built into another room is out of the question. */
  const nearby = new Map(game.rooms.map((r) => [r.id, deeds.filter((o) =>
    [o.cmd.a, o.cmd.b].every((id) => !id || !ix.objects.has(id) || isItem(id) || ix.object(id).room === r.id))]));

  /** What each deed involves, and could depend on somebody carrying. */
  const asks = new Map(deeds.map((o) => [o, new Set([o.cmd.a, o.cmd.b, ...o.rules.flatMap(allConditions).map((c) => ('has' in c ? c.has : undefined))])]));
  const picky = new Set(deeds.filter((o) => o.rules.some((r) => allConditions(r).some((c) => 'has' in c))));
  const personal = new Set(deeds.filter((o) => doors.includes(o) || kids.includes(o.cmd.a) || kids.includes(o.cmd.b ?? '') ||
    o.rules.flatMap(allConditions).some((c) => 'kid' in c)));

  /** A situation as a short text. Everything is listed in the same order every time. */
  const name = (s: State): string => {
    let out = `${s.ending ?? s.ended ?? ''};`;
    for (const f in s.flags) out += s.flags[f] ? 1 : 0;
    for (const o in s.objects) out += s.objects[o];
    for (const a of game.actors) out += `,${s.rooms[a.id] ?? ''}`;
    for (const c in s.clocks) out += `,${s.clocks[c]}`;
    for (const h of s.held) out += `;${h.object},${h.by}`;
    return `${out};${s.gone.join()};${s.hidden.join()};${Object.values(s.lost).join()};${s.hush};${s.dropped.join()}`;
  };

  const start = newState(ix);
  runSteps(ix, start, game.start.do);
  const first = settle(copy(start));
  const states: State[] = [first];
  const seen = new Map([[name(first), 0]]);
  const from: ({ at: number; deed: Deed } | null)[] = [null];
  const parents: number[][] = [[]];
  let won = -1;
  /** Where each doom and ending first came up. */
  const doomedAt = new Map<string, number>();
  const endedAt = new Map<string, number>();
  const lostAt = new Map<string, number>();
  let wonWithout = -1;
  const main = game.endings?.find((e) => e.good)?.id;
  const isMain = (s: State) => isWon(ix, s) && (!main || !s.ending || s.ending === main);

  const record = (i: number, reached: State, deed: Deed) => {
    const next = settle(reached);
    const key = name(next);
    let at = seen.get(key);
    if (at === undefined) {
      at = states.length;
      seen.set(key, at);
      states.push(next);
      from.push({ at: i, deed });
      parents.push([]);
    }
    if (at !== i) parents[at].push(i);
  };

  for (let i = 0; i < states.length; i++) {
    if (states.length > limit) throw new Error(`More than ${limit} situations`);
    const s = states[i];
    const [lost, ...more] = Object.values(s.lost);
    if (lost !== undefined && !more.length && !lostAt.has(lost)) lostAt.set(lost, i);
    if (s.ended) {
      if (wonWithout < 0 && lost !== undefined && isMain(s)) wonWithout = i;
      // The first way to win, or the first that gets everybody through it.
      if (isMain(s) && (won < 0 || (lost === undefined && Object.keys(states[won].lost).length))) won = i;
      if (s.ending && !endedAt.has(s.ending)) endedAt.set(s.ending, i);
      continue;
    }
    const doom = doomOf(ix, s);
    if (doom) {
      if (!doomedAt.has(doom.id)) doomedAt.set(doom.id, i);
    }
    // How far a clock has got only matters once it has done something that can't be undone, so waiting goes straight there.
    for (const clock of ticking(ix, s)) {
      const later = copy(s);
      while (!later.ended && !(doomOf(ix, later) && !doom) && ticking(ix, later).includes(clock)) runSteps(ix, later, beat(later, clock));
      record(i, later, { kid: s.ego, room: s.rooms[s.ego], cmd: { verb: 'whatis', a: '' }, carry: [], leave: [], settings: [], waiting: clock });
    }
    // From here there's only waiting for the end.
    if (doom && !pastDoom) continue;
    const all = groups(s);
    const friends = circles(s, all);
    const free = switches.filter((w) => inReach(all, w));
    for (const g of all) {
      for (const kid of g.kids) {
        const bag = s.held.filter((h) => friends.get(kid)!.includes(h.by)).map((h) => h.object);
        const friend = friends.get(kid)!.find((k) => k !== kid);
        /** The kid carries some of what the friends have between them, and somebody else has the rest. */
        const pack = (mine: string[]) => s.held.map((h) => (bag.includes(h.object) ? { ...h, by: mine.includes(h.object) || !friend ? kid : friend } : h));
        const everything = pack(bag);
        const nothing = pack([]);
        for (const room of g.rooms) {
          const base: State = { ...s, ego: kid, rooms: { ...s.rooms, [kid]: room }, held: everything };
          for (const o of nearby.get(room)!) {
            // Friends who roam the same rooms share everything, so if it doesn't matter who does it, one of them will do.
            if (kid !== g.kids[0] && !personal.has(o)) continue;
            if (![o.cmd.a, o.cmd.b].every((id) => !id || (ix.actors.has(id) ? id !== kid && actorRoom(ix, base, id) === room : !isItem(id) || bag.includes(id) || !s.held.some((h) => h.object === id)))) continue;
            const items = bag.filter((id) => asks.get(o)!.has(id));
            const loose = o.switches.filter((w) => free.includes(w));
            for (let bits = 0; bits < 1 << loose.length; bits++) {
              const settings = loose.map((w, n): [Switch, number] => [w, (bits >> n) & 1]);
              const here = bits ? { ...base, objects: { ...base.objects } } : base;
              if (bits) for (const [w, to] of settings) set(here, w, to);
              const attempt = (from: State): State | undefined => {
                const now = second.has(o) ? { ...from, flags: { ...from.flags, [second.get(o)!]: true } } : from;
                const rule = answer(now, o);
                return rule && lasting(rule.do) ? after(now, o.cmd, rule) : undefined;
              };
              const note = (next: State | undefined, carry: string[], leave: string[]) =>
                next && record(i, next, { kid, room, cmd: o.cmd, carry, leave, settings });
              const next = attempt(here);
              const parting = friend && next && !next.ended && (doors.includes(o) ? !circles(next).get(kid)!.includes(friend)
                // Whoever comes next gets what a lost kid had, so it matters who had what if they can't pass it on.
                : o.rules.some((r) => loses(r.do)) && !circles(next).get(next.ego)!.includes(friend));
              if (!parting) note(next, items, []);
              if (friend && picky.has(o)) note(attempt({ ...here, held: nothing }), [], bag);
              // Going where friends can't follow: what's in this kid's pockets now matters, so try every way to pack.
              if (parting) {
                for (let some = 0; some < 1 << bag.length; some++) {
                  const mine = bag.filter((_, n) => (some >> n) & 1);
                  note(attempt({ ...here, held: pack(mine) }), mine, bag.filter((id) => !mine.includes(id)));
                }
              }
            }
          }
        }
      }
    }
  }

  // ---- Turning a story back into commands a player can give ----

  const twice = new Map([...second].map(([o, f]) => [JSON.stringify(o.cmd), f]));
  const path = (at: number): Move[] => {
    const deedsDone: Deed[] = [];
    for (let step = from[at]; step; step = from[step.at]) deedsDone.unshift(step.deed);
    const s = copy(start);
    const out: Move[] = [];
    const act = (cmd: Command) => {
      const running = ticking(ix, s);
      out.push(cmd);
      runSteps(ix, s, findRule(ix, s, cmd)!.do, cmd);
      for (const c of ticking(ix, s)) if (running.includes(c)) runSteps(ix, s, beat(s, c));
    };
    const go = (kid: string, room: string) => {
      while (s.ego !== kid) {
        s.ego = nextKid(ix, s);
        out.push(null);
      }
      const trail = new Map<string, Command[]>([[s.rooms[kid], []]]);
      for (const [at, cmds] of trail) for (const w of strolls(s, kid, at)) if (!trail.has(w.room)) trail.set(w.room, [...cmds, w.cmd]);
      for (const cmd of trail.get(room)!) act(cmd);
    };
    const flip = (w: Switch, to: number, first: string) => {
      if (s.objects[w.object] === to) return;
      const o = ix.object(w.object);
      const around = switches.find((x) => x.object === o.within?.object);
      if (around) flip(around, o.within!.state, first);
      const kid = [first, ...left(s)].find((k) => area(s, k).includes(o.room))!;
      go(kid, o.room);
      act(w.flips[1 - to].cmd);
    };
    for (const d of deedsDone) {
      if (d.waiting) {
        // Look at something harmless until it's over.
        const a = things.find((id) => present(s, id) && !lasting(findRule(ix, s, { verb: 'whatis', a: id })?.do ?? []))!;
        const before = doomOf(ix, s);
        while (!s.ended && !(doomOf(ix, s) && !before) && ticking(ix, s).includes(d.waiting)) act({ verb: 'whatis', a });
        continue;
      }
      // Settings only matter where the rule looks, but a closed box hides what's in it, so do outer ones last.
      for (const [w, to] of d.settings.toReversed()) flip(w, to, d.kid);
      for (const [w, to] of d.settings) flip(w, to, d.kid);
      for (const item of [...d.carry, ...d.leave]) {
        const has = holder(s, item)!;
        const wanted = d.carry.includes(item);
        if ((has === d.kid) === wanted) continue;
        const to = wanted ? d.kid : circles(s).get(d.kid)!.find((k) => k !== d.kid)!;
        const place = [s.rooms[has], s.rooms[to], ...area(s, to)].find((r) => area(s, has).includes(r) && area(s, to).includes(r));
        // They may only know each other through a third kid.
        if (!place) throw new Error(`No way found to get ${item} from ${has} to ${to}`);
        go(to, place);
        go(has, place);
        act(give(item, to)!);
      }
      go(d.kid, d.room);
      if (twice.has(JSON.stringify(d.cmd)) && !s.flags[twice.get(JSON.stringify(d.cmd))!]) act(d.cmd);
      act(d.cmd);
    }
    return out;
  };

  // Walk back from every good ending. Whatever is never reached is a dead end, unless the game says so itself.
  const winnable = new Set(states.flatMap((s, i) => (isWon(ix, s) ? [i] : [])));
  const queue = [...winnable];
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
    for (const p of parents[i]) {
      if (!winnable.has(p)) {
        winnable.add(p);
        queue.push(p);
      }
    }
  }
  const stuck = states.findIndex((s, i) => !winnable.has(i) && !s.ended && !doomOf(ix, s));
  const alarm = states.findIndex((s, i) => winnable.has(i) && !!doomOf(ix, s));

  return {
    moves: won < 0 ? null : path(won),
    deadEnd: stuck < 0 ? null : path(stuck),
    unanswered,
    situations: states.length,
    dooms: new Map([...doomedAt].map(([id, at]) => [id, path(at)])),
    endings: new Map([...endedAt].map(([id, at]) => [id, path(at)])),
    losses: new Map([...lostAt].map(([id, at]) => [id, path(at)])),
    without: wonWithout < 0 ? null : path(wonWithout),
    falseAlarm: alarm < 0 ? null : path(alarm),
  };
}
