/** A remastered scenario has to have a picture, a face, a band and a throat for everything its nights can deal. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hair } from '../src/cast/hair.ts';
import { heads } from '../src/cast/heads.ts';
import { outfits } from '../src/cast/outfits.ts';
import { recast } from '../src/cast/cast.ts';
import { lexicon } from '../src/content/lexicon.ts';
import { shows } from '../src/content/shows.ts';
import { tunes as driveinTunes } from '../src/content/drivein/tunes.ts';
import { voices as driveinVoices } from '../src/content/drivein/voices.ts';
import { tunes as dredgeTunes } from '../src/content/dredge/tunes.ts';
import { voices as dredgeVoices } from '../src/content/dredge/voices.ts';
import { tunes as lowtideTunes } from '../src/content/lowtide/tunes.ts';
import { voices as lowtideVoices } from '../src/content/lowtide/voices.ts';
import { tunes as chiaroscuroTunes } from '../src/content/chiaroscuro/tunes.ts';
import { voices as chiaroscuroVoices } from '../src/content/chiaroscuro/voices.ts';
import { speakerOf } from '../src/core/speech.ts';
import type { Game } from '../src/format/types.ts';
import { generate } from '../src/generator/generate.ts';
import { FONTS } from '../src/web/remaster/pixel/paint.ts';
import { creatureOf } from '../src/web/remaster/pixel/creatures.ts';
import { artsOf, composed, remastered } from '../src/web/remaster/pixel/rooms/index.ts';
import { things } from '../src/web/remaster/pixel/things.ts';
import { lengthOf, frame } from '../src/web/remaster/roto/bones.ts';
import { roleOf } from '../src/web/remaster/roto/cast.ts';
import { Drape } from '../src/web/remaster/roto/drape.ts';
import { Figure, SHEET } from '../src/web/remaster/roto/figure.ts';
import { CALM, cuts } from '../src/web/remaster/roto/head.ts';
import { MOTION } from '../src/web/remaster/roto/motion.ts';
import { wears } from '../src/web/remaster/roto/wear.ts';
import { arrangements } from '../src/web/remaster/sound/band.ts';
import { effects, feet, places } from '../src/web/remaster/sound/foley.ts';
import * as instruments from '../src/web/remaster/sound/instruments.ts';
import { VOICE_RATE, say } from '../src/web/remaster/sound/voice.ts';

const nights: Game[] = shows.filter((s) => remastered.includes(s.scenario.base.id)).flatMap((show) => [
  show.scenario.base, ...(show.handmade ? [show.handmade.night] : []), ...['K7Q2M', 'BCDF2', 'BCDFG'].map((seed) => recast(generate(show.scenario, seed).game, seed)),
]);
const tunes = [...new Map([...driveinTunes, ...dredgeTunes, ...lowtideTunes, ...chiaroscuroTunes].map((t) => [t.id, t])).values()];

const loudest = (s: Float32Array) => s.reduce((a, x) => Math.max(a, Number.isFinite(x) ? Math.abs(x) : Infinity), 0);

test('every place, thing and person has been painted', () => {
  for (const game of nights) {
    for (const room of game.rooms) {
      const art = artsOf(game.id)[room.id];
      assert.ok(art, `the room ${room.id} of ${game.id}`);
      for (const o of room.objects) {
        if (o.images?.length) assert.ok(art.objects?.[o.id], `${o.id} in ${room.id}`);
        if (o.traits?.includes('item')) assert.ok(things[o.id], `${o.id}, carried`);
      }
    }
    // Some aren't people: a worm, a ham, a portrait. The man in the stall is only ever a pair of shoes.
    for (const actor of game.actors) assert.ok(roleOf(actor) || creatureOf(game.id, actor.id) || actor.id === 'stallMan', `${actor.id} of ${game.id}`);
  }
});

test('every outfit and haircut has been redrawn', () => {
  assert.deepEqual(outfits.filter((o) => !wears[o.id]).map((o) => o.id), []);
  assert.deepEqual(hair.filter((h) => !cuts[h.id]).map((h) => h.id), []);
  assert.equal(heads.length, 16);
});

test('every place has a picture without holes, and nothing that moves in it breaks', () => {
  for (const [game, id] of [['drivein', 'title'], ['drivein', 'snackBar'], ['drivein', 'tomb'], ['drivein', 'highway'], ['dredge', 'title'], ['dredge', 'kitchen'], ['dredge', 'cellar'], ['dredge', 'overlook'], ['lowtide', 'title'], ['lowtide', 'pier'], ['lowtide', 'deep'], ['lowtide', 'brink'], ['chiaroscuro', 'title'], ['chiaroscuro', 'cloister'], ['chiaroscuro', 'sanctum'], ['chiaroscuro', 'ecStage']]) {
    const { w, h, data } = composed(game, id);
    assert.deepEqual([w, h], [640, 272]);
    for (let i = 3; i < data.length; i += 4) assert.equal(data[i], 255, `${id} of ${game}`);
  }
});

test('people stand on the ground in every recording, whoever they are', () => {
  const figure = new Figure();
  const dots = new Uint32Array(SHEET.w * SHEET.h);
  const light = { tint: '#ffffff', rim: '#ffffff', from: 1 };
  const everybody = nights.flatMap((g) => g.actors).map((a) => roleOf(a)).filter((r) => r !== null);
  Object.keys(MOTION).forEach((name, n) => {
    const clip = name as keyof typeof MOTION;
    assert.ok(lengthOf(clip).count > 1 && lengthOf(clip).seconds > 0, name);
    const { box, mouth } = figure.draw(dots, everybody[n % everybody.length].look, frame(clip, 3), 0.3, CALM, light);
    assert.ok(box[3] > SHEET.y - 12 && box[3] < SHEET.h && box[1] > 0 && box[0] > 0 && box[2] < SHEET.w, `${name}: ${box}`);
    assert.ok(mouth[1] < SHEET.y - 40, name);
  });
});

test('a cape hangs straight down, trails behind whoever walks off in it, and settles again', () => {
  const figure = new Figure();
  const dots = new Uint32Array(SHEET.w * SHEET.h);
  const look = { ...roleOf(nights[2].actors.find((a) => a.kid)!)!.look, wear: 'cape' };
  const drape = new Drape();
  /** How far it reaches to the left of somebody on their way to the right, after some drawings at some speed. */
  const reach = (drawings: number, speed: number): number => {
    let box = [0, 0, 0, 0];
    for (let n = 0; n < drawings; n++) box = figure.draw(dots, look, frame('waitIdle', 0), 1.08, CALM, { tint: '#ffffff', rim: '#ffffff', from: 1 }, { hanging: { drape, moved: { dt: 1 / 24, x: speed / 24, z: 0 } } }).box;
    return SHEET.x - box[0];
  };
  const still = reach(1, 0);
  // Kids cover about 180 dots a second.
  const walking = reach(24, 180);
  assert.ok(walking > still + 10, `${walking} walking, ${still} standing`);
  assert.ok(Math.abs(reach(60, 0) - still) < 6);
});

