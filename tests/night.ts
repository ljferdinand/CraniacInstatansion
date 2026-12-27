/** Everything worth checking about one night. Each night has a file of its own, so that they run side by side. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recast } from '../src/cast/cast.ts';
import { play, settle } from '../src/core/autoplay.ts';
import type { Move } from '../src/core/solver.ts';
import { DOOMED, type Warn, World } from '../src/core/world.ts';
import type { Game } from '../src/format/types.ts';
import { generate, prove } from '../src/generator/generate.ts';
import { scenario } from '../src/content/drivein/catalog/index.ts';

export const act = (game: Game, moves: Move[], warn: Warn = 'tell'): World => {
  const world = new World(game, undefined, warn);
  settle(world);
  for (const move of moves) play(world, move);
  return world;
};

export function night(seed: string) {
  const run = generate(scenario, seed);
  const game = recast(run.game, seed);
  return { run, game, ...prove(game) };
}

export function checkNight(seed: string): void {
  const { run, game, flaw, solution } = night(seed);

  test(`night ${seed} can be won, and only planted choices can ruin it`, () => {
    assert.equal(flaw, null);
    assert.equal(run.plan.endings.length, 4);
    const world = act(game, solution.moves!);
    assert.equal(world.state.ending, 'theEnd');
    assert.equal(world.tune, 'happyEnd');
  });

  test(`night ${seed} says so when it has been ruined, and lets the player take it back`, () => {
    for (const [id, moves] of solution.dooms) {
      const world = act(game, moves, 'undo');
      assert.equal(world.transcript.filter((t) => t.text === DOOMED).length, 1, id);
      const back = new World(game, JSON.parse(JSON.stringify(world.before)), 'undo');
      assert.equal(back.idle, true);
      // A clock starts well before it's too late, so going back can undo more than the last command.
      // Somewhere in the same moves is the way from there to the same ruin.
      const states: string[] = [];
      const replay = act(game, [], 'undo');
      for (const move of moves) {
        states.push(JSON.stringify(replay.state));
        play(replay, move);
      }
      const from = states.lastIndexOf(JSON.stringify(back.state));
      assert.ok(from >= 0, id);
      for (const move of moves.slice(from)) play(back, move);
      const again = back.transcript.some((t) => t.text === DOOMED);
      assert.ok(again, id);
      assert.equal(act(game, moves, 'quiet').transcript.filter((t) => t.text === DOOMED).length, 0, id);
    }
  });

  test(`every bad ending of night ${seed} plays out, in silence and with one verb left`, () => {
    for (const { id } of game.endings!.filter((e) => !e.good)) {
      const world = act(game, solution.endings.get(id)!);
      assert.equal(world.state.ending, id);
      assert.equal(world.tune, undefined);
      assert.equal(world.state.dropped.length, game.verbs.length - 1, id);
      assert.ok(world.before);
    }
  });

  test(`every way to ruin night ${seed} has a warning that can be found`, () => {
    for (const { id, sign } of [...game.dooms!, ...game.endings!.filter((e) => !e.good)]) {
      if (!sign) continue;
      const rules = game.rules.filter((r) => r.verb === sign.verb && r.a === sign.a);
      assert.ok(rules.some((r) => r.do.some((s) => 'say' in s)), id);
    }
  });
}
