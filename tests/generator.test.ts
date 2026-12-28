import assert from 'node:assert/strict';
import { test } from 'node:test';
import { play } from '../src/core/autoplay.ts';
import { findRule } from '../src/core/logic.ts';
import { solve } from '../src/core/solver.ts';
import { assemble, generate } from '../src/generator/generate.ts';
import { act, night } from './night.ts';
import { scenario } from '../src/content/drivein/catalog/index.ts';

test('the same seed always gives the same night', () => {
  assert.deepEqual(generate(scenario, 'K7Q2M').game, generate(scenario, 'K7Q2M').game);
});

test('reel seven can be stopped until the lever breaks', () => {
  const { game, solution } = night('K7Q2M');
  const start = solution.dooms.get('sevenDoom')!;
  const lit = start.findIndex((m) => m?.verb === 'use' && m.a === 'sevenCan') + 1;
  const world = act(game, start.slice(0, lit + 7));
  assert.equal(world.state.flags.leverBroke, false);
  play(world, { verb: 'turnoff', a: 'projector' });
  assert.equal(world.state.flags.sevenRunning, false);
  for (let i = 0; i < 20; i++) play(world, { verb: 'whatis', a: 'projector' });
  assert.equal(world.state.ended, null);
  // One command later it's too late.
  const late = act(game, start);
  play(late, { verb: 'turnoff', a: 'projector' });
  assert.equal(late.state.flags.sevenRunning, true);
  assert.ok(findRule(late.ix, late.state, { verb: 'walk', a: 'hatch' }));
});

test('no doom is a false alarm', () => {
  const run = generate(scenario, 'K7Q2M');
  assert.equal(solve(assemble(scenario, { ...run.plan, endings: [] }), { pastDoom: true }).falseAlarm, null);
});
