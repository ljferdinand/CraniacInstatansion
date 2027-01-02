/** What's particular to the last night of 2026. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { names } from '../src/cast/names.ts';
import { wardrobe } from '../src/cast/wardrobe.ts';
import { recast } from '../src/cast/cast.ts';
import { play, settle } from '../src/core/autoplay.ts';
import { type Move, solve } from '../src/core/solver.ts';
import { World } from '../src/core/world.ts';
import { AGAIN, NOTES, noteFound, noteLeft } from '../src/content/afraid/script.ts';
import { showOf } from '../src/content/shows.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { act, night } from './night.ts';

const show = showOf('afraid')!;
const { scenario, smallTalk } = show;
/** The first night with a certain somebody in it. */
const having = (twist: string) => {
  for (let i = 0; ; i++) if (plan(scenario, `B${i}`).twists!.includes(twist)) return `B${i}`;
};

for (const { id, kind } of scenario.twists!) {
  test(`with ${id} as the ${kind}, a night can be won, and only planted choices can ruin it`, () => {
    const { game, flaw, solution } = night(having(id), scenario);
    assert.equal(flaw, null);
    const world = act(game, solution.moves!);
    assert.equal(world.state.ending, 'theEnd');
    for (const done of ['relicOn', 'founderListens', 'cradleCalm']) assert.equal(world.state.flags[done], true, done);
  });
}

test('the big switch can be pushed back up until it goes smooth', () => {
  const { game, solution } = night('BBBBB', scenario);
  const start = solution.dooms.get('handsOff')!;
  const on = start.findIndex((m) => m?.a === 'bigSwitch') + 1;
  assert.ok(on > 0);
  const back: Move = { verb: 'push', a: 'bigSwitch' };
  const world = act(game, start.slice(0, -2));
  assert.deepEqual([world.state.flags.switchOn, world.state.flags.switchGone], [true, false]);
  play(world, back);
  assert.equal(world.state.flags.switchOn, false);
  assert.equal(world.tune, world.room.tune);
  for (let i = 0; i < 20; i++) play(world, { verb: 'whatis', a: 'bigSwitch' });
  assert.equal(world.state.ended, null);
  // The next time it takes just as long as the first.
  for (const move of start.slice(on - 1, -2)) play(world, move);
  assert.deepEqual([world.state.flags.switchOn, world.state.flags.switchGone], [true, false]);
  const late = act(game, start);
  play(late, back);
  assert.equal(late.state.flags.switchOn, true);
});

test('nobody can say HELLO until the notes are done, and then only somebody who is staying', () => {
  const p = plan(scenario, 'BBBBB');
  const { game, solution } = night('BBBBB', scenario);
  const early = act(recast(assemble(scenario, { ...p, endings: [] }), 'BBBBB'), [{ verb: 'push', a: 'relic' }, { verb: 'use', a: 'relic' }]);
  assert.equal(early.state.ended, null);
  const world = act(game, solution.moves!.slice(0, solution.moves!.findIndex((m) => m?.a === 'lastBook')));
  assert.equal(world.state.ego, 'pip');
  assert.equal(world.room.id, 'after');
  assert.equal(world.state.ended, null);
});

test('the guest book can be reached, however wide the guard is', () => {
  // In these two nights the guard used to stand right in front of it.
  for (const seed of ['GN8SF', '36MB9']) assert.equal(act(night(seed, scenario).game, night(seed, scenario).solution.moves!).state.ending, 'theEnd', seed);
});

test('no doom is a false alarm', () => {
  const p = plan(scenario, 'K7Q2M');
  assert.equal(solve(assemble(scenario, { ...p, endings: [] }), { pastDoom: true }).falseAlarm, null);
});

