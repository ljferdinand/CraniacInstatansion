/**
 * Reads a script: a plain text file, laid out like a screenplay, that holds everything a scenario says. docs/scripts.md explains the layout to
 * whoever writes one. This only reads. What the words are for is decided by the rules that ask for them, in use.ts.
 */

/** Who says a line. Kids go by their role, since any kid could be cast in it. */
export interface Cue {
  /** As written, such as `SNACK CLERK`. More than one only in a reaction. */
  who: string[];
  /** What is in round brackets after the name, such as `only` or an outfit. */
  note?: string;
  text: string;
  at: number;
}
/** Everything said between one stage direction and the next is a part, and the rules decide what happens in between. */
export interface Scene {
  name: string;
  section: string;
  at: number;
  parts: Cue[][];
}
/** A list of words, each with a key that the rules or other lines ask for it by. */
export interface Words {
  name: string;
  section: string;
  at: number;
  entries: Map<string, { text: string; at: number }>;
}
/** Lines for one part of a talk, and when they fit. */
export interface Reaction {
  talk: string;
  part: string;
  section: string;
  at: number;
  rules: { text: string; at: number }[];
  cues: Cue[];
}
export interface Mistake {
  /** Line of the file, from 1. 0 is for something about the whole file. */
  at: number;
  message: string;
}
export interface Script {
  scenes: Map<string, Scene>;
  words: Map<string, Words>;
  reactions: Reaction[];
  mistakes: Mistake[];
}

/** What word processors turn plain typing into, and back. The game's font only has plain characters. */
const PLAIN: [RegExp, string][] = [[/[\u2018\u2019\u201a\u2032]/g, "'"], [/[\u201c\u201d\u201e\u2033]/g, '"'], [/[\u2010-\u2015]/g, '-'], [/\u2026/g, '...'], [/[\u00a0\u2009\u202f\t]/g, ' '], [/[\ufeff\u200b]/g, '']];
export const plain = (text: string): string => PLAIN.reduce((s, [from, to]) => s.replace(from, to), text);

const SPEAKER = /^([A-Z][A-Z0-9 ,.'-]*?)(?: \(([^)]+)\))?: *(.*)$/;
const ENTRY = /^([a-zA-Z]\w*): *(.*)$/;

export function parse(source: string): Script {
  const script: Script = { scenes: new Map(), words: new Map(), reactions: [], mistakes: [] };
  const wrong = (at: number, message: string) => void script.mistakes.push({ at, message });
  let section = '';
  let block: Scene | Words | Reaction | null = null;
  /** What an indented line carries on. */
  let last: { text: string } | null = null;

  plain(source).split(/\r\n|\n|\r/).forEach((raw, i) => {
    const at = i + 1;
    const line = raw.trim();
    if (!line) return void (last = null);
    if (line.startsWith('#')) return;
    if (/^\s{2,}/.test(raw) && last) {
      last.text = `${last.text} ${line}`.trim();
      return;
    }
    last = null;
    const title = /^==+ *(.*?) *=*$/.exec(line);
    if (title) {
      section = title[1];
      block = null;
      return;
    }
    const heading = /^(SCENE|WORDS|REACTION): *(.*)$/.exec(line);
    if (heading) {
      const [, kind, name] = heading;
      if (kind === 'REACTION') {
        const [talk, part = '', ...rest] = name.split(',').map((s) => s.trim());
        if (!talk || !part || rest.length) wrong(at, 'A REACTION names a talk and a part of it, like "REACTION: chat, opener".');
        script.reactions.push(block = { talk, part, section, at, rules: [], cues: [] });
        return;
      }
      const list: Map<string, Scene | Words> = kind === 'SCENE' ? script.scenes : script.words;
      if (!name) wrong(at, `This ${kind} needs a name.`);
      if (list.has(name)) wrong(at, `There is already a ${kind} called "${name}", on line ${list.get(name)!.at}.`);
      block = kind === 'SCENE' ? { name, section, at, parts: [[]] } : { name, section, at, entries: new Map() };
      if (!list.has(name)) list.set(name, block);
      return;
    }
    if (!block) return wrong(at, 'This line is outside any scene. It belongs under a line that starts with SCENE:, WORDS: or REACTION:.');
    if (line.startsWith('[')) {
      if (!line.endsWith(']')) return wrong(at, 'This [stage direction] never closes. It needs a ] at the end.');
      if ('parts' in block) block.parts.push([]);
      else if ('rules' in block) {
        if (block.cues.length) wrong(at, "A reaction's [rules] go above its first line.");
        block.rules.push(...line.slice(1, -1).split(';').map((text) => ({ text: text.trim(), at })).filter((r) => r.text));
      } else wrong(at, 'A WORDS list has no [stage directions].');
      return;
    }
    if ('entries' in block) {
      const entry = ENTRY.exec(line);
      if (!entry) return wrong(at, 'A line in a WORDS list starts with its key, like "name: a jar of pickles".');
      if (block.entries.has(entry[1])) return wrong(at, `"${entry[1]}" is in this list twice.`);
      block.entries.set(entry[1], last = { text: entry[2], at } as { text: string; at: number });
      return;
    }
    const spoken = SPEAKER.exec(line);
    if (!spoken) return wrong(at, 'Who says this? Start the line with a name in capitals and a colon, like "GUS: I had one hot dog." A line that carries on from the one above starts with two spaces.');
    const cue: Cue = { who: spoken[1].split(',').map((s) => s.trim()), ...(spoken[2] ? { note: spoken[2] } : {}), text: spoken[3], at };
    last = cue;
    ('parts' in block ? block.parts.at(-1)! : block.cues).push(cue);
  });
  for (const cue of cuesIn(script)) if (!cue.text) wrong(cue.at, `${cue.who.join(', ')} has nothing to say here.`);
  return script;
}

export const cuesIn = (script: Script): Cue[] =>
  [...[...script.scenes.values()].flatMap((s) => s.parts.flat()), ...script.reactions.flatMap((r) => r.cues)];
