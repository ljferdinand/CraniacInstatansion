/** Shorthand for writing any scenario's dialog, for any three kids. */
import type { Cond, Piece, Talk, TalkCond } from '../format/types.ts';
import { flag, lost } from './script.ts';

export const knows = (fact: string, is = true): TalkCond => ({ knows: fact, is });
const youKnow = (fact: string, is = true): TalkCond => ({ youKnow: fact, is });
export const here = (room: string, is = true): TalkCond => ({ here: room, is });
export const together = (kid: string): TalkCond => ({ with: kid, is: true });
export const warm: TalkCond = { bond: 'warm', is: true };
export const cool: TalkCond = { bond: 'cool', is: true };

type Lines = string | string[];
/** One entry for each kid, in the scenario's order. */
type Each<T> = [T, T, T];

/** What a grown-up makes of what a kid is wearing. */
export const outfits = (by: string, said: Record<string, string>): Piece[] =>
  Object.entries(said).map(([wearing, line]) => ({ talk: 'notice', part: 'point', by, wearing, line }));

export const once = (id: string, ...parts: string[]): Talk => ({ id, parts: parts.map((p) => ({ id: p })) });
export const always = (id: string, ...openers: string[]): Talk => ({ id, parts: [...openers.map((p) => ({ id: p })), { id: 'point', again: true }] });

/** The fact that a kid is gone. */
const missed = (k: string): string => `missed${k[0].toUpperCase()}${k.slice(1)}`;

export function writer<Kid extends string>(KIDS: readonly Kid[]) {
  /** Nobody talks about a friend as if they were still around once they're gone, unless the piece is about that. */
  const around = (line: string, by: string, when: TalkCond[]): TalkCond[] =>
    KIDS.filter((k) => k !== by && line.includes(`{${k}`) && !when.some((c) => ('you' in c && c.you === k) || ('flag' in c && c.flag === lost(k)) || ('knows' in c && c.knows === missed(k)) || ('news' in c && c.news === missed(k))))
      .map((k) => flag(lost(k), false));
  /** Lines for one part of a talk, for one speaker. */
  const lines = (talk: string, part: string, by: string, when: TalkCond[], said: Lines): Piece[] =>
    [said].flat().map((line) => {
      const all = [...when, ...around(line, by, when)];
      return { talk, part, by, ...(all.length ? { when: all } : {}), line };
    });
  /** The same, for each kid in turn. */
  const kids = (talk: string, part: string, when: TalkCond[], ...said: Each<Lines>): Piece[] =>
    KIDS.flatMap((k, i) => lines(talk, part, k, when, said[i]));
  /** Something one kid can tell another, who then knows it too. */
  const news = (fact: string, when: Cond[], ...said: Each<string>): Piece[] =>
    kids('chat', 'point', [knows(fact), youKnow(fact, false), ...when], ...said).map((p) => ({ ...p, tells: fact }));
  /** News that used to be one kid's business, now that they're gone. */
  const recalling = (gone: Kid, fact: string, when: Cond[], line: string): Piece[] =>
    KIDS.filter((k) => k !== gone).flatMap((k) => lines('chat', 'point', k, [knows(fact), youKnow(fact, false), ...when, flag(lost(gone))], line)).map((p) => ({ ...p, tells: fact }));
  /** What a friend says on seeing something happen. */
  const aside = (fact: string, ...said: Each<Lines>): Piece[] => kids('aside', 'point', [{ news: fact }], ...said);
  /** The same line from either of the friends who are left. */
  const without = (talk: string, part: string, when: (gone: Kid) => TalkCond[], ...said: Each<(gone: string) => Lines>): Piece[] =>
    KIDS.flatMap((gone) => KIDS.flatMap((k, i) => (k === gone ? [] : lines(talk, part, k, when(gone), said[i](`{${gone}}`)))));
  return { lines, missed, kids, news, recalling, aside, without };
}