test('every verb can be left in the guest book, and the next night finds it there', () => {
  const { game, solution } = night('BBBBB', scenario);
  const at = solution.moves!.findIndex((m) => m?.a === 'lastBook');
  const before = act(game, solution.moves!.slice(0, at)).save();
  for (const verb of NOTES) {
    // The verb's own key in the game is what gets left, whether or not it asks for a second thing.
    const world = new World(game, JSON.parse(JSON.stringify(before)));
    play(world, { verb, a: 'lastBook' });
    assert.equal(world.state.ending, 'theEnd', verb);
    assert.deepEqual(show.keeps!.filter(([end]) => world.state.flags[end]), [[noteLeft(verb), noteFound(verb)], [noteLeft(verb), AGAIN]]);
    const next = new World(game);
    next.state.flags[noteFound(verb)] = true;
    settle(next);
    const n = next.transcript.length;
    play(next, { verb: 'read', a: 'guestBook' });
    const written = world.transcript.map((t) => t.text).filter((t) => t.startsWith('"'));
    const found = next.transcript.slice(n).map((t) => t.text);
    assert.ok(found.length && written.some((t) => found.includes(t)), verb);
  }
});

test('somebody who has been here before is nearly recognized', () => {
  const { game } = night('BBBBB', scenario);
  const opening = (again: boolean) => {
    const world = new World(game);
    world.state.flags[AGAIN] = again;
    settle(world);
    return world.transcript.map((t) => t.text).join(' ').replaceAll('\n', ' ');
  };
  assert.doesNotMatch(opening(false), /why I said "back/);
  assert.match(opening(true), /why I said "back/);
});

test('nobody playing, somebody coming back and a choice taken back change nothing but what was said', () => {
  const { game } = night('BBBBB', scenario);
  const world = new World(game);
  settle(world);
  const { state } = world.save();
  for (const id of ['lull', 'cameBack', 'tookBack'] as const) {
    const said = world.transcript.length;
    world.moment(id);
    settle(world);
    assert.ok(world.transcript.length > said, id);
    assert.ok(world.transcript.slice(said).every((t) => t.present), id);
    assert.deepEqual(world.save().state, state, id);
  }
  // A click is never kept waiting.
  world.moment('lull');
  world.tick();
  world.order({ verb: 'whatis', a: 'notes' });
  settle(world);
  assert.equal(world.did.length, 1);
});

test('the friend who stays is the friend who held the door', () => {
  for (const seed of ['K7Q2M', 'BBBBB', 'CCCCC']) {
    const game = recast(assemble(scenario, plan(scenario, seed)), seed);
    const kids = game.actors.filter((a) => a.kid).map((a) => a.name);
    const [pal, guard] = ['pal', 'guard'].map((id) => game.actors.find((a) => a.id === id)!);
    assert.equal(kids.length, 3);
    assert.ok(kids.includes('Pip'));
    assert.ok(!kids.includes(pal.name), 'the friend is somebody else');
    assert.ok((names as readonly string[]).includes(pal.name));
    assert.notEqual(pal.name, guard.name, 'nobody says who the guard is until the end');
  }
});

test('Ansel has something to say about every outfit', () => {
  const said = scenario.dialog.pieces.filter((p) => p.talk === 'notice' && p.by === 'ansel' && p.wearing).map((p) => p.wearing);
  assert.deepEqual(said.sort(), [...wardrobe('afraid').map((o) => o.id), 'pip'].sort());
});

test('nobody at Tender Machines shares a name with a kid', () => {
  for (const { name, kid, castAs } of scenario.base.actors) if (!kid && !castAs) assert.ok(!(names as readonly string[]).includes(name), name);
});

test('the way in is not on the list', () => {
  assert.equal(show.hidden, true);
});

test('a stroll around the lobby changes nothing that matters', () => {
  for (const seed of ['K7Q2M', 'BBBBB', 'CCCCC', 'DDDDD']) {
    const world = act(recast(assemble(scenario, plan(scenario, seed)), seed), smallTalk);
    assert.equal(world.state.ended, null);
    assert.equal(world.state.flags.ruined ?? false, false);
  }
});
