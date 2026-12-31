/** What a view that isn't a 320 by 200 screen can ask of a World. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fill } from '../src/cast/cast.ts';
import { play, settle } from '../src/core/autoplay.ts';
import { World } from '../src/core/world.ts';
import { night, originals } from '../src/content/drivein/night.ts';
import { playthrough } from '../src/content/drivein/playthrough.ts';

const game = fill(night, originals);
const begin = () => {
  const world = new World(game);
  settle(world);
  return world;
};

test('a night plays the same by orders as by clicks', () => {
  const [clicked, ordered] = [begin(), begin()];
  for (const move of playthrough) {
    play(clicked, move);
    if (move) ordered.order(move as { verb: string; a: string; b?: string });
    else ordered.chooseVerb('newkid');
    ordered.tick();
    settle(ordered);
    assert.deepEqual(ordered.state, clicked.state, JSON.stringify(move));
  }
  assert.ok(ordered.state.ended);
  assert.deepEqual(ordered.did.map((c) => c.verb), playthrough.flatMap((m) => (m ? [m.verb] : [])));
});

test('aiming lasts until the mouse moves, and only at what is there', () => {
  const world = begin();
  world.moveMouse(0, 20);
  world.chooseVerb('open');
  world.aim('trunk');
  for (let i = 0; i < 5; i++) world.tick();
  assert.match(world.sentence(), /^Open trunk/);
  world.aim('projector');
  assert.equal(world.first, null);
  world.aim('trunk');
  world.moveMouse(0, 190);
  assert.equal(world.first, null);
});
