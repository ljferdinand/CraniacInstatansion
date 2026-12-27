/** Plays every possible command from every reachable situation. */
import type { Game, Step } from '../format/types.ts';
import {
  type Command, type State, Index, actorRoom, findRule, inPlace, inventory, needsSecond, newState, nextKid, runSteps,
} from './logic.ts';

/** `null` means switching to the next kid. */
export type Move = Command | null;

export interface Solution {
  /** Shortest list of commands that reaches an ending, or null if there is none. */
  moves: Move[] | null;
  /** Commands leading to a situation the player can never win from, or null if there is none. */
  deadEnd: Move[] | null;
  /** Commands no rule answers. */
  unanswered: Command[];
  situations: number;
}

export function commands(ix: Index, s: State): Command[] {
  const room = s.kidRoom[s.ego];
  const things = [
    ...ix.game.actors.filter((a) => a.id !== s.ego && actorRoom(ix, s, a.id) === room).map((a) => a.id),
    ...ix.room(room).objects.filter((o) => inPlace(ix, s, o.id)).map((o) => o.id),
    ...inventory(s, s.ego),
  ];
  const out: Command[] = [];
  for (const { id: verb } of ix.game.verbs) {
    if (verb === 'newkid') continue;
    for (const a of things) {
      if (!needsSecond(ix, verb, a)) out.push({ verb, a });
      else for (const b of things) if (b !== a) out.push({ verb, a, b });
    }
  }
  return out;
}

/** Whether steps change the situation, rather than only talk about it. */
const lasting = (steps: Step[]): boolean =>
  steps.some((s) => ('if' in s ? lasting(s.then) || lasting(s.else ?? []) : !('say' in s || 'wait' in s || 'walk' in s || 'face' in s)));

export function solve(game: Game, limit = 200_000): Solution {
  const ix = new Index(game);
  const first = newState(ix);
  runSteps(first, game.start.do);

  // The order things were picked up in doesn't change what can happen next.
  const key = (s: State) =>
    JSON.stringify([s.ego, s.kidRoom, s.flags, s.objects, s.held.map((h) => h.object + ' ' + h.by).sort(), s.gone.toSorted(), s.hidden, s.ended]);
  const states: State[] = [first];
  const seen = new Map([[key(first), 0]]);
  const from: ({ at: number; move: Move } | null)[] = [null];
  const parents: number[][] = [[]];
  const unanswered = new Map<string, Command>();
  let won = -1;

  for (let i = 0; i < states.length; i++) {
    if (states.length > limit) throw new Error(`More than ${limit} situations`);
    const s = states[i];
    if (s.ended) {
      if (won < 0) won = i;
      continue;
    }
    for (const move of [null, ...commands(ix, s)]) {
      const rule = move && findRule(ix, s, move);
      if (move && !rule && move.verb !== 'walk') unanswered.set(JSON.stringify(move), move);
      if (move && !(rule && lasting(rule.do))) continue;
      const next = structuredClone(s);
      if (move && rule) runSteps(next, rule.do, move);
      else next.ego = nextKid(ix, s);
      const k = key(next);
      let at = seen.get(k);
      if (at === undefined) {
        at = states.length;
        seen.set(k, at);
        states.push(next);
        from.push({ at: i, move });
        parents.push([]);
      }
      parents[at].push(i);
    }
  }

  const path = (at: number): Move[] => {
    const moves: Move[] = [];
    for (let step = from[at]; step; step = from[step.at]) moves.unshift(step.move);
    return moves;
  };

  // Walk back from every ending. Whatever is never reached is a dead end.
  const winnable = new Set(states.flatMap((s, i) => (s.ended ? [i] : [])));
  const queue = [...winnable];
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
    for (const p of parents[i]) {
      if (!winnable.has(p)) {
        winnable.add(p);
        queue.push(p);
      }
    }
  }
  const stuck = states.findIndex((_, i) => !winnable.has(i));

  return {
    moves: won < 0 ? null : path(won),
    deadEnd: stuck < 0 ? null : path(stuck),
    unanswered: [...unanswered.values()],
    situations: states.length,
  };
}
