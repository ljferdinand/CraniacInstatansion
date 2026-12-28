/** Hands the words in a scenario's scripts to its rules, and notices when the two don't match. */
import type { Cond, Piece, Step, TalkCond } from '../format/types.ts';
import { FONT_FIRST, FONT_LAST } from '../format/font.ts';
import { TEXT_COLS } from '../format/screen.ts';
import { type Cue, type Mistake, type Reaction, type Script, parse } from './parse.ts';

export interface Cast {
  /** The roles of the kids, in the order the game steps through them. */
  kids: readonly string[];
  /** Everybody else who speaks. `$` is for somebody who is dealt, such as `$boss`. */
  others: readonly string[];
}
export interface CueOptions {
  /** This part ends the game, in the ending with this id. It has to close with an ENDING. */
  as?: string;
  /** Says what the KID says, when that isn't the kid being played. */
  by?: string;
  /** What to put in blanks that depend on more than what was dealt: with `{ them: 'gus' }`, `{them.wearing}` becomes `{gus.wearing}`. */
  blanks?: Record<string, string>;
}
const squash = (s: string) => s.replace(/[^a-z0-9]/gi, '').toLowerCase();
const capital = (s: string) => `${s[0].toUpperCase()}${s.slice(1)}`;
/** The flag for a kid who is gone for good, and the fact that they are. */
export const lost = (k: string): string => `lost${capital(k)}`;
export const missed = (k: string): string => `missed${capital(k)}`;

/** One script, for the rules to take their lines from. */
export interface Reader {
  /** What is said in one part of a scene. A part is everything between two stage directions, counted from 1. */
  cue: (scene: string, part?: number, options?: CueOptions) => Step[];
  /** The list of that name. Which keys it has is up to the rules. */
  words: <K extends string>(list: string, keys: readonly K[]) => Record<K, string>;
  /** One entry from a list that several rules share, such as the names of things. `most` is how many letters there's room for. */
  word: (list: string, key: string, most?: number) => string;
  /** The reactions under a title, or all of them. */
  reactions: (section?: string) => Piece[];
}

/** Turns names as they are written into the ids that the game knows. */
export function names({ kids, others }: Cast): Map<string, string> {
  return new Map([...kids, ...others].map((id) => [squash(id), id]));
}

/** The steps for one part of a scene. */
export function spoken(cues: Cue[], cast: Cast, wrong: (at: number, message: string) => void, { by }: CueOptions = {}): Step[] {
  const known = names(cast);
  const steps: Step[] = [];
  for (let i = 0; i < cues.length; i++) {
    const { who, note, text, at } = cues[i];
    const name = who.join(', ');
    if (name === 'NARRATOR' || name === 'VOICE') {
      steps.push({ say: 'narrator', line: text, ...(name === 'VOICE' ? { aloud: true as const } : {}) });
      if (name === 'VOICE' && !text.includes('"')) wrong(at, 'Only the words between "double quotes" of a VOICE are heard, and this has none.');
      continue;
    }
    if (name === 'ENDING') {
      steps.push({ end: text });
      if (i < cues.length - 1) wrong(at, 'Nothing can be said after the ENDING.');
      continue;
    }
    if (name === 'KID') {
      steps.push({ say: by ?? 'ego', line: text });
      continue;
    }
    const id = known.get(squash(name));
    if (!id) {
      wrong(at, `Nobody here is called ${name}.`);
      continue;
    }
    if (!cast.kids.includes(id) || note === 'only') {
      steps.push({ say: id, line: text });
      continue;
    }
    // One line for each kid, of which the player hears the one that fits.
    const lines: Record<string, string> = { [id]: text };
    while (i + 1 < cues.length && !cues[i + 1].note) {
      const next = known.get(squash(cues[i + 1].who.join(', ')));
      if (!next || !cast.kids.includes(next) || lines[next] !== undefined) break;
      lines[next] = cues[++i].text;
    }
    const silent = cast.kids.filter((k) => lines[k] === undefined);
    if (silent.length) wrong(at, `Each kid needs a version of this line, and there is none for ${silent.map((k) => k.toUpperCase()).join(' or ')}. Use KID: for a line that anybody can say.`);
    const line = Object.fromEntries(cast.kids.map((k) => [k, lines[k] ?? text]));
    steps.push(by ? { say: by, line: line[by] } : { say: 'ego', line });
  }
  return steps;
}

// ---- Reactions ----

