/** Nights the game can play by itself, to show one way to win and everything that can go wrong. */
import type { Move } from '../../core/solver.ts';
import { newSeed, recast } from '../../cast/cast.ts';
import { play, settle } from '../../core/autoplay.ts';
import { World } from '../../core/world.ts';
import { type Run, generate } from '../../generator/generate.ts';
import { scenario } from './catalog/index.ts';
import list from './demos.json' with { type: 'json' };

export interface Demo {
  /** The ending it reaches, or the doom it brings about. The one that is only talk gets nowhere. */
  id: string;
  kind: 'win' | 'talk' | 'ruin' | 'ending';
  seed: string;
  /** Which deal of that seed, so that nobody has to wait for a proof. */
  attempt: number;
  moves: Move[];
}

export const demos = list as Demo[];

const names = new Map<string, string>([
  ['theEnd', 'The good ending'],
  ['smallTalk', 'Three kids, one night'],
  ...scenario.ruins.map((r) => [`${r.id}Doom`, r.name] as const),
  ...scenario.endings.flatMap((e) => [[e.id, e.name] as const, ...(e.dooms ?? []).map((d) => [d.id, d.name] as const)]),
]);
export const demoName = (id: string): string => names.get(id) ?? id;

/**
 * Deals a new night along with the moves that win it. Those are worked out without the bad endings, and about one time in five they
 * would walk into one, so this plays them through and deals again if they do.
 */
export function freshDemo(): Run {
  for (;;) {
    const run = generate(scenario, newSeed());
    const world = new World(recast(run.game, run.seed));
    settle(world);
    for (const move of run.solution.moves!) if (!world.state.ended) play(world, move);
    if (world.state.ending === 'theEnd') return run;
  }
}