test('there is a dot for every letter anybody says', () => {
  const text = [...new Set(nights.flatMap((g) => [...JSON.stringify([g.actors.map((a) => a.name), g.verbs, g.rules])]))].filter((c) => c > ' ');
  assert.deepEqual(text.filter((c) => !(c in FONTS.say) || !(c in FONTS.big)), []);
});

test('the band knows every tune, and nobody in it plays a part that is not there', () => {
  assert.deepEqual(tunes.map((t) => t.id).sort(), Object.keys(arrangements).sort());
  for (const tune of tunes) {
    const { players } = arrangements[tune.id];
    assert.deepEqual([...new Set(players.map((p) => p.part))].sort(), tune.parts.map((_, i) => i), tune.id);
    for (const p of players) assert.equal(!!p.kit, /kick|snare|hat|dum|tek/.test(tune.parts[p.part].notes), `${tune.id}, part ${p.part}`);
  }
});

test('every instrument, noise and place makes a sound that fits', () => {
  const rate = 22050;
  for (const [name, play] of Object.entries(instruments)) {
    if (typeof play === 'function' && name !== 'filter') {
      const peak = loudest((play as instruments.Instrument)({ hz: 220, seconds: 0.3, rate, seed: 1 }));
      assert.ok(peak > 0.05 && peak < 2, `${name}: ${peak}`);
    } else if (typeof play === 'object') for (const [drum, hit] of Object.entries(play as instruments.Kit)) assert.ok(loudest(hit(rate, 1)) > 0.02 && loudest(hit(rate, 1)) < 2, `${name} ${drum}`);
  }
  for (const [name, make] of Object.entries({ ...effects, ...feet })) assert.ok(loudest(make(rate, 1)) > 0.05 && loudest(make(rate, 1)) <= 1.5, name);
  for (const art of remastered.flatMap((id) => Object.values(artsOf(id)))) if (art.air) assert.ok(places[art.air] && feet[art.air], art.air);
});

test('everybody can speak, for as long as their lips move, and silence stays silent', () => {
  for (const [id, voice] of Object.entries({ ...driveinVoices, ...dredgeVoices, ...lowtideVoices, ...chiaroscuroVoices })) {
    const said = say('Tonight only. Bring a sweater.', speakerOf(voice), lexicon)!;
    const peak = loudest(said.samples);
    assert.ok(peak > 0.3 && peak <= 1, `${id}: ${peak}`);
    assert.ok(said.samples.length / VOICE_RATE > 0.8, id);
    assert.deepEqual(say('Tonight only. Bring a sweater.', speakerOf(voice), lexicon)!.samples, said.samples);
  }
  assert.equal(say('*sighs*', speakerOf(driveinVoices.gus), lexicon), null);
});