/** Rules that stand for something else for each kid: `Me` at the end of a name is whoever speaks, `Them` is each kid it could be about in turn. */
const stands = (id: string, me: string, them: string | null): string => id.replace(/Me$/, () => capital(me)).replace(/Them$/, () => capital(them ?? me));

/** What a rule of a reaction asks, or null if it's no rule anybody knows. */
export function condition(rule: string): { ask: (me: string, them: string | null, kids: readonly string[]) => TalkCond[]; tells?: string; last?: boolean } | null {
  const forms: [RegExp, (m: string[]) => ReturnType<typeof condition>][] = [
    [/^news: (\w+)$/, ([, f]) => ({ ask: () => [{ knows: f, is: true }, { youKnow: f, is: false }], tells: f })],
    [/^last$/, () => ({ ask: () => [], last: true })],
    [/^just saw (\w+)$/, ([, f]) => ({ ask: (me, them) => [{ news: stands(f, me, them) }] })],
    [/^(knows|does not know) (\w+)$/, ([, v, f]) => ({ ask: (me, them) => [{ knows: stands(f, me, them), is: v === 'knows' }] })],
    [/^listener (knows|does not know) (\w+)$/, ([, v, f]) => ({ ask: (me, them) => [{ youKnow: stands(f, me, them), is: v === 'knows' }] })],
    [/^(not )?talking to (\w+)$/, ([, not, k]) => ({ ask: () => [{ you: k, is: !not }] })],
    [/^(not )?here: (\w+)$/, ([, not, room]) => ({ ask: () => [{ here: room, is: !not }] })],
    [/^with everybody$/, () => ({ ask: (me, _, kids) => kids.filter((k) => k !== me).map((k) => ({ with: k, is: true })) })],
    [/^(not )?with (\w+)$/, ([, not, k]) => ({ ask: () => [{ with: k, is: !not }] })],
    [/^friends$/, () => ({ ask: () => [{ bond: 'warm', is: true }] })],
    [/^not speaking$/, () => ({ ask: () => [{ bond: 'cool', is: true }] })],
    [/^if (\w+) is (\d+)$/, ([, o, n]) => ({ ask: () => [{ state: o, is: Number(n) }] })],
    [/^if (\w+) is (not )?in (\w+)$/, ([, a, not, room]) => ({ ask: () => [{ actor: a, in: room, is: !not }] })],
    [/^if (not )?(\w+)$/, ([, not, f]) => ({ ask: (me, them) => [{ flag: stands(f, me, them), is: !not }] })],
  ];
  for (const [form, made] of forms) {
    const m = form.exec(rule);
    if (m) return made(m);
  }
  return null;
}

/** Nobody talks about a friend as if they were still around once they're gone, unless the piece is about that. */
const around = (kids: readonly string[], line: string, by: string, when: TalkCond[]): Cond[] =>
  kids.filter((k) => k !== by && line.includes(`{${k}`) && !when.some((c) => ('you' in c && c.you === k) || ('flag' in c && c.flag === lost(k)) || ('knows' in c && c.knows === missed(k)) || ('news' in c && c.news === missed(k))))
    .map((k) => ({ flag: lost(k), is: false }));

