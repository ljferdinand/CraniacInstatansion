/** Everything that can be wrong with an edited script, before anybody plays with it. Says so in plain English, with the line it's on. */
import { wardrobe } from '../cast/wardrobe.ts';
import type { Piece } from '../format/types.ts';
import type { Item, Scenario } from '../generator/catalog.ts';
import { type Mistake, type Script, parse } from './parse.ts';
import { rehearse } from './use.ts';

const BLANK = /\{(\w+)(?:\.(\w+))?\}/g;
/** What can be said about somebody who is cast, besides their name. */
const LOOKS = new Set(['wearing', 'garment']);

/** The words that every item has that could fill a slot, and the ones about whatever is behind a run. */
function wordsAbout(scenario: Scenario, slot: string): Set<string> {
  const twists = (scenario.twists ?? []).filter((t) => t.kind === slot).map((t) => Object.keys(t.words));
  const spare = scenario.needs.filter((n) => n.id === slot && n.spare).map((n) => Object.keys(n.spare!.words));
  const wordsOf = (from: Item[]) => from.map((i) => [...Object.keys(i.words), ...(slot === 'gift' ? ['line'] : []), ...(spare.length ? [] : ['name', 'Name'])]);
  const shared = ([first, ...rest]: string[][]) => (first ?? []).filter((w) => rest.every((r) => r.includes(w)));
  // Each extra has its own kind of item, so what one scene can say about its item, another can't. The rules find out when a run is put together.
  if (slot === 'bonus') return new Set((scenario.extras ?? []).flatMap((e) => (e.bonus ? shared(wordsOf(scenario.items.filter((i) => i.serves.includes(e.bonus!)))) : [])));
  return new Set(shared([...twists, ...spare, ...wordsOf(scenario.items.filter((i) => slot === 'item' || slot === 'gift' || i.serves.includes(slot)))]));
}

/** The blanks written in each section, and the slots they're about, which are the ones that can be filled in there. */
function blanksIn({ scenes, reactions }: Script): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  for (const { section, texts } of [
    ...[...scenes.values()].map((s) => ({ section: s.section, texts: s.parts.flat().map((c) => c.text) })),
    ...reactions.map((r) => ({ section: r.section, texts: r.cues.map((c) => c.text) })),
  ]) {
    const here = found.get(section) ?? new Set();
    for (const text of texts) for (const [blank, slot, word] of text.matchAll(BLANK)) if (word) here.add(slot).add(blank);
    found.set(section, here);
  }
  return found;
}

/** What rules can ask about. */
function known(scenario: Scenario) {
  const { base, givers, twists = [], endings, extras = [], dialog } = scenario;
  const flags = new Set<string>(base.flags);
  const walk = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    for (const [key, v] of Object.entries(value)) {
      if ((key === 'flag' || key === 'set') && typeof v === 'string') flags.add(v);
      else walk(v);
    }
  };
  walk([base.rules, base.start, scenario.needs, scenario.items, givers, twists, scenario.ruins, scenario.losses, endings, extras, dialog.facts]);
  return {
    flags,
    facts: new Set([...dialog.facts, ...givers.flatMap((g) => g.facts ?? []), ...twists.flatMap((t) => t.facts ?? [])].map((f) => f.id)),
    rooms: new Set(base.rooms.map((r) => r.id)),
    objects: new Map(base.rooms.flatMap((r) => r.objects.map((o) => [o.id, o.images?.length ?? 0]))),
    actors: new Set([...base.actors.map((a) => a.id), ...twists.flatMap((t) => (t.actor ? [t.actor.id] : []))]),
    kids: new Set(base.actors.filter((a) => a.kid).map((a) => a.id)),
  };
}

/** Somebody has to have a line left whatever happens. */
const always = (scenario: Scenario, pieces: Piece[]): Set<string> => {
  const sure = new Set([...scenario.goals, ...(scenario.twists ?? []).map((t) => t.kind), ...scenario.base.actors.map((a) => a.id)]);
  return new Set(pieces.filter((p) => !p.when?.length && !p.wearing && [...p.line.matchAll(BLANK)].every(([, slot]) => sure.has(slot))).map((p) => [p.talk, p.part, p.by].join('\n')));
};

