/** Deals a new run from a scenario's catalog, and proves it before anybody plays it. */
import { dice } from '../cast/cast.ts';
import type { Cond, Fact, Game, Piece, Rule, RoomObject, Step, TalkCond } from '../format/types.ts';
import { type Solution, solve } from '../core/solver.ts';
import { factIn, isPlain } from '../core/talk.ts';
import type { Dialog, Giver, Item, Plan, Scenario, Setup } from './catalog.ts';

const find = <T extends { id: string }>(list: T[], id: string, kind: string): T => {
  const found = list.find((x) => x.id === id);
  if (!found) throw new Error(`The catalog has no ${kind} called ${id}`);
  return found;
};

/** Raised when a hand of pieces doesn't work out, to be dealt again. */
class Misdeal extends Error {}

// ---- Dealing ----

/** One try at a plan, working backward from what the ending needs. */
function deal(scenario: Scenario, roll: () => number): Plan {
  const { items, givers, needs, size } = scenario;
  const plan: Plan = { spared: [], meets: {}, has: {}, ruins: [], losses: [], endings: [], voice: '' };
  const pick = <T>(from: T[]): T => {
    if (!from.length) throw new Misdeal();
    return from[Math.floor(roll() * from.length)];
  };
  const shuffled = <T>(from: T[]): T[] => {
    const left = [...from];
    return from.map(() => left.splice(Math.floor(roll() * left.length), 1)[0]);
  };
  const between = ([least, most]: [number, number]) => least + Math.floor(roll() * (most - least + 1));

  const used = new Set<string>();
  const busy = new Set<string>();
  const place = (g: Giver) => g.place ?? g.id;
  const meet = (key: string, need: string): void => {
    const { spare } = find(needs, need, 'need');
    if (spare && roll() < spare.chance) {
      plan.spared.push(need);
      return;
    }
    const reachable = items.filter((i) => i.serves.includes(need) && !used.has(i.id) &&
      (i.madeFrom || givers.some((g) => g.holds[i.id] !== undefined && !busy.has(place(g)))));
    const item = pick(reachable);
    used.add(item.id);
    plan.meets[key] = item.id;
    if (item.madeFrom) {
      for (const n of item.madeFrom) meet(`${item.id}.${n}`, n);
      return;
    }
    const giver = pick(givers.filter((g) => g.holds[item.id] !== undefined && !busy.has(place(g))));
    busy.add(place(giver));
    plan.has[item.id] = giver.id;
    for (const n of giver.needs) meet(`${giver.id}.${n}`, n);
    const only = giver.only?.[item.id];
    if (only && plan.meets[`${giver.id}.${only.need}`] !== only.item) throw new Misdeal();
  };
  const kinds = [...new Set((scenario.twists ?? []).map((t) => t.kind))];
  const twists = kinds.map((kind) => pick(scenario.twists!.filter((t) => t.kind === kind)));
  if (twists.length) plan.twists = twists.map((t) => t.id);
  for (const goal of shuffled([...scenario.goals, ...twists.flatMap((t) => t.goals)])) meet(goal, goal);

  const present = new Set(Object.values(plan.has));
  if (present.size < size.givers[0] || present.size > size.givers[1]) throw new Misdeal();

  const wasted = new Set<string>();
  const count = between(size.ruins);
  for (const r of shuffled(scenario.ruins)) {
    if (plan.ruins.length === count) break;
    if ((r.withGiver && !present.has(r.withGiver)) || (r.withoutGiver && present.has(r.withoutGiver))) continue;
    const wanted = Object.entries(plan.meets).flatMap(([key, item]) => (key.startsWith(`${r.wantedBy}.`) ? [item] : []));
    const item = r.items.find((i) => used.has(i) && !wasted.has(i) && (!r.wantedBy || wanted.includes(i)));
    if (!item) continue;
    wasted.add(item);
    plan.ruins.push({ id: r.id, item });
  }
  if (plan.ruins.length < size.ruins[0]) throw new Misdeal();

  plan.losses = shuffled(scenario.losses.filter((l) => !l.withoutGiver || !present.has(l.withoutGiver))).slice(0, size.losses).map((l) => l.id);

  const fits = shuffled(scenario.endings.filter((e) => (!e.withGiver || present.has(e.withGiver)) && (!e.withTwist || plan.twists?.includes(e.withTwist))));
  plan.endings = [
    ...fits.filter((e) => e.kind === 'always'),
    ...fits.filter((e) => e.kind === 'drift').slice(0, 1),
    ...fits.filter((e) => e.kind === 'dealt').slice(0, size.dealt),
  ].map((e) => e.id);
  return plan;
}

// ---- Putting a run together ----

