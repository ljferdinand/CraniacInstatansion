import type { Game } from './types.ts';
import { paginate, quoted } from './text.ts';

/** What is heard of a page of speech, and by whom. The narrator only repeats what something else says. */
export interface Spoken {
  who: string;
  text: string;
}

/** What is heard of each page of a line. The narrator is silent, except for the words of something nobody can see. */
export function heard(who: string, line: string, aloud = false): string[] {
  const pages = paginate(line);
  return who !== 'narrator' ? pages : aloud ? quoted(pages) : pages.map(() => '');
}

/** Everything that can be heard in a game that has its cast, once each. */
export function spoken(game: Game): Spoken[] {
  const kids = game.actors.filter((a) => a.kid).map((a) => a.id);
  const all = new Map<string, Spoken>();
  const add = (who: string, line: string, aloud?: boolean) => {
    for (const text of heard(who, line, aloud)) if (text) all.set(`${who}: ${text}`, { who, text });
  };
  const walk = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    if ('say' in value) {
      const { say, line, aloud } = value as { say: string; line: string | Record<string, string>; aloud?: boolean };
      for (const kid of kids) add(say === 'ego' ? kid : say, typeof line === 'string' ? line : line[kid], aloud);
    }
    Object.values(value).forEach(walk);
  };
  walk([game.rules, game.start, game.clocks]);
  for (const p of game.pieces ?? []) for (const who of p.by ? [p.by] : game.actors.map((a) => a.id)) add(who, p.line);
  return [...all.values()];
}