export function pieces({ talk, part, rules, cues }: Reaction, cast: Cast, wrong: (at: number, message: string) => void): Piece[] {
  const known = names(cast);
  const asked = rules.flatMap(({ text, at }) => {
    const found = condition(text);
    if (!found) wrong(at, `"${text}" isn't a rule that a reaction can have. docs/scripts.md lists them.`);
    return found ?? [];
  });
  const told = asked.find((a) => a.tells)?.tells;
  const last = asked.some((a) => a.last);
  const about = rules.some((r) => /Them$/.test(r.text));
  const said = cues.map((cue) => ({
    ...cue, by: cue.who.flatMap((name) => {
      const id = known.get(squash(name));
      if (!id) wrong(cue.at, `Nobody here is called ${name}.`);
      return id ?? [];
    }),
  }));
  for (const { text, at } of cues) if (!about && /\{them\b/.test(text)) wrong(at, '{them} only works in a reaction with a rule that ends in "Them", such as "if lostThem".');
  // Everything one speaker says comes before what the next one does, in the order in which they first speak.
  const speakers = [...new Set(said.flatMap((c) => c.by))];
  return (about ? cast.kids : [null]).flatMap((them) => speakers.filter((by) => by !== them).flatMap((by) => {
    const when = asked.flatMap((a) => a.ask(by, them, cast.kids));
    return said.filter((c) => c.by.includes(by)).map(({ note, text }): Piece => {
      const line = them ? text.replace(/\{them(?=[.}])/g, `{${them}`) : text;
      const all = [...when, ...around(cast.kids, line, by, when)];
      return { talk, part, by, ...(all.length ? { when: all } : {}), ...(note ? { wearing: note } : {}), line, ...(told ? { tells: told } : {}), ...(last ? { last } : {}) };
    });
  }));
}

// ---- For the rules ----

/** The size of what fits on screen isn't up to the scripts. */
function limits({ scenes, words, reactions }: Script, wrong: (at: number, message: string) => void): void {
  const said = [...[...scenes.values()].flatMap((s) => s.parts.flat()), ...reactions.flatMap((r) => r.cues), ...[...words.values()].flatMap((w) => [...w.entries.values()])];
  for (const { text, at } of said) {
    const odd = [...new Set(text)].filter((c) => c.charCodeAt(0) < FONT_FIRST || c.charCodeAt(0) > FONT_LAST);
    if (odd.length) wrong(at, `The game's letters don't include ${odd.join(' ')}`);
    const long = text.split(' ').find((w) => w.replace(/\{[^}]*\}/g, '').length > TEXT_COLS);
    if (long) wrong(at, `"${long}" is too long for the screen. A word can have ${TEXT_COLS} letters.`);
    if (/[{}]/.test(text.replace(/\{\w+(\.\w+)?\}/g, ''))) wrong(at, 'A blank is a name between curly brackets, like {gift.a}, and one here is broken.');
    if (/\$\w/.test(text)) wrong(at, 'A $ followed by a letter means something else to the game. Write out "dollar".');
  }
}

/** What a script has to say, and what was asked of it, so that an edited one can be asked the same. */
interface Open {
  file: string;
  cast: Cast;
  script: Script;
  mistakes: Mistake[];
  calls: ((reader: Reader) => unknown)[];
  used: Set<string>;
  /** Lists that are read one entry at a time. */
  shared: Set<string>;
  /** The blanks that only one scene has, by its name. */
  blanks: Map<string, Set<string>>;
}
/** Every script that was opened. Rules load with gaps instead of stopping at a mistake, so that all of them are found at once. */
const opened: Open[] = [];

