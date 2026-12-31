import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recast } from '../src/cast/cast.ts';
import { demoNames, freshDemo } from '../src/content/demos.ts';
import { shows } from '../src/content/shows.ts';
import { playing, settle } from '../src/core/autoplay.ts';
import { doomOf } from '../src/core/logic.ts';
import { DOOMED, World } from '../src/core/world.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { act } from './night.ts';

const stale = 'The catalog has changed: npm run build:demos';

for (const { scenario, demos } of shows) test(`${scenario.base.title} has a demo of everything that can go wrong, and of winning`, () => {
  const wanted = ['theEnd', 'without', 'smallTalk', ...scenario.losses.map((l) => l.id), ...new Set(scenario.losses.flatMap((l) => l.dooms.map((d) => d.id))), ...scenario.ruins.map((r) => `${r.id}Doom`), ...scenario.endings.flatMap((e) => [e.id, ...(e.dooms ?? []).map((d) => d.id)])];
  assert.deepEqual(demos.map((d) => d.id).sort(), wanted.sort(), stale);
  assert.deepEqual([...demoNames(scenario).keys()].sort(), wanted);
});

for (const { scenario, demos } of shows) test(`every demo of ${scenario.base.title} gets to where it says, with the pointer gliding`, () => {
  for (const { id, kind, seed, attempt, moves } of demos) {
    const world = new World(recast(assemble(scenario, plan(scenario, seed, attempt)), seed));
    settle(world);
    for (const [i, move] of moves.entries()) {
      assert.ok(!world.state.ended, `${id} was over early. ${stale}`);
      if (kind === 'ruin') assert.equal(doomOf(world.ix, world.state), undefined, `${id}, move ${i}. ${stale}`);
      for (const _ of playing(world, move, true)) world.tick();
    }
    // ScummVM would leave these lines out. The narrator can quote somebody who is not there.
    assert.deepEqual(world.transcript.filter((t) => !t.present).map((t) => t.text), [], `${id}, night ${seed}`);
    if (kind === 'ruin') {
      assert.equal(doomOf(world.ix, world.state)?.id, id, stale);
      assert.equal(world.transcript.at(-1)?.text, DOOMED);
    } else if (kind === 'talk') assert.equal(world.state.ended, null);
    else if (kind === 'loss') {
      assert.deepEqual(Object.values(world.state.lost), [id], stale);
      assert.equal(doomOf(world.ix, world.state), undefined);
    } else if (kind === 'without') {
      assert.equal(world.state.ending, 'theEnd', stale);
      assert.equal(Object.keys(world.state.lost).length, 1);
    } else assert.equal(world.state.ending, id, stale);
  }
});

for (const { scenario } of shows) test(`a new night of ${scenario.base.title} to watch is one whose own bad endings are not in the way`, () => {
  const run = freshDemo(scenario);
  assert.equal(act(recast(run.game, run.seed), run.solution.moves!).state.ending, 'theEnd');
});
