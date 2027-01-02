/** Nights the game can play by itself, to show one way to win and everything that can go wrong. */
import { newSeed, recast } from '../cast/cast.ts';
import { OutOfSight, play, settle } from '../core/autoplay.ts';
import type { Move } from '../core/solver.ts';
import { World } from '../core/world.ts';
import type { Scenario } from '../generator/catalog.ts';
import { type Run, generate } from '../generator/generate.ts';

export interface Demo {
  /** The ending it reaches, the doom it brings about, or the way it loses a kid. The one that is only talk gets nowhere. */
  id: string;
  /** `without` is a win after losing a kid. */
  kind: 'win' | 'without' | 'talk' | 'loss' | 'ruin' | 'ending';
  seed: string;
  /** Which deal of that seed, so that nobody has to wait for a proof. */
  attempt: number;
  moves: Move[];
}

/** What to call each demo a scenario can have, in the order they're listed. */
export const demoNames = (scenario: Scenario): Map<string, string> => new Map<string, string>([
  ['theEnd', 'The good ending'],
  ['without', 'To the good ending, one kid short'],
  ['smallTalk', 'Three kids, one night'],
  ...scenario.losses.map((l) => [l.id, l.name] as const),
  ...scenario.ruins.map((r) => [`${r.id}Doom`, r.name] as const),
  ...scenario.losses.flatMap((l) => l.dooms.map((d) => [d.id, d.name] as const)),
  ...scenario.endings.flatMap((e) => (e.dooms ?? []).map((d) => [d.id, d.name] as const)),
  ...scenario.endings.map((e) => [e.id, e.name] as const),
]);

/**
 * Deals a new night along with the moves that win it. Those are worked out without the bad endings, and about one time in five they
 * would walk into one, so this plays them through and deals again if they do. So it does if they can't be clicked: they may use something
 * from where it lies on somebody at the other end of the room, where a person would pick it up first.
 */
export function freshDemo(scenario: Scenario): Run {
  for (;;) {
    const run = generate(scenario, newSeed());
    const world = new World(recast(run.game, run.seed));
    settle(world);
    try {
      for (const move of run.solution.moves!) if (!world.state.ended) play(world, move);
    } catch (e) {
      if (e instanceof OutOfSight) continue;
      throw e;
    }
    if (world.state.ending === 'theEnd') return run;
  }
}

/** Moves written out one to a line, for a route made by hand: a verb and what it's for, or `next kid`. */
export const moves = (script: string): Move[] => script.trim().split('\n').map((line) => {
  const [verb, a, b] = line.trim().split(' ');
  return verb === 'next' ? null : { verb, a, ...(b ? { b } : {}) };
});