/** Compares an edited script with `original`, the one that came with the game and is known to be right. */
export function check(scenario: Scenario, file: string, source: string, original: string): Mistake[] {
  const { script, cast, mistakes, pieces, blanks } = rehearse(file, source);
  const found = [...mistakes];
  const wrong = (at: number, message: string) => {
    if (!found.some((m) => m.at === at && m.message === message)) found.push({ at, message });
  };
  const has = known(scenario);
  const before = parse(original);
  const slots = blanksIn(before);
  const anywhere = new Set([...scenario.goals, ...(scenario.twists ?? []).map((t) => t.kind)]);
  /** People other than the kids who can be named, such as a friend who is cast as well. */
  const named = new Set([...cast.kids, ...scenario.base.actors.flatMap((a) => (a.castAs ? [a.castAs.role] : []))]);

  const text = ({ text: line, at }: { text: string; at: number }, slotsHere: Set<string> = new Set(), extra: Set<string> = new Set()) => {
    for (const [blank, slot, word] of line.matchAll(BLANK)) {
      if (slotsHere.has(blank)) continue;
      if (named.has(slot) || extra.has(slot)) {
        if (word && !LOOKS.has(word) && !anywhere.has(slot)) wrong(at, `The game doesn't know ${blank}. About a person there's {${slot}}, {${slot}.wearing} and {${slot}.garment}.`);
      } else if (!word || !(anywhere.has(slot) || slotsHere.has(slot))) {
        const here = [...new Set([...slotsHere, ...anywhere])].filter((s) => /^\w+$/.test(s) && !named.has(s) && !extra.has(s)).map((s) => `{${s}. ...}`);
        wrong(at, `The game can't fill in ${blank} here. It can fill in the kids, and ${here.join(', ')}.`);
      } else {
        const words = wordsAbout(scenario, slot);
        if (!words.has(word)) wrong(at, `There is no "${word}" to fill in ${blank} with. There's ${[...words].map((w) => `{${slot}.${w}}`).join(', ')}.`);
      }
    }
  };
  for (const s of script.scenes.values()) for (const c of s.parts.flat()) text(c, slots.get(s.section), blanks.get(s.name));
  for (const w of script.words.values()) for (const e of w.entries.values()) for (const [blank, slot, word] of e.text.matchAll(BLANK)) if (!named.has(slot) || (word && !LOOKS.has(word))) wrong(e.at, `A list can only have the kids in its blanks, not ${blank}.`);

  const talks = new Map(scenario.dialog.talks.map((t) => [t.id, t.parts.map((p) => p.id)]));
  const somebody = (id: string) => id.replace(/(Me|Them)$/, `${cast.kids[0][0].toUpperCase()}${cast.kids[0].slice(1)}`);
  for (const r of script.reactions) {
    if (!talks.get(r.talk)?.includes(r.part)) wrong(r.at, `There is no "${r.talk}, ${r.part}". It's one of: ${[...talks].map(([t, parts]) => parts.map((p) => `${t}, ${p}`).join('; ')).join('; ')}.`);
    const slotsHere = slots.get(r.section);
    for (const c of r.cues) {
      text(c, slotsHere, new Set(['you', 'them']));
      if (c.note && !wardrobe(scenario.base.id).some((o) => o.id === c.note) && !scenario.base.actors.some((a) => a.asIs && a.id === c.note)) wrong(c.at, `Nobody has an outfit called "${c.note}". There's ${wardrobe(scenario.base.id).map((o) => o.id).join(', ')}.`);
    }
    for (const { text: rule, at } of r.rules) {
      const word = rule.split(' ').at(-1)!;
      const id = somebody(word);
      const nothing = (what: string) => wrong(at, `"${rule}" asks about ${what} that the game doesn't have.`);
      if (/^(news: |just saw |(listener )?(knows|does not know) )/.test(rule)) {
        if (!has.facts.has(id)) nothing('a fact');
      } else if (/^(not )?here: /.test(rule)) {
        if (!has.rooms.has(id)) nothing('a room');
      } else if (/^(not )?(talking to|with) /.test(rule) && rule !== 'with everybody') {
        if (!has.kids.has(id)) nothing('a kid');
      } else if (/^if \w+ is \d+$/.test(rule)) {
        if (!((has.objects.get(rule.split(' ')[1]) ?? -1) >= Number(word))) nothing('something');
      } else if (/^if \w+ is (not )?in /.test(rule)) {
        if (!has.actors.has(rule.split(' ')[1]) || !has.rooms.has(id)) nothing('somebody or a room');
      } else if (/^if (not )?\w+$/.test(rule) && !has.flags.has(id)) nothing('a flag');
    }
  }
  const left = always(scenario, pieces);
  for (const key of always(scenario, rehearse(file, original).pieces)) {
    if (left.has(key)) continue;
    const [talk, part, by] = key.split('\n');
    const at = script.reactions.find((r) => r.talk === talk && r.part === part)?.at ?? 0;
    wrong(at, `${by.replace(/([A-Z])/g, ' $1').toUpperCase()} could run out of things to say. Leave at least one line in a "REACTION: ${talk}, ${part}" that has no [rules] and no blanks but names.`);
  }
  return found.sort((a, b) => a.at - b.at);
}
