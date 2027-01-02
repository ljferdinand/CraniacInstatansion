/** Fingers and controllers: what they point at, and that a whole night can be played with either. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fill, recast } from '../src/cast/cast.ts';
import { settle } from '../src/core/autoplay.ts';
import { inventory, needsSecond } from '../src/core/logic.ts';
import { boxes, near, obvious, offer, toward } from '../src/core/reach.ts';
import { World } from '../src/core/world.ts';
import { night, originals } from '../src/content/drivein/night.ts';
import { playthrough } from '../src/content/drivein/playthrough.ts';
import { shows } from '../src/content/shows.ts';
import { generate } from '../src/generator/generate.ts';
import { FINGER, arrange } from '../src/web/input/layout.ts';
import { STANDARD, USUAL, assign, controls, makerOf, mark, stick } from '../src/web/input/controls.ts';

const begin = (game = fill(night, originals)) => {
  const world = new World(game);
  settle(world);
  return world;
};

test('a fingertip finds what is under it, or close to it', () => {
  const world = begin();
  for (const b of boxes(world)) {
    assert.equal(world.thingAt(b.at.x, b.at.y), b.id);
    assert.ok(near(world, b.at.x, b.at.y, 0) === b.id, b.id);
  }
  const [b] = boxes(world);
  assert.equal(near(world, -500, -500, 20), null);
  assert.ok(near(world, b.x + b.w / 2, b.y - 1, 12));
});

test('from any thing the others can be reached by direction alone', () => {
  for (const show of shows) {
    const world = begin(recast(generate(show.scenario, 'K7Q2M').game, 'K7Q2M'));
    const all = boxes(world);
    const seen = new Set<string>();
    const go = [{ x: 160, y: 84 }];
    while (go.length) {
      const from = go.pop()!;
      for (const way of ['left', 'right', 'up', 'down'] as const) {
        const next = toward(world, from, way);
        if (next && !seen.has(next.id)) { seen.add(next.id); go.push(next.at); }
      }
    }
    assert.deepEqual(all.filter((b) => !seen.has(b.id)).map((b) => b.id), [], show.scenario.base.id);
  }
});

test('tapping twice never changes more than a lid', () => {
  for (const show of shows) {
    const world = begin(recast(generate(show.scenario, 'K7Q2M').game, 'K7Q2M'));
    for (const room of world.ix.game.rooms) for (const o of room.objects) {
      const verb = obvious(world, o.id);
      assert.ok(['open', 'close', 'whatis'].includes(verb));
    }
  }
  const world = begin();
  assert.equal(obvious(world, 'trunk'), 'open');
  world.order({ verb: 'open', a: 'trunk' });
  world.tick();
  settle(world);
  assert.equal(obvious(world, 'trunk'), 'close');
});

test('a night can be won by dragging what is carried onto what it is for', () => {
  const world = begin();
  let dragged = 0;
  for (const move of playthrough) {
    if (!move) world.chooseVerb('newkid');
    else {
      const carried = inventory(world.state, world.state.ego).includes(move.a);
      const by = carried && 'b' in move && move.b ? offer(world, move.a, move.b) : null;
      if (by) dragged++;
      world.order(by ?? (move as { verb: string; a: string; b?: string }));
    }
    world.tick();
    settle(world);
  }
  assert.ok(world.state.ended);
  assert.ok(dragged > 0);
  const fresh = begin();
  assert.equal(offer(fresh, 'trunk', 'windshield'), null);
  assert.ok(needsSecond(fresh.ix, 'use', 'reel'));
  fresh.state.held.push({ object: 'reel', by: fresh.state.ego });
  assert.equal(offer(fresh, 'reel', 'mummy')?.verb, 'give');
  // Unless another verb was picked first.
  assert.equal(offer(fresh, 'reel', 'mummy', 'use')?.verb, 'use');
});

test('controllers are called what is printed on them', () => {
  assert.equal(mark(makerOf('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'), 0), '✕');
  assert.equal(mark(makerOf('Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)'), 0), 'B');
  assert.equal(mark(makerOf('Xbox 360 Controller (XInput STANDARD GAMEPAD)'), 7), 'RT');
});

test('choices about controls survive whatever was kept', () => {
  assert.deepEqual(controls(null), USUAL);
  assert.deepEqual(controls({ speed: 'fast', buttons: { act: 1 } }), USUAL);
  const swapped = assign(STANDARD, 'act', 1);
  assert.deepEqual([swapped.act, swapped.cancel], [1, 0]);
  assert.deepEqual(controls({ buttons: swapped }).buttons, swapped);
});

test('a stick at rest is at rest', () => {
  assert.deepEqual(stick(0.1, -0.08, 15), { x: 0, y: 0 });
  assert.ok(stick(0.5, 0, 15).x < 0.5);
  assert.equal(Math.round(stick(1, 0, 15).x * 100), 100);
});

test('on every screen the buttons fit, and are large enough for fingers', () => {
  // Phones both ways up, less their notches, tablets, and a touchscreen Mac.
  const screens = [[320, 568], [375, 667], [390, 763], [430, 840], [568, 320], [667, 375], [750, 369], [838, 400], [744, 1100], [1024, 740], [1180, 800], [1366, 1000], [1280, 700], [1728, 1050]];
  for (const rows of [152, 160]) for (const [w, h] of screens) {
    const p = arrange(w, h, rows);
    const name = `${w} by ${h}, ${rows} rows`;
    assert.ok(p.verbs.w >= FINGER && p.verbs.h >= FINGER && p.strip.h >= FINGER, name);
    assert.equal(p.verbs.across * p.verbs.down, 15);
    const [tall, high, wide] = [(p.room * rows) / 320, p.verbs.down * (p.verbs.h + 6) - 6, p.verbs.across * (p.verbs.w + 6) - 6];
    if (p.kind === 'side') assert.ok(p.room + 6 + wide <= w && Math.max(high, tall + 6 + p.strip.h) <= h + 1, name);
    else if (p.kind === 'beside') assert.ok(p.room <= w && wide + 6 + p.strip.w <= w + 1 && tall + 6 + high <= h + 1, name);
    else assert.ok(p.room <= w && wide <= w && tall + high + p.strip.h + 12 <= h + 1, name);
    assert.ok(p.room >= Math.min(w, 320) * 0.9, name);
  }
});
