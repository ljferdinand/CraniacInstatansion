/** What's particular to the Abbey of Seven Panes. */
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

const { scenario, smallTalk } = showOf('chiaroscuro')!;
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
    for (const done of ['aspectQuiet', 'lightTuned', 'lightBound']) assert.equal(world.state.flags[done], true, done);
  });
}

test('the cinder bowl can be quenched until the latch breaks, and starts from the beginning the next time', () => {
  const { game, solution } = night('BBBBB', scenario);
  const start = solution.dooms.get('ashDoom')!;
  const lit = start.findIndex((m) => m?.a === 'cinderBowl' && m.verb !== 'read') + 1;
  assert.ok(lit > 0);
  const quench: Move = { verb: 'turnoff', a: 'cinderBowl' };
  // Everything but the last few moves, when it is lit and can still be put out.
  const world = act(game, start.slice(0, -1));
  assert.deepEqual([world.state.flags.cinderLit, world.state.flags.latchBroke], [true, false]);
  play(world, quench);
  assert.equal(world.state.flags.cinderLit, false);
  assert.equal(world.tune, world.room.tune);
  for (let i = 0; i < 20; i++) play(world, { verb: 'whatis', a: 'cinderBowl' });
  assert.equal(world.state.ended, null);
  for (const move of start.slice(lit - 1, -1)) play(world, move);
  assert.deepEqual([world.state.flags.cinderLit, world.state.flags.latchBroke], [true, false]);
  const late = act(game, start);
  play(late, quench);
  assert.equal(late.state.flags.cinderLit, true);
});

test('no doom is a false alarm', () => {
  const p = plan(scenario, 'K7Q2M');
  assert.equal(solve(assemble(scenario, { ...p, endings: [] }), { pastDoom: true }).falseAlarm, null);
});

test('nobody in the abbey shares a name with a kid', () => {
  for (const { name, kid } of scenario.base.actors) if (!kid) assert.ok(!(names as readonly string[]).includes(name), name);
});

test('a stroll around the abbey changes nothing that matters', () => {
  for (const seed of ['K7Q2M', 'BBBBB', 'CCCCC', 'DDDDD']) {
    const world = act(recast(assemble(scenario, plan(scenario, seed)), seed), smallTalk);
    assert.equal(world.state.ended, null);
    assert.equal(world.state.flags.ruined ?? false, false);
  }
});

test("everybody at the abbey has something to say about every outfit worn there", () => {
  for (const by of ['keeper', 'gardener', 'weaver', 'archivist', 'ringer']) {
    const said = scenario.dialog.pieces.filter((p) => p.talk === 'notice' && p.by === by && p.wearing).map((p) => p.wearing);
    assert.deepEqual(said.sort(), wardrobe('chiaroscuro').map((o) => o.id).sort(), by);
  }
});
