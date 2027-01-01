/** Everything worth checking about one night. Each night has a file of its own, so that they run side by side. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recast } from '../src/cast/cast.ts';
import { play, settle } from '../src/core/autoplay.ts';
import type { Move } from '../src/core/solver.ts';
import { DOOMED, type Warn, World } from '../src/core/world.ts';
import type { Game } from '../src/format/types.ts';
import { generate, prove } from '../src/generator/generate.ts';
import type { Scenario } from '../src/generator/catalog.ts';
import { scenario as drivein } from '../src/content/drivein/catalog/index.ts';

export const act = (game: Game, moves: Move[], warn: Warn = 'tell'): World => {
  const world = new World(game, undefined, warn);
  settle(world);
  for (const move of moves) play(world, move);
  return world;
};

export function night(seed: string, scenario: Scenario = drivein) {
  const run = generate(scenario, seed);
  const game = recast(run.game, seed);
  return { run, game, ...prove(game) };
}

export function checkNight(seed: string, scenario: Scenario = drivein): void {
  const { run, game, flaw, solution } = night(seed, scenario);

  test(`night ${seed} can be won, and only planted choices can ruin it`, () => {
    assert.equal(flaw, null);
    // Everything that fits tonight's twists, one thing that happens by waiting too long, and as many dealt ones as there ought to be.
    const kinds = run.plan.endings.map((id) => scenario.endings.find((e) => e.id === id)!.kind);
    const fits = scenario.endings.filter((e) => e.kind === 'always' && (!e.withTwist || [e.withTwist].flat().some((t) => run.plan.twists!.includes(t))));
    assert.equal(kinds.filter((k) => k === 'always').length, fits.length);
    assert.equal(kinds.filter((k) => k === 'drift').length, 1);
    assert.equal(kinds.filter((k) => k === 'dealt').length, scenario.size.dealt);
    assert.ok(kinds.length >= 4);
    const world = act(game, solution.moves!);
    assert.equal(world.state.ending, 'theEnd');
    assert.equal(world.tune, scenario.base.finale);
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

  test(`night ${seed} can take a kid, and the others can still win`, () => {
    assert.equal(solution.losses.size, 1);
    for (const [id, moves] of solution.losses) {
      const early = act(game, moves.slice(0, -1));
      const gone = early.state.ego;
      const held = early.state.held.map((h) => h.object);
      const world = act(game, moves);
      assert.deepEqual(world.state.lost, { [gone]: id });
      assert.notEqual(world.state.ego, gone);
      // Nothing is lost with them, and the music carries on.
      assert.deepEqual(world.state.held.map((h) => h.object), held);
      assert.ok(world.state.held.every((h) => h.by !== gone));
      assert.equal(world.tune, world.room.tune);
      // Nobody can switch back to them, also after a reload.
      const back = new World(game, JSON.parse(JSON.stringify(world.save())));
      for (let i = 0; i < 3; i++) {
        play(back, null);
        assert.notEqual(back.state.ego, gone);
      }
    }
    const world = act(game, solution.without!);
    assert.equal(world.state.ending, 'theEnd');
    assert.equal(Object.keys(world.state.lost).length, 1);
    assert.match(world.state.ended!, /is still (out|in) there/);
  });

  test(`every bad ending of night ${seed} plays out, never to the music of the room, and with one verb left`, () => {
    for (const { id } of game.endings!.filter((e) => !e.good)) {
      const world = act(game, solution.endings.get(id)!);
      assert.equal(world.state.ending, id);
      assert.equal(world.state.hush, true);
      assert.equal(world.tune ?? null, world.state.tune);
      assert.equal(world.state.dropped.length, game.verbs.length - 1, id);
      assert.ok(world.before);
    }
  });

  test(`every way to ruin night ${seed} has a warning that can be found`, () => {
    for (const { id, sign } of [...game.losses!, ...game.dooms!, ...game.endings!.filter((e) => !e.good)]) {
      if (!sign) continue;
      const rules = game.rules.filter((r) => r.verb === sign.verb && r.a === sign.a);
      assert.ok(rules.some((r) => r.do.some((s) => 'say' in s)), id);
    }
  });
}