function start(file: string, source: string, cast: Cast): { open: Open; reader: Reader } {
  const script = parse(source);
  const open: Open = { file, cast, script, mistakes: script.mistakes, calls: [], used: new Set(), shared: new Set(), blanks: new Map() };
  const wrong = (at: number, message: string) => {
    if (!open.mistakes.some((m) => m.at === at && m.message === message)) open.mistakes.push({ at, message });
  };
  limits(script, wrong);
  const gone = (kind: string, name: string) => wrong(0, `The game needs a ${kind} called "${name}", and it's gone. Was it renamed?`);
  const reader: Reader = {
    cue(name, part = 1, options = {}) {
      open.calls.push((r) => r.cue(name, part, options));
      const scene = script.scenes.get(name);
      if (!scene) {
        gone('SCENE', name);
        return [];
      }
      open.used.add(`${name}\n${part}`);
      open.blanks.set(name, new Set([...(open.blanks.get(name) ?? []), ...Object.keys(options.blanks ?? {})]));
      const cues = scene.parts[part - 1];
      if (!cues) {
        wrong(scene.at, `"${name}" needs at least ${part} parts, and has ${scene.parts.length}. Is a [stage direction] missing?`);
        return [];
      }
      if (!cues.length) wrong(scene.at, `Part ${part} of "${name}" has nothing in it. Somebody has to say something there.`);
      const steps = spoken(cues, cast, wrong, options);
      const ends = 'end' in (steps.at(-1) ?? {});
      if (options.as && !ends) wrong(cues.at(-1)?.at ?? scene.at, `Part ${part} of "${name}" has to finish with an ENDING: line.`);
      if (!options.as && ends) wrong(cues.at(-1)!.at, "The game doesn't end here, so there can't be an ENDING.");
      for (const { text, at } of cues) if (/\{them\b/.test(text) && !options.blanks?.them) wrong(at, "It isn't settled yet who {them} is in this part of the scene.");
      const filled = (text: string) => Object.entries(options.blanks ?? {}).reduce((s, [from, to]) => s.replaceAll(`{${from}}`, `{${to}}`).replaceAll(`{${from}.`, `{${to}.`), text);
      return steps.map((s): Step => {
        if ('end' in s) return { end: filled(s.end), ...(options.as ? { as: options.as } : {}) };
        if (!('say' in s)) return s;
        return { ...s, line: typeof s.line === 'string' ? filled(s.line) : Object.fromEntries(Object.entries(s.line).map(([k, v]) => [k, filled(v)])) };
      });
    },
    words(name, keys) {
      open.calls.push((r) => r.words(name, keys));
      const list = script.words.get(name);
      open.used.add(`${name}\nwords`);
      if (!list) gone('WORDS list', name);
      else {
        for (const [key, { at }] of list.entries) if (!keys.includes(key as never)) wrong(at, `Nothing asks for "${key}" in "${name}". Was it renamed?`);
        const missing = keys.filter((k) => !list.entries.has(k));
        if (missing.length) wrong(list.at, `"${name}" also needs: ${missing.join(', ')}.`);
      }
      return Object.fromEntries(keys.map((k) => [k, list?.entries.get(k)?.text ?? k])) as Record<(typeof keys)[number], string>;
    },
    word(name, key, most = Infinity) {
      open.calls.push((r) => r.word(name, key, most));
      const list = script.words.get(name);
      const entry = list?.entries.get(key);
      open.used.add(`${name}\nwords`).add(`${name}\n.${key}`);
      if (!list) gone('WORDS list', name);
      else if (!entry) wrong(list.at, `"${name}" also needs: ${key}.`);
      else if (entry.text.length > most) wrong(entry.at, `"${entry.text}" is too long. There's room for ${most} letters.`);
      if (list) open.shared.add(name);
      return entry?.text ?? key;
    },
    reactions(section) {
      open.calls.push((r) => r.reactions(section));
      return script.reactions.filter((r) => {
        if (section !== undefined && r.section !== section) return false;
        open.used.add(`${r.at}`);
        return true;
      }).flatMap((r) => pieces(r, cast, wrong));
    },
  };
  return { open, reader };
}

export function read(file: string, source: string, cast: Cast): Reader {
  const { open, reader } = start(file, source, cast);
  opened.push(open);
  return reader;
}

function allMistakes({ script, mistakes: found, used, shared }: Open): Mistake[] {
  const stray = (what: string) => `Nothing in the game uses ${what}. Was it renamed?`;
  return [
    ...found,
    ...[...script.scenes.values()].flatMap(({ name, at, parts }) => (parts.some((_, i) => used.has(`${name}\n${i + 1}`))
      ? parts.flatMap((_, i) => (used.has(`${name}\n${i + 1}`) ? [] : [{ at, message: `Nothing uses part ${i + 1} of "${name}". Is there a [stage direction] too many?` }]))
      : [{ at, message: stray(`the scene "${name}"`) }])),
    ...[...script.words.values()].filter((w) => !used.has(`${w.name}\nwords`)).map(({ name, at }) => ({ at, message: stray(`the list "${name}"`) })),
    ...[...shared].flatMap((name) => [...script.words.get(name)!.entries].filter(([key]) => !used.has(`${name}\n.${key}`)).map(([key, { at }]) => ({ at, message: `Nothing asks for "${key}" in "${name}". Was it renamed?` }))),
    ...script.reactions.filter((r) => !used.has(`${r.at}`)).map(({ at, section }) => ({ at, message: `Nothing in the game uses reactions under "${section}". Was it renamed?` })),
  ].sort((a, b) => a.at - b.at);
}

/** How a mistake reads. */
export const told = (file: string, { at, message }: Mistake): string => `${file}${at ? `, line ${at}` : ''}: ${message}`;

/** What is wrong with the scripts that were opened, once all the rules have been loaded. */
export const mistakes = (): string[] => opened.flatMap((o) => allMistakes(o).map((m) => told(o.file, m)));

/** Asks an edited script for everything that the rules asked of the one it would replace. */
export function rehearse(file: string, source: string): { script: Script; cast: Cast; mistakes: Mistake[]; pieces: Piece[]; blanks: Map<string, Set<string>> } {
  const { cast, calls } = opened.find((o) => o.file === file)!;
  const { open, reader } = start(file, source, cast);
  const found: Piece[] = [];
  const listening: Reader = {
    ...reader, reactions(section) {
      const said = reader.reactions(section);
      found.push(...said);
      return said;
    },
  };
  for (const call of calls) call(listening);
  return { script: open.script, cast, mistakes: allMistakes(open), pieces: found, blanks: open.blanks };
}
