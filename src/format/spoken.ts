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

/** Every line that can be heard in a game that has its cast, once each, as the pages it is shown in. A page nobody says anything on is empty. */
export function spokenLines(game: Game): { who: string; pages: string[] }[] {
  const kids = game.actors.filter((a) => a.kid).map((a) => a.id);
  const all = new Map<string, { who: string; pages: string[] }>();
  const add = (who: string, line: string, aloud?: boolean) => {
    const pages = heard(who, line, aloud);
    if (pages.some(Boolean)) all.set(`${who}: ${pages.join('|')}`, { who, pages });
  };
  const walk = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    if ('say' in value) {
      const { say, line, aloud } = value as { say: string; line: string | Record<string, string>; aloud?: boolean };
      for (const kid of kids) add(say === 'ego' ? kid : say, typeof line === 'string' ? line : line[kid], aloud);
    }
    Object.values(value).forEach(walk);
  };
  walk([game.rules, game.start, game.clocks, game.moments]);
  for (const p of game.pieces ?? []) for (const who of p.by ? [p.by] : game.actors.map((a) => a.id)) add(who, p.line);
  return [...all.values()];
}

/** The same, page by page. */
export function spoken(game: Game): Spoken[] {
  const all = new Map<string, Spoken>();
  for (const { who, pages } of spokenLines(game)) for (const text of pages) if (text) all.set(`${who}: ${text}`, { who, text });
  return [...all.values()];
}
