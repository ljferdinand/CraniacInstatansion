import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Game, Rule } from '../src/format/types.ts';
import { paginate } from '../src/format/text.ts';
import { validate } from '../src/format/validate.ts';
import { solve } from '../src/core/solver.ts';
import { World } from '../src/core/world.ts';
import { play, settle } from '../src/core/autoplay.ts';
import { exportScumm } from '../src/scumm/export.ts';
import { drivein } from '../src/content/drivein/game.ts';
import { playthrough } from '../src/content/drivein/playthrough.ts';

/** The Drive-In with some rules changed. */
const altered = (change: (rules: Rule[]) => Rule[]): Game => ({ ...drivein, rules: change(structuredClone(drivein.rules)) });

test('the game is valid and is nothing but data', () => {
  assert.deepEqual(validate(drivein), []);
  assert.deepEqual(JSON.parse(JSON.stringify(drivein)), drivein);
});

test('the game can be won from every situation, and every command gets an answer', () => {
  const { moves, deadEnd, unanswered } = solve(drivein);
  assert.ok(moves);
  assert.equal(deadEnd, null);
  assert.deepEqual(unanswered, []);
});

test('the solver notices a game that cannot be won', () => {
  const { moves } = solve(altered((rules) => rules.filter((r) => !(r.verb === 'pickup' && r.a === 'napkins'))));
  assert.equal(moves, null);
});

test('the solver notices a way to get stuck', () => {
  // Let the mummy eat the pickles, which the clerk still wants.
  const { moves, deadEnd } = solve(altered((rules) => [{ verb: 'give', a: 'pickles', b: 'mummy', do: [{ lose: 'pickles' }] }, ...rules]));
  assert.ok(moves);
  assert.deepEqual(deadEnd?.at(-1), { verb: 'give', a: 'pickles', b: 'mummy' });
});

test('the solver’s own answer wins when played with the mouse', () => {
  const world = new World(drivein);
  settle(world);
  for (const move of solve(drivein).moves!) play(world, move);
  assert.ok(world.state.ended);
});

test('the scripted playthrough uses every verb and reaches the ending', () => {
  const world = new World(drivein);
  settle(world);
  for (const move of playthrough) play(world, move);
  assert.ok(world.state.ended);
  const used = new Set(playthrough.map((m) => m?.verb ?? 'newkid'));
  assert.deepEqual(drivein.verbs.map((v) => v.id).filter((id) => !used.has(id)), []);
});

test('clicking elsewhere calls off a command before it happens', () => {
  const world = new World(drivein);
  settle(world);
  world.chooseVerb('turnon');
  world.click(280, 60);
  world.tick();
  assert.ok(world.ego.leg);
  world.click(100, 140);
  settle(world);
  assert.equal(world.state.flags.speakerOn, false);
});

test('speech is split into pages of two 40-column lines', () => {
  const pages = paginate('word '.repeat(40).trim());
  assert.ok(pages.length > 1);
  for (const line of pages.flatMap((p) => p.split('\n'))) assert.ok(line.length <= 40);
  assert.ok(pages.every((p) => p.split('\n').length <= 2));
});

test('the validator enforces the C64 color rule', () => {
  const broken = structuredClone(drivein);
  const row = broken.rooms[0].image[0];
  broken.rooms[0].image[0] = `45${row.slice(2)}`;
  assert.match(validate(broken).join(), /too many colors in the tile at 0,0/);
});

test('the export has a script for every rule and a picture for every state', () => {
  const { files } = exportScumm(drivein);
  const source = files.get('game.scc') as string;
  for (const v of drivein.verbs) if (v.id !== 'newkid') assert.ok(source.includes(`script rules_${v.id}(int a, int b)`));
  for (const o of drivein.rooms.flatMap((r) => r.objects)) (o.images ?? []).forEach((_, i) => assert.ok(files.has(`${o.id}_${i + 1}.bmp`)));
});
