/** What's particular to the house on Dredge Hill. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wardrobe } from '../src/cast/wardrobe.ts';
import { recast } from '../src/cast/cast.ts';
import { play } from '../src/core/autoplay.ts';
import { type Move, solve } from '../src/core/solver.ts';
import { showOf } from '../src/content/shows.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { act, night } from './night.ts';

const { scenario, smallTalk } = showOf('dredge')!;
/** The first night with a certain twist. */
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
    assert.equal(world.state.flags.bossMuted, true);
  });
}

test('the furnace can be shut off until the knob breaks', () => {
  const { game, solution } = night('BBBBB', scenario);
  const start = solution.dooms.get('pilotDoom')!;
  const lit = start.findIndex((m) => m?.a === 'furnace') + 1;
  assert.ok(lit > 0);
  const off: Move = { verb: 'turnoff', a: 'furnace' };
  const world = act(game, start.slice(0, lit + 7));
  assert.equal(world.state.flags.knobBroke, false);
  play(world, off);
  assert.equal(world.state.flags.furnaceLit, false);
  assert.equal(world.tune, world.room.tune);
  for (let i = 0; i < 20; i++) play(world, { verb: 'whatis', a: 'furnace' });
  assert.equal(world.state.ended, null);
  // The next time it takes just as long as the first.
  for (const move of start.slice(lit - 1, lit + 7)) play(world, move);
  assert.deepEqual([world.state.flags.furnaceLit, world.state.flags.knobBroke], [true, false]);
  const late = act(game, start);
  play(late, off);
  assert.equal(late.state.flags.furnaceLit, true);
});

test('no doom is a false alarm', () => {
  const p = plan(scenario, 'K7Q2M');
  assert.equal(solve(assemble(scenario, { ...p, endings: [] }), { pastDoom: true }).falseAlarm, null);
});

test('everybody in the family has something to say about every outfit', () => {
  for (const by of ['aunt', 'uncle', 'wick', 'portrait', 'sly']) {
    const said = scenario.dialog.pieces.filter((p) => p.talk === 'notice' && p.by === by && p.wearing).map((p) => p.wearing);
    assert.deepEqual(said.sort(), wardrobe('dredge').map((o) => o.id).sort(), by);
  }
});

test('a stroll around the house changes nothing that matters', () => {
  for (const seed of ['K7Q2M', 'BBBBB', 'CCCCC', 'DDDDD']) {
    const world = act(recast(assemble(scenario, plan(scenario, seed)), seed), smallTalk);
    assert.equal(world.state.ended, null);
    assert.equal(world.state.flags.ruined ?? false, false);
  }
});