type Slots = Record<string, { id?: string; words: Record<string, string> }>;

/** Fills in `$slot` and `{slot.word}`. Words about slots that aren't here are left for the cast. */
function fillIn<T>(value: T, slots: Slots): T {
  const text = (s: string): string => {
    const id = /^\$(\w+)$/.exec(s);
    if (id) {
      const found = slots[id[1]]?.id;
      if (!found) throw new Error(`Nothing fills ${s}`);
      return found;
    }
    return s.replace(/\{(\w+)\.(\w+)\}/g, (all, slot: string, word: string) => {
      if (!slots[slot]) return all;
      const found = slots[slot].words[word];
      if (found === undefined) throw new Error(`No word "${word}" for ${slots[slot].id ?? slot} in "${s}"`);
      return found;
    });
  };
  const walk = (v: unknown): unknown =>
    typeof v === 'string' ? text(v)
      : Array.isArray(v) ? v.map(walk)
        : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  return walk(value) as T;
}

const flagsIn = (value: unknown, out = new Set<string>()): Set<string> => {
  if (Array.isArray(value)) for (const v of value) flagsIn(v, out);
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if ((k === 'flag' || k === 'set') && typeof v === 'string') out.add(v);
      else flagsIn(v, out);
    }
  }
  return out;
};

