/** What's particular to Station Zero: somebody extra, who isn't always the wrong sort. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recast } from '../src/cast/cast.ts';
import { names } from '../src/cast/names.ts';
import { wardrobe } from '../src/cast/wardrobe.ts';
import { play } from '../src/core/autoplay.ts';
import { type Move, solve } from '../src/core/solver.ts';
import { showOf } from '../src/content/shows.ts';
import type { Plan } from '../src/generator/catalog.ts';
import { assemble, generate, plan } from '../src/generator/generate.ts';
import { act, night } from './night.ts';

const { scenario, smallTalk } = showOf('station')!;
const CREW = scenario.twists!.filter((t) => t.kind === 'extra').map((t) => t.id);
const NICE = ['homesick', 'helper'];
/** The first night with all of these in it. A deal that doesn't hold up is dealt again, and that one can have somebody else in it. */
const having = (...twists: string[]) => {
  const all = (p: Plan) => twists.every((t) => p.twists!.includes(t));
  for (let i = 0; ; i++) if (all(plan(scenario, `B${i}`)) && all(generate(scenario, `B${i}`).plan)) return `B${i}`;
};
const SEEDS = Array.from({ length: 40 }, (_, i) => `C${i}`);

for (const [i, who] of CREW.entries()) {
  const nature = ['homesick', 'hungry', 'helper', 'collector'][i % 4];
  test(`with ${who} as the extra one, and ${nature}, a night can be won, and only planted choices can ruin it`, () => {
    const { game, flaw, solution } = night(having(who, nature), scenario);
    assert.equal(flaw, null);
    const world = act(game, solution.moves!);
    assert.equal(world.state.ending, 'theEnd');
    for (const done of ['powerOn', 'tunnelOpen', 'radioWorks', 'lockerOpen', 'hatchOpen']) if (done in world.state.flags) assert.equal(world.state.flags[done], true, done);
    // The last move says who, and what to do about it.
    assert.deepEqual(solution.moves!.at(-1), { verb: NICE.includes(nature) ? 'pull' : 'push', a: who });
    const lined = solution.moves!.slice(0, -1);
    const wrong: Move[] = CREW.flatMap((a) => [{ verb: 'push', a }, { verb: 'pull', a }]).filter((m) => m.a !== who || m.verb !== solution.moves!.at(-1)!.verb);
    for (const move of wrong) {
      const other = act(game, [...lined, move]);
      const right = move.a === who;
      assert.equal(other.state.ending, NICE.includes(nature) ? (right ? 'niceOne' : move.verb === 'push' ? 'twelve' : 'eleven') : move.verb === 'push' ? 'twelve' : 'seconds', `${move.verb} ${move.a}`);
    }
  });
}

test('the three clues always point to one person, and never two of them to anybody else', () => {
  for (const seed of SEEDS) {
    const twists = plan(scenario, seed).twists!.map((id) => scenario.twists!.find((t) => t.id === id)!);
    const [extra, habits] = ['extra', 'habits'].map((kind) => twists.find((t) => t.kind === kind)!);
    const of = (who: string) => ['Drink', 'Mitt', 'Bed'].map((k) => habits.words[who + k]);
    const same = (who: string) => of(who).filter((h, i) => h === of(extra.id)[i]).length;
    for (const who of CREW) assert.ok(who === extra.id ? same(who) === 3 : same(who) < 3, `${seed}, ${who}`);
    // One clue is never enough.
    for (const i of [0, 1, 2]) assert.ok(CREW.filter((who) => of(who)[i] === of(extra.id)[i]).length > 1, seed);
  }
});

test('reading the crew says what each of them drinks, wears and sleeps with', () => {
  const seed = having('bly');
  const p = plan(scenario, seed);
  const habits = scenario.twists!.find((t) => t.kind === 'habits' && p.twists!.includes(t.id))!;
  const game = assemble(scenario, { ...p, endings: [] });
  for (const who of CREW) {
    const said = game.rules.filter((r) => r.verb === 'read' && r.a === who).map((r) => JSON.stringify(r.do)).join();
    for (const k of ['Drink', 'Mitt', 'Bed']) assert.ok(said.includes(habits.words[who + k]), `${who}, ${k}`);
  }
});

test('the drill can be turned off until the needle passes the red line', () => {
  const { game, solution } = night('BBBBB', scenario);
  const start = solution.dooms.get('redLineDoom')!;
  const on = start.findIndex((m) => m?.a === 'drill') + 1;
  assert.ok(on > 0);
  const off: Move = { verb: 'turnoff', a: 'drill' };
  const world = act(game, start.slice(0, on));
  assert.equal(world.state.flags.drillOn, true);
  play(world, off);
  assert.equal(world.state.flags.drillOn, false);
  assert.equal(world.tune, world.room.tune);
  for (let i = 0; i < 20; i++) play(world, { verb: 'whatis', a: 'drill' });
  assert.equal(world.state.ended, null);
  // Once the handle has come off, nothing turns it off.
  const late = act(game, start);
  play(late, off);
  assert.equal(late.state.flags.redLine, true);
  assert.equal(late.state.flags.drillOn, true);
});

test('the gong waits until everything on the chart is done', () => {
  const p = plan(scenario, 'BBBBB');
  const world = act(recast(assemble(scenario, { ...p, endings: [] }), 'BBBBB'), [{ verb: 'push', a: 'gong' }, { verb: 'read', a: 'chart' }]);
  assert.equal(world.state.ended, null);
  assert.ok(!world.state.flags.gathered);
});

test('no doom is a false alarm', () => {
  const p = plan(scenario, 'K7Q2M');
  assert.equal(solve(assemble(scenario, { ...p, endings: [] }), { pastDoom: true }).falseAlarm, null);
});

test('everybody who works there has something to say about every outfit', () => {
  for (const by of ['cookie', 'bly', 'vesper', 'sparks', 'gasket']) {
    const said = scenario.dialog.pieces.filter((p) => p.talk === 'notice' && p.by === by && p.wearing).map((p) => p.wearing);
    assert.deepEqual(said.sort(), wardrobe('station').map((o) => o.id).sort(), by);
  }
});

test('nobody who works there shares a name with a kid', () => {
  for (const { name, kid } of scenario.base.actors) if (!kid) assert.ok(!(names as readonly string[]).includes(name), name);
});

test('a walk around the station changes nothing that matters', () => {
  for (const seed of ['K7Q2M', 'BBBBB', 'CCCCC', 'DDDDD']) {
    const world = act(recast(assemble(scenario, plan(scenario, seed)), seed), smallTalk);
    assert.equal(world.state.ended, null);
    assert.equal(world.state.flags.ruined ?? false, false);
  }
});
