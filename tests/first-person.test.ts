/** The first-person Drive-In: how it's found, and that nothing in the scenario is missing from it. Its pictures need a browser. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Command } from '../src/core/logic.ts';
import { night } from '../src/content/drivein/night.ts';
import { CAMERAS, staged } from '../src/web/fp/places.ts';
import { summoned } from '../src/web/fp/trigger.ts';

const look: Command = { verb: 'whatis', a: 'windshield' };

test('five looks at the windshield in a row find it, with a hint on the third and fourth', () => {
  const did: Command[] = [];
  const hints: number[] = [];
  const answers = Array.from({ length: 5 }, () => (did.push(look), summoned({ did }, (n) => hints.push(n))));
  assert.deepEqual(answers, [false, false, false, false, true]);
  assert.deepEqual(hints, [3, 4]);
});

test('anything in between starts the count again', () => {
  const did = [look, look, look, look, { verb: 'read', a: 'windshield' }, look];
  assert.equal(summoned({ did }, () => {}), false);
});

test('every room of the Drive-In has a set, and every place a kid can walk to has a camera', () => {
  assert.deepEqual(night.rooms.filter((r) => !staged(r.id)).map((r) => r.id), []);
  assert.deepEqual(CAMERAS.map((c) => c[0]).filter((id) => !night.rooms.some((r) => r.id === id)), []);
});
