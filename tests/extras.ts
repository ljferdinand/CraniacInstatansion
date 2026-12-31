/** Other ways to win, for the test file of each scenario, so that they run side by side. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recast } from '../src/cast/cast.ts';
import { play } from '../src/core/autoplay.ts';
import { solve } from '../src/core/solver.ts';
import { World } from '../src/core/world.ts';
import { showOf } from '../src/content/shows.ts';
import { assemble, generate } from '../src/generator/generate.ts';
import { act, night } from './night.ts';

const unheard = (world: World) => world.transcript.filter((t) => !t.present).map((t) => t.text);

/** `nights` have every ending there is between them, and the first of them has something wild in it. */
export function checkExtras(show: string, nights: string[]): void {
  const { scenario } = showOf(show)!;
  const named = scenario.extras!.filter((e) => e.name).map((e) => e.id);
  const seen = new Set<string>();

  for (const seed of nights) test(`${show}, night ${seed}: every other way to win gets to its ending, with everybody or without`, () => {
    const { plan } = generate(scenario, seed);
    const game = recast(assemble(scenario, { ...plan, endings: [] }), seed);
    const quick = solve(recast(assemble(scenario, { ...plan, endings: [], losses: [] }), seed), { limit: 1_000_000 });
    for (const id of plan.extras.filter((e) => named.includes(e))) {
      const moves = quick.endings.get(id);
      assert.ok(moves, `${id} is out of reach`);
      seen.add(id);
      const world = act(game, moves);
      assert.equal(world.state.ending, id);
      assert.equal(world.tune, scenario.base.finale);
      assert.deepEqual(unheard(world), [], id);
      // The same again, with somebody gone just before the end.
      const before = act(game, moves.slice(0, -1));
      for (const kid of game.actors.filter((a) => a.kid && a.id !== before.state.ego)) {
        const save = JSON.parse(JSON.stringify(before.save()));
        save.state.lost = { [kid.id]: plan.losses[0] };
        save.state.flags[`lost${kid.id[0].toUpperCase()}${kid.id.slice(1)}`] = true;
        save.state.flags.lostOne = true;
        const short = new World(game, save);
        play(short, moves.at(-1)!);
        assert.equal(short.state.ending, id);
        assert.match(short.state.ended!, new RegExp(`${kid.name} is still (out|in) there`));
        assert.deepEqual(unheard(short), [], `${id}, without ${kid.id}`);
      }
    }
  });

  test(`${show}: those nights have every other way to win between them`, () => {
    assert.deepEqual(named.filter((id) => !seen.has(id)), []);
  });

  test(`${show}, night ${nights[0]}: something wild still leaves it fair, and closes once the night is ruined`, () => {
    const { run, flaw, solution } = night(nights[0], scenario);
    assert.ok(run.plan.extras.some((id) => scenario.extras!.find((e) => e.id === id)!.kind === 'wild'));
    assert.equal(flaw, null);
    assert.deepEqual(run.game.endings!.filter((e) => !solution.endings.has(e.id)), []);
    assert.equal(solve(assemble(scenario, { ...run.plan, endings: [] }), { pastDoom: true }).falseAlarm, null);
  });
}
