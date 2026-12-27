import assert from 'node:assert/strict';
import { test } from 'node:test';
import { costume, fill, member, newSeed, readSeed, recast, roll } from '../src/cast/cast.ts';
import { skins } from '../src/cast/colors.ts';
import { hair } from '../src/cast/hair.ts';
import { heads } from '../src/cast/heads.ts';
import { names } from '../src/cast/names.ts';
import { outfits } from '../src/cast/outfits.ts';
import { validate } from '../src/format/validate.ts';
import { World } from '../src/core/world.ts';
import { play, settle } from '../src/core/autoplay.ts';
import { drivein, night, originals } from '../src/content/drivein/night.ts';
import { playthrough } from '../src/content/drivein/playthrough.ts';

const seeds = Array.from({ length: 200 }, () => newSeed());

test('there are 16 of everything, all different', () => {
  for (const list of [heads, hair, outfits].map((l) => l.map((p) => p.id)).concat([[...names]])) {
    assert.equal(list.length, 16);
    assert.equal(new Set(list).size, 16);
  }
});

test('a seed always gives the same cast, and kids never share a part', () => {
  for (const seed of seeds) {
    const cast = roll(seed, 3);
    assert.deepEqual(roll(seed, 3), cast);
    for (const key of ['name', 'head', 'skin', 'hair', 'outfit'] as const) assert.equal(new Set(cast.map((p) => p[key])).size, 3);
  }
});

test('every part turns up', () => {
  const casts = Array.from({ length: 400 }, (_, i) => roll(`S${i}`, 3)).flat();
  for (const key of ['name', 'head', 'hair', 'outfit'] as const) assert.equal(new Set(casts.map((p) => p[key])).size, 16);
  assert.equal(new Set(casts.map((p) => p.skin)).size, skins.length);
});

test('every head goes with every haircut and every outfit, in few enough colors', () => {
  const colors = (parts: Parameters<typeof costume>[0]) =>
    new Set(Object.values(costume(parts)).flatMap((s) => [s.stand, s.talk, ...s.walk]).flat().join('').replaceAll('.', '')).size;
  for (const [i, head] of heads.entries()) {
    const skin = skins[i % skins.length];
    for (const cut of hair) assert.ok(colors({ head, skin, hair: cut, outfit: outfits[0] }) <= 31);
    for (const outfit of outfits) assert.ok(colors({ head, skin, hair: hair[0], outfit }) <= 31);
  }
});

test('haircuts leave the eyes and mouth showing from the front', () => {
  for (const head of heads) {
    const face = (cut: (typeof hair)[number]) => costume({ head, skin: 'tan', hair: cut, outfit: outfits[0] }).S.stand;
    const bare = face(hair.find((c) => c.id === 'buzz')!);
    for (const cut of hair) for (const y of [8, 9, 12, 13]) assert.equal(face(cut)[y].slice(7, 17), bare[y].slice(7, 17), `${cut.id} on ${head.id}, row ${y}`);
  }
});

test('every outfit walks its own way, inside its pictures and with a foot on the ground', () => {
  assert.equal(new Set(outfits.map((o) => o.gait)).size, outfits.length);
  const cycles = outfits.map((outfit) => {
    const look = costume({ head: heads[0], skin: 'tan', hair: hair[0], outfit });
    for (const [side, set] of Object.entries(look)) {
      assert.ok(set.walk.length >= 8);
      set.walk.forEach((img, i) => {
        const where = `${outfit.id} ${side} ${i}`;
        assert.equal(img.length, 52, where);
        assert.match(img[51], /[^.]/, `${where} floats`);
        assert.ok(img.every((row) => row.length === 24 || (row.at(0) === '.' && row.at(-1) === '.')), `${where} touches the edge`);
      });
    }
    return JSON.stringify(look.E!.walk);
  });
  assert.equal(new Set(cycles).size, outfits.length);
});

test('the characters who were here first walk like everybody else', () => {
  for (const id of ['roxy', 'gus', 'dee', 'mummy']) {
    const look = drivein.actors.find((a) => a.id === id)!.costume;
    for (const set of [look.S, look.N!, look.E!]) {
      assert.ok(new Set(set.walk.map((w) => w.join())).size >= 7, id);
      for (const img of set.walk) assert.match(img[51], /[^.]/, `${id} floats`);
    }
  }
});

test('any cast makes a valid game that plays through to the end', () => {
  for (const seed of seeds.slice(0, 20)) assert.deepEqual(validate(recast(night, seed)), []);
  const world = new World(recast(night, 'K7Q2M'));
  settle(world);
  for (const move of playthrough) play(world, move);
  assert.ok(world.state.ended);
});

test('every name and look fits in every line', () => {
  for (let i = 0; i < 16; i++) {
    const cast = Object.fromEntries(['roxy', 'gus', 'dee'].map((id, k) => {
      const at = (i + k) % 16;
      return [id, member({ name: names[at], head: heads[at], skin: skins[at % skins.length], hair: hair[at], outfit: outfits[at] })];
    }));
    assert.deepEqual(validate(fill(night, cast)), []);
  }
});

test('no line is left unfilled, and a line about nobody is an error', () => {
  assert.doesNotMatch(JSON.stringify([drivein.rules, drivein.start]), /\{\w+(\.\w+)?\}/);
  const { gus: _, ...missing } = originals;
  assert.throws(() => fill(night, missing), /No name for gus/);
});

test('seeds survive being typed in', () => {
  for (const seed of seeds) assert.equal(readSeed(` ${seed.toLowerCase()} `), seed);
  for (const junk of [null, '', 'ABCDE', 'K7Q2', '<b>', 'K7Q2MM']) assert.equal(readSeed(junk), null);
});
