/** What's particular to Slack Harbor. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { names } from '../src/cast/names.ts';
import { wardrobe } from '../src/cast/wardrobe.ts';
import { recast } from '../src/cast/cast.ts';
import { play } from '../src/core/autoplay.ts';
import { type Move, solve } from '../src/core/solver.ts';
import { showOf } from '../src/content/shows.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { act, night } from './night.ts';

const { scenario, smallTalk } = showOf('lowtide')!;
/** The first night with a certain somebody in it. */
const having = (twist: string) => {
  for (let i = 0; ; i++) if (plan(scenario, `B${i}`).twists!.includes(twist)) return `B${i}`;
};

for (const { id, kind, actor } of scenario.twists!) {
  test(`with ${id} as the ${kind}, a night can be won, and only planted choices can ruin it`, () => {
    const { game, flaw, solution } = night(having(id), scenario);
    assert.equal(flaw, null);
    if (actor) assert.ok(game.actors.some((a) => a.id === id));
    const world = act(game, solution.moves!);
    assert.equal(world.state.ending, 'theEnd');
    for (const done of ['seaFree', 'belowCalm', 'ferryFixed', 'lampLit']) assert.equal(world.state.flags[done], true, done);
  });
}

test('the plug can be put back until the chain snaps', () => {
  const { game, solution } = night('BBBBB', scenario);
  const start = solution.dooms.get('plugDoom')!;
  const out = start.findIndex((m) => m?.a === 'chain') + 1;
  assert.ok(out > 0);
  const back: Move = { verb: 'push', a: 'chain' };
  const world = act(game, start.slice(0, out + 7));
  assert.equal(world.state.flags.chainSnapped, false);
  play(world, back);
  assert.equal(world.state.flags.plugPulled, false);
  assert.equal(world.tune, world.room.tune);
  for (let i = 0; i < 20; i++) play(world, { verb: 'whatis', a: 'chain' });
  assert.equal(world.state.ended, null);
  // The next time it takes just as long as the first.
  for (const move of start.slice(out - 1, out + 7)) play(world, move);
  assert.deepEqual([world.state.flags.plugPulled, world.state.flags.chainSnapped], [true, false]);
  const late = act(game, start);
  play(late, back);
  assert.equal(late.state.flags.plugPulled, true);
});

test('the bell waits until everything on the plaque is done', () => {
  const p = plan(scenario, 'BBBBB');
  const world = act(recast(assemble(scenario, { ...p, endings: [] }), 'BBBBB'), [{ verb: 'pull', a: 'bell' }, { verb: 'read', a: 'plaque' }]);
  assert.equal(world.state.ended, null);
});

test('no doom is a false alarm', () => {
  const p = plan(scenario, 'K7Q2M');
  assert.equal(solve(assemble(scenario, { ...p, endings: [] }), { pastDoom: true }).falseAlarm, null);
});

test('everybody in town has something to say about every outfit', () => {
  for (const by of ['captain', 'gull', 'dot', 'pym', 'wren', 'diver']) {
    const said = scenario.dialog.pieces.filter((p) => p.talk === 'notice' && p.by === by && p.wearing).map((p) => p.wearing);
    assert.deepEqual(said.sort(), wardrobe('lowtide').map((o) => o.id).sort(), by);
  }
});

test('nobody in town shares a name with a kid', () => {
  for (const { name, kid } of scenario.base.actors) if (!kid) assert.ok(!(names as readonly string[]).includes(name), name);
});

test('a stroll around the harbor changes nothing that matters', () => {
  for (const seed of ['K7Q2M', 'BBBBB', 'CCCCC', 'DDDDD']) {
    const world = act(recast(assemble(scenario, plan(scenario, seed)), seed), smallTalk);
    assert.equal(world.state.ended, null);
    assert.equal(world.state.flags.ruined ?? false, false);
  }
});