/** Builds the game a plan describes. Nobody is cast yet. */
export function assemble(scenario: Scenario, plan: Plan): Game {
  const { base } = scenario;
  const item = (id: string) => find(scenario.items, id, 'item');
  const wordsOf = (i: Item) => ({ name: i.name, Name: i.name[0].toUpperCase() + i.name.slice(1), ...i.words });
  const slot = (id: string) => ({ id, words: wordsOf(item(id)) });

  /** Slots anybody can mention. */
  const shared: Slots = {};
  /** Needs that are no trouble tonight, or that nothing in this run has. */
  const quiet = scenario.needs.filter((n) => n.spare && !Object.keys(plan.meets).some((key) => key.split('.').at(-1) === n.id));
  for (const n of quiet) shared[n.id] = { words: n.spare!.words };
  const twists = (plan.twists ?? []).map((id) => find(scenario.twists ?? [], id, 'twist'));
  for (const goal of [...scenario.goals, ...twists.flatMap((t) => t.goals)]) if (plan.meets[goal]) shared[goal] = slot(plan.meets[goal]);
  for (const t of twists) shared[t.kind] = { id: t.id, words: t.words };
  /** Slots that belong to one giver or one item that is made. */
  const own = (id: string): Slots =>
    Object.fromEntries(Object.entries(plan.meets).flatMap(([key, i]) => (key.startsWith(`${id}.`) ? [[key.slice(id.length + 1), slot(i)]] : [])));

  const slotsOf = (giver: Giver, gift: string): Slots =>
    ({ ...shared, ...own(giver.id), gift: { id: gift, words: { ...wordsOf(item(gift)), line: giver.holds[gift] } } });

  const givers = Object.entries(plan.has).map(([gift, id]) => ({ giver: find(scenario.givers, id, 'giver'), gift }));
  const endings = plan.endings.map((id) => find(scenario.endings, id, 'ending'));
  const losses = plan.losses.map((id) => find(scenario.losses, id, 'loss'));
  const ruins = plan.ruins.map((r) => ({ ruin: find(scenario.ruins, r.id, 'ruin'), item: r.item }));
  const dealt = [...new Set(Object.values(plan.meets))].map(item);
  const met = Object.keys(plan.meets).map((key) => ({ key, need: find(scenario.needs, key.split('.').at(-1)!, 'need') }));

  // The first rule that fits wins, so the most particular pieces go first.
  const rules: Rule[] = [
    ...endings.flatMap((e) => fillIn(e.rules, shared)),
    ...losses.flatMap((l) => fillIn(l.rules, shared)),
    ...ruins.flatMap(({ ruin, item: id }) => fillIn(ruin.rules, { ...shared, item: slot(id) })),
    ...met.flatMap(({ key, need }) => fillIn(need.rules ?? [], { ...shared, [need.id]: slot(plan.meets[key]) })),
    ...givers.flatMap(({ giver, gift }) => fillIn([...(giver.holding?.[gift] ?? []), ...giver.rules], slotsOf(giver, gift))),
    ...dealt.flatMap((i) => fillIn(i.rules, { ...shared, ...own(i.id) })),
    ...twists.flatMap((t) => fillIn(t.rules, shared)),
    ...fillIn(base.rules, shared),
  ];

  const setups: Setup[] = [
    ...givers.map(({ giver }) => giver.setup),
    ...met.map(({ need }) => need.setup),
    ...quiet.map((n) => n.spare!.setup),
  ].filter((s) => s !== undefined);
  const states = Object.assign({}, ...setups.map((s) => s.states)) as Record<string, number>;
  const flags = setups.flatMap((s) => s.flags ?? []);

  /** Things that are in this run only, by room. The front of the list is drawn on top. */
  const extra = new Map<string, RoomObject[]>();
  const add = (room: string, o: RoomObject) => extra.set(room, [...(extra.get(room) ?? []), o]);
  for (const i of dealt) {
    const { shows } = givers.find((g) => g.gift === i.id)?.giver ?? {};
    const picture = shows?.pictures[i.id];
    if (shows && !picture) throw new Error(`No picture of ${i.id} for whoever has it`);
    if (shows) {
      const [x, y, w, h] = shows.box;
      add(shows.room, { id: i.id, name: i.name, x, y, w, h, traits: ['item'], stand: shows.stand, images: [picture!], state: 1, within: { object: shows.within, state: 1 } });
    } else {
      const { id: room, walk } = base.rooms[0];
      add(room, { id: i.id, name: i.name, x: 0, y: 0, w: 8, h: 8, traits: ['item'], stand: { x: walk.x1, y: walk.y1, face: 'N' }, offstage: true });
    }
  }
  for (const e of endings) for (const { room, object } of e.objects ?? []) add(room, object);

  const rooms = [...base.rooms, ...new Map(endings.flatMap((e) => e.rooms ?? []).map((r) => [r.id, r])).values()].map((r) => ({
    ...r, objects: [...(extra.get(r.id) ?? []), ...r.objects].map((o) => (states[o.id] === undefined ? o : { ...o, state: states[o.id] })),
  }));
  const start = fillIn({ ...base.start, do: [...flags.map((f): Step => ({ set: f, to: true })), ...base.start.do] }, shared);
  const dooms = [...ruins.map(({ ruin, item: id }) => fillIn({ id: `${ruin.id}Doom`, when: ruin.when, sign: ruin.sign }, { item: slot(id) })), ...endings.flatMap((e) => e.dooms ?? []).map(({ id, when, sign }) => ({ id, when, ...(sign ? { sign } : {}) }))];
  const alone = new Map(losses.flatMap((l) => l.dooms).map((d) => [d.id, d]));
  for (const { id, when, sign } of alone.values()) dooms.push({ id, when, ...(sign ? { sign } : {}) });
  const clocks = endings.flatMap((e) => (e.clock ? [fillIn(e.clock, shared)] : []));
  const actors = [...base.actors, ...twists.flatMap((t) => (t.actor ? [t.actor] : []))];
  const known = new Set([...actors.map((a) => a.id), ...rooms.flatMap((r) => r.objects.map((o) => o.id))]);
  const live = tidy(rules, known, { start, clocks });
  const dialog: Dialog = {
    ...scenario.dialog,
    facts: [...scenario.dialog.facts, ...twists.flatMap((t) => t.facts ?? []), ...givers.flatMap(({ giver }) => giver.facts ?? [])],
    pieces: [...fillIn(scenario.dialog.pieces, shared), ...twists.flatMap((t) => fillIn(t.pieces ?? [], shared)), ...givers.flatMap(({ giver, gift }) => fillIn(giver.pieces ?? [], slotsOf(giver, gift)))],
  };
  const talk = converse(dialog, plan.voice, known, { live, start, clocks });
  return {
    ...base, ...talk, actors, rooms, start, clocks, dooms,
    rules: live,
    flags: [...flagsIn({ live, start, clocks, dooms })],
    ...(losses.length ? { losses: losses.map(({ id, sign }) => ({ id, ...(sign ? { sign } : {}) })) } : {}),
    endings: [...(base.endings ?? []), ...endings.map(({ id, name, good, sign }) => ({ id, name, good, ...(sign ? { sign } : {}) }))],
  };
}

/** Flags that something could turn on. */
function flagsSet(value: unknown): Set<string> {
  const out = new Set<string>();
  const look = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(look);
    else if (v && typeof v === 'object') {
      if ('set' in v && 'to' in v && v.to) out.add(v.set as string);
      Object.values(v).forEach(look);
    }
  };
  look(value);
  return out;
}

/** Leaves out rules about things that aren't in this run, and rules waiting for something that never happens. */
function tidy(rules: Rule[], known: Set<string>, rest: unknown): Rule[] {
  const mentions = (p: string | undefined) => !p || p === '*' || p.startsWith('#') || known.has(p);
  let live = rules.filter((r) => mentions(r.a) && mentions(r.b));
  for (;;) {
    const happens = flagsSet([live.map((r) => r.do), rest]);
    const never = (c: Cond) => ('flag' in c && c.is && !happens.has(c.flag)) || ('has' in c && !known.has(c.has) && c.is) || ('state' in c && !known.has(c.state));
    const left = live.filter((r) => !r.when?.some(never));
    if (left.length === live.length) return live;
    live = left;
  }
}

