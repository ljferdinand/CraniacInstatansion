/**
 * Who has seen what, how the kids are getting along, and what has been said already: everything that decides which pieces of dialog fit.
 *
 * It's kept apart from the rest of a game's state on purpose. No rule can ask about it, so the solver never has to look at it, and
 * nothing anybody says can change whether a night can be won.
 */
import type { Cond, Fact, Piece, TalkCond } from '../format/types.ts';
import { type Index, type State, actorRoom, test } from './logic.ts';

/** Conditions that rules can have too. */
export const isPlain = (c: TalkCond): c is Cond => ['flag', 'state', 'has', 'kid', 'actor'].some((k) => k in c);
/** The fact a condition is about, if it's about one. */
export const factIn = (c: TalkCond): string | null => ('knows' in c ? c.knows : 'youKnow' in c ? c.youKnow : 'news' in c ? c.news : null);

export interface Mind {
  /** Pieces that are resting, by their place in the game's list. */
  said: number[];
  /** Facts each kid knows. */
  knows: Record<string, string[]>;
  /** Facts that could only be seen as they happened, and have. */
  over: string[];
  /** How each two kids get along. */
  bonds: Record<string, number>;
}

/** Bonds go this far up and down, and count as warm or cool from here. */
export const BOND_MOST = 3;
export const BOND_FELT = 2;

export const newMind = (ix: Index): Mind => ({ said: [], knows: Object.fromEntries(ix.kids().map((k) => [k.id, []])), over: [], bonds: {} });

export const pairOf = (a: string, b: string): string => [a, b].sort().join('+');

export function addBond(mind: Mind, a: string, b: string, by: number): void {
  if (a === b) return;
  const key = pairOf(a, b);
  mind.bonds[key] = Math.max(-BOND_MOST, Math.min(BOND_MOST, (mind.bonds[key] ?? 0) + by));
}

/** Another kid in the same room, starting with whoever comes after the one being played. */
export function friendOf(ix: Index, s: State): string | null {
  const kids = ix.kids().map((k) => k.id);
  const at = kids.indexOf(s.ego);
  const others = [...kids.slice(at + 1), ...kids.slice(0, at)];
  return others.find((k) => actorRoom(ix, s, k) === s.rooms[s.ego]) ?? null;
}

const learn = (mind: Mind, kid: string | null, fact: string): boolean => {
  const known = kid && mind.knows[kid];
  if (!known || known.includes(fact)) return false;
  known.push(fact);
  return true;
};

/** Everybody takes in what they can see. Returns the first thing a friend standing by has only just found out, and who that is. */
export function notice(ix: Index, s: State, mind: Mind): { fact: string; who: string } | null {
  let news: { fact: string; who: string } | null = null;
  const seenBy = (f: Fact, kid: string) => {
    const room = actorRoom(ix, s, kid);
    return !f.in || room === (f.in === 'here' ? s.rooms[s.ego] : f.in);
  };
  for (const f of ix.game.facts ?? []) {
    if (mind.over.includes(f.id) || !test(ix, s, f.when)) continue;
    if (f.in === 'here') mind.over.push(f.id);
    for (const { id: kid } of ix.kids()) {
      if (!seenBy(f, kid) || !learn(mind, kid, f.id)) continue;
      if (kid !== s.ego && actorRoom(ix, s, kid) === s.rooms[s.ego]) news ??= { fact: f.id, who: kid };
    }
  }
  return news;
}

interface Company {
  who: string;
  /** Who is listening, if it's anybody in particular. */
  you: string | null;
  news?: string;
}

function fits(ix: Index, s: State, mind: Mind, p: Piece, { who, you, news }: Company): boolean {
  if (p.by && p.by !== who) return false;
  const holds = (c: TalkCond): boolean => {
    if ('knows' in c) return (mind.knows[who]?.includes(c.knows) ?? false) === c.is;
    if ('youKnow' in c) return (!!you && (mind.knows[you]?.includes(c.youKnow) ?? false)) === c.is;
    if ('news' in c) return news === c.news;
    if ('you' in c) return (you === c.you) === c.is;
    if ('here' in c) return (s.rooms[s.ego] === c.here) === c.is;
    if ('with' in c) return (actorRoom(ix, s, c.with) === s.rooms[s.ego]) === c.is;
    if ('bond' in c) {
      const bond = you ? (mind.bonds[pairOf(who, you)] ?? 0) : 0;
      return (c.bond === 'warm' ? bond >= BOND_FELT : bond <= -BOND_FELT) === c.is;
    }
    return test(ix, s, [c]);
  };
  return (p.when ?? []).every(holds);
}

/** Picks what to say for one part of a talk, or null if there's nothing left to say. */
export function choose(ix: Index, s: State, mind: Mind, talk: string, part: { id: string; again?: boolean }, company: Company): Piece | null {
  const fitting = (ix.game.pieces ?? []).flatMap((p, i) => (p.talk === talk && p.part === part.id && fits(ix, s, mind, p, company) ? [i] : []));
  let pick = fitting.find((i) => !mind.said.includes(i));
  if (pick === undefined && part.again) {
    mind.said = mind.said.filter((i) => !fitting.includes(i));
    [pick] = fitting;
  }
  if (pick === undefined) return null;
  mind.said.push(pick);
  const piece = ix.game.pieces![pick];
  if (piece.tells) learn(mind, company.you, piece.tells);
  return piece;
}
