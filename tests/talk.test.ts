import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recast, roll } from '../src/cast/cast.ts';
import { outfits } from '../src/cast/outfits.ts';
import { scenario } from '../src/content/drivein/catalog/index.ts';
import { drivein } from '../src/content/drivein/night.ts';
import { playthrough, smallTalk } from '../src/content/drivein/playthrough.ts';
import { play } from '../src/core/autoplay.ts';
import type { Move } from '../src/core/solver.ts';
import { solve } from '../src/core/solver.ts';
import { World } from '../src/core/world.ts';
import type { Game, Piece } from '../src/format/types.ts';
import { paginate } from '../src/format/text.ts';
import { validate } from '../src/format/validate.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { act } from './night.ts';

const deal = (seed: string) => recast(assemble(scenario, plan(scenario, seed)), seed);
const spoken = (world: World) => world.transcript.map((t) => t.text.replaceAll('\n', ' '));
/** What comes of one more command. */
const says = (world: World, move: Move): string[] => {
  const before = world.transcript.length;
  play(world, move);
  return spoken(world).slice(before);
};
const linesOf = (game: Game, match: Partial<Piece>) =>
  game.pieces!.filter((p) => Object.entries(match).every(([k, v]) => p[k as keyof Piece] === v)).flatMap((p) => paginate(p.line).map((l) => l.replaceAll('\n', ' ')));

test('three kids say three different things about the same mummy', () => {
  const world = act(deal('K7Q2M'), []);
  const said = [0, 1, 2].map(() => {
    const lines = says(world, { verb: 'whatis', a: 'mummy' });
    play(world, null);
    return lines.join(' ');
  });
  assert.equal(new Set(said).size, 3);
});

test('a kid only passes on what they have seen, and only once', () => {
  const world = act(drivein, []);
  const news = linesOf(drivein, { talk: 'chat', tells: 'clerkWants' });
  const ask: Move = { verb: 'whatis', a: 'dee' };
  assert.ok(!says(world, ask).some((l) => news.includes(l)));
  for (const move of [null, null, { verb: 'walk', a: 'snackDoor' }, { verb: 'walk', a: 'lotDoor' }, null]) play(world, move);
  assert.equal(world.state.ego, 'roxy');
  assert.ok(world.mind.knows.dee.includes('clerkWants'));
  assert.ok(!world.mind.knows.roxy.includes('clerkWants'));
  assert.ok(says(world, ask).some((l) => news.includes(l)));
  assert.ok(world.mind.knows.roxy.includes('clerkWants'));
  assert.ok(!says(world, ask).some((l) => news.includes(l)));
});

test('friends fall out over heckling and make up over gifts', () => {
  const world = act(drivein, []);
  const bond = () => world.mind.bonds['dee+roxy'];
  const cool = drivein.pieces!.filter((p) => p.talk === 'comeback' && p.by === 'dee' && p.when?.some((c) => 'bond' in c && c.bond === 'cool')).map((p) => p.line);
  assert.ok(!says(world, { verb: 'heckle', a: 'dee' }).some((l) => cool.includes(l)));
  assert.ok(says(world, { verb: 'heckle', a: 'dee' }).some((l) => cool.includes(l)));
  assert.equal(bond(), -2);
  for (const move of [{ verb: 'open', a: 'trunk' }, { verb: 'pickup', a: 'pickles' }, { verb: 'give', a: 'pickles', b: 'dee' }]) play(world, move);
  assert.equal(bond(), -1);
});

test('whoever gets a kid away from Mr. Crumb is remembered for it', () => {
  const world = act(drivein, [{ verb: 'open', a: 'frontDoor' }, { verb: 'use', a: 'horn' }, null, { verb: 'walk', a: 'gateRoad' }, { verb: 'pickup', a: 'reel' }]);
  assert.equal(world.mind.bonds['gus+roxy'], 2);
  assert.ok(world.mind.knows.dee.includes('caughtRoxy'));
});

test('said lines rest until everything else that fits has been said', () => {
  const world = act(drivein, [null, null, { verb: 'walk', a: 'snackDoor' }]);
  const first = Array.from({ length: 4 }, () => says(world, { verb: 'pickup', a: 'menu' }).join(' '));
  assert.equal(new Set(first).size, 4);
  assert.equal(says(world, { verb: 'pickup', a: 'menu' }).join(' '), first[0]);
});

test('what people know and have said is saved with the game', () => {
  const half = smallTalk.length >> 1;
  const world = act(deal('K7Q2M'), smallTalk.slice(0, half));
  const back = new World(world.ix.game, JSON.parse(JSON.stringify(world.save())));
  for (const move of smallTalk.slice(half)) assert.deepEqual(says(back, move), says(world, move));
  // A save from before there was any of this.
  const { mind: _, ...old } = world.save();
  play(new World(world.ix.game, old), { verb: 'whatis', a: 'clerk' });
});

test('grown-ups remark on every outfit', () => {
  for (const by of ['clerk', 'pell', 'crumb', 'mummy']) {
    const worn = scenario.dialog.pieces.filter((p) => p.by === by && p.wearing).map((p) => p.wearing);
    assert.deepEqual(worn.sort(), outfits.map((o) => o.id).sort(), by);
  }
  // And only on one that somebody has on.
  const seed = 'K7Q2M';
  const kids = roll(seed, 3).map((p) => p.outfit.id);
  const remarks = new Map(scenario.dialog.pieces.filter((p) => p.wearing).map((p) => [p.line, p.wearing!]));
  for (const p of deal(seed).pieces!) if (remarks.has(p.line)) assert.ok(kids.includes(remarks.get(p.line)!), p.line);
});

test('talk cannot change whether a night can be won', () => {
  const bare = structuredClone(drivein);
  const mute = (steps: typeof bare.start.do): typeof bare.start.do =>
    steps.filter((s) => !('talk' in s || 'bond' in s)).map((s) => ('if' in s ? { ...s, then: mute(s.then), ...(s.else ? { else: mute(s.else) } : {}) } : s));
  for (const r of bare.rules) r.do = mute(r.do);
  assert.equal(solve(bare).situations, solve(drivein).situations);
  // The opposite would need a rule that asks about talk, and there's no way to write one.
});

test('the validator catches a talk that could leave somebody speechless, and blanks nobody filled in', () => {
  const quiet = { ...drivein, pieces: drivein.pieces!.filter((p) => !(p.talk === 'noUse' && p.by === 'gus')) };
  assert.match(validate(quiet).join(), /gus could run out of things to say for noUse/);
  const blank = { ...drivein, clocks: [{ id: 'late', when: [], beats: [[{ say: 'narrator', line: '{dee} takes your hand.' }]] }] };
  assert.match(validate(blank).join(), /never filled in/);
});

test('every piece of dialog can come up on some night', () => {
  const left = new Set(scenario.dialog.pieces.map((p) => `${p.talk}/${p.part}/${p.by}/${p.line}`));
  for (let i = 0; i < 60 && left.size; i++) for (const p of assemble(scenario, plan(scenario, `S${i}`)).pieces!) left.delete(`${p.talk}/${p.part}/${p.by}/${p.line}`);
  // Lines with a word about the night in them are different every time.
  assert.deepEqual([...left].filter((l) => !/\{(?!roxy|gus|dee|you)/.test(l)), []);
});

test('the handmade night still plays through, talk and all', () => {
  assert.equal(act(drivein, playthrough).state.ending, 'theEnd');
});