/** The night's dialog: every piece that could come up, the most particular first. */
function converse(dialog: Dialog, voice: string, known: Set<string>, rest: unknown): Pick<Game, 'talks' | 'facts' | 'pieces' | 'aside'> {
  const happens = flagsSet(rest);
  const never = (c: Cond) => ('flag' in c && c.is && !happens.has(c.flag)) || ('state' in c && !known.has(c.state)) || ('has' in c && !known.has(c.has)) || ('actor' in c && !known.has(c.actor));
  const facts: Fact[] = dialog.facts.filter((f) => !f.when.some(never));
  const heard = new Set(facts.map((f) => f.id));
  const kept = dialog.pieces.flatMap((p): Piece[] => {
    if (p.tells && !heard.has(p.tells)) return [];
    const when: TalkCond[] = [];
    for (const c of p.when ?? []) {
      const fact = factIn(c);
      if (fact !== null) {
        if (heard.has(fact)) when.push(c);
        else if (!('is' in c) || c.is) return [];
      } else if (!isPlain(c)) when.push(c);
      else if (never(c)) return [];
      // Something that never happens doesn't need asking about.
      else if (!('flag' in c) || happens.has(c.flag)) when.push(c);
    }
    const { when: _, ...piece } = p;
    return [when.length ? { ...piece, when } : piece];
  });
  const roll = dice(voice, 'talk');
  const particular = (p: Piece) => (p.when?.length ?? 0) + (p.wearing ? 0.5 : 0);
  const pieces = kept.map((p) => ({ p, rank: particular(p) + roll() * 0.49 })).sort((a, b) => b.rank - a.rank).map(({ p }) => p);
  return { talks: dialog.talks, facts, pieces, aside: dialog.aside };
}

// ---- A whole run ----

export interface Run {
  seed: string;
  /** Which deal of this seed held up. With it, `assemble(scenario, plan(scenario, seed, attempt))` gives the same game without proving it again. */
  attempt: number;
  plan: Plan;
  /** Not cast yet. */
  game: Game;
  solution: Solution;
}

/** What's wrong with a run that was built, or null if it's ready to play. */
export function flaw(game: Game, solution: Solution): string | null {
  if (!solution.moves) return 'It cannot be won.';
  if (solution.deadEnd) return `There is an unplanned dead end: ${JSON.stringify(solution.deadEnd.at(-1))}`;
  if (solution.unanswered.length) return `Nothing answers ${JSON.stringify(solution.unanswered[0])}`;
  const missing = [...(game.dooms ?? []).filter((d) => !solution.dooms.has(d.id)), ...(game.endings ?? []).filter((e) => !solution.endings.has(e.id)),
    ...(game.losses ?? []).filter((l) => !solution.losses.has(l.id))];
  if (game.losses?.length && !solution.without) return 'It cannot be won once a kid is lost.';
  if (missing.length) return `${missing[0].id} can never happen`;
  return null;
}

/** Works out what happens in a run without building it. Always the same for the same seed and attempt. */
export function plan(scenario: Scenario, seed: string, attempt = 0): Plan {
  const roll = dice(seed, attempt ? `night ${attempt}` : 'night');
  for (let hands = 0; hands < 5000; hands++) {
    try {
      return { ...deal(scenario, roll), voice: seed };
    } catch (e) {
      if (!(e instanceof Misdeal)) throw e;
    }
  }
  throw new Error('This catalog never makes a run of the right size');
}

/**
 * Deals runs until one can be proven winnable, with no dead ends but the planted ones. The same seed always gives the same run.
 *
 * To be quick enough to do while somebody waits, the proof leaves out the bad endings and losing kids. `prove` checks those too.
 */
export function generate(scenario: Scenario, seed: string): Run {
  for (let attempt = 0; attempt < 20; attempt++) {
    const p = plan(scenario, seed, attempt);
    const solution = solve(assemble(scenario, { ...p, losses: [], endings: [] }));
    if (!flaw({ ...scenario.base, dooms: [], endings: [] }, solution)) return { seed, attempt, plan: p, game: assemble(scenario, p), solution };
  }
  throw new Error(`No good run for ${seed}`);
}

/** Tries everything a player could do in a run, bad endings and lost kids included. Takes a while. */
export function prove(game: Game): { flaw: string | null; solution: Solution } {
  const solution = solve(game, { limit: 1_000_000 });
  return { flaw: flaw(game, solution), solution };
}
