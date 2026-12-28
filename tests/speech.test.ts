import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recast } from '../src/cast/cast.ts';
import { names } from '../src/cast/names.ts';
import { lexicon } from '../src/content/lexicon.ts';
import { shows } from '../src/content/shows.ts';
import { lookUp, wordsIn } from '../src/core/phonetics.ts';
import { NOBODY, renderSpeech, speakerOf } from '../src/core/speech.ts';
import { World } from '../src/core/world.ts';
import { heard, spoken } from '../src/format/spoken.ts';
import { TICKS_PER_FRAME } from '../src/format/screen.ts';
import type { Game } from '../src/format/types.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { exportScumm } from '../src/scumm/export.ts';

const deal = (show: (typeof shows)[number], seed: string): Game => recast(assemble(show.scenario, plan(show.scenario, seed, 0)), seed);

test('every word anybody says can be pronounced', () => {
  const words = new Set(names.map((n) => n.toLowerCase()));
  for (const show of shows) {
    for (let i = 0; i < 12; i++) for (const { text } of spoken(deal(show, `SAY${i}`))) for (const { word } of wordsIn(text)) words.add(word);
  }
  // Spell a new word out in src/content/lexicon.ts, or run npm run build:words if the dictionary may know it.
  assert.deepEqual([...words].filter((w) => !lookUp(w, lexicon)), []);
});

test('text is read the way a person would', () => {
  const said = (text: string) => wordsIn(text).map((w) => w.word).join(' ');
  assert.equal(said('Room 14, since 1957. *DING* B6!'), 'room fourteen since nineteen fifty seven b six');
  assert.equal(said('30A for $205?'), 'thirty a for two hundred five');
  assert.deepEqual(wordsIn("I HEARD that! It's").map((w) => [w.loud, w.stop]), [[false, undefined], [true, undefined], [false, '!'], [false, undefined]]);
  assert.deepEqual(lookUp("dee's", lexicon), ['D', 'IY1', 'Z']);
  assert.deepEqual(lookUp("moss's", { moss: 'M AO1 S' }), ['M', 'AO1', 'S', 'IH0', 'Z']);
  assert.equal(lookUp('constructor', {}), null);
});

test('the narrator only gives a voice to what something else says', () => {
  assert.deepEqual(heard('narrator', 'It is dark.'), ['']);
  assert.deepEqual(heard('narrator', '"Closer," says the well. "Closer."', true), ['Closer, Closer.']);
  const long = 'A voice from below: "I have been asking for years and years and nobody ever stops to say a single word to me." Then nothing.';
  const pages = heard('narrator', long, true);
  assert.ok(pages.length > 1);
  assert.equal(pages.join(' ').replace(/\s+/g, ' ').trim(), 'I have been asking for years and years and nobody ever stops to say a single word to me.');
});

test('speech is the same every time, never clips, and can say anything', () => {
  const who = speakerOf({ wave: 'pulse', pitch: 60, spread: 3 });
  const line = renderSpeech('Then we fix the movie.', who, lexicon);
  assert.deepEqual(line, renderSpeech('Then we fix the movie.', who, lexicon));
  assert.ok(line.length > 22050 && line.length < 3 * 22050);
  assert.ok(Math.max(...line) < 250 && Math.min(...line) > 6);
  assert.equal(renderSpeech('*clink*', who, lexicon).length, 0);
  assert.equal(renderSpeech('...', who, lexicon).length, 0);
  // Words nobody looked up, as in somebody's own scenario.
  assert.ok(renderSpeech('Xyzzy! Grrzzt? 99999 qqq', NOBODY, {}).length > 0);
});

test('words stay on screen until they have been spoken', () => {
  const game = deal(shows[0], 'BBBBB');
  const frames = (speak: World['speak']) => {
    const world = new World(game);
    world.speak = speak;
    while (!world.speech || world.speech.who === 'narrator') world.tick();
    const page = world.speech;
    let n = 0;
    for (; world.speech === page; n++) world.tick();
    return n;
  };
  const silent = frames(null);
  assert.equal(frames(() => 1), silent);
  assert.ok(frames(() => 600) >= 600 / TICKS_PER_FRAME);
});

test('the export records a line once for each voice that says it, and only when asked', () => {
  const game = deal(shows[1], 'SAY1');
  const line = 'Is this thing on?';
  const small: Game = { ...game, pieces: [], talks: [], facts: [], clocks: [], start: { ...game.start, do: [] }, rules: [
    { verb: 'use', a: 'horn', do: [{ say: 'ego', line }, { say: 'crumb', line }, { say: 'crumb', line }] },
    { verb: 'open', a: 'horn', do: [{ say: 'narrator', line: 'Nothing.' }, { say: 'narrator', line: '"Nothing," it says.', aloud: true }] },
  ] };
  const { files } = exportScumm(small, { lexicon });
  const source = files.get('game.scc') as string;
  const recordings = [...files.keys()].filter((f) => f.endsWith('.voc'));
  assert.equal(recordings.length, 3 + 1 + 1);
  for (const f of recordings) assert.ok(source.includes(`= { "${f}" };`) && source.includes(`%V{${f.replace('.voc', '')}}`));
  assert.ok(source.includes('actorSay(255, "Nothing.")'));
  assert.ok(![...exportScumm(small).files.keys()].some((f) => f.endsWith('.voc')));
});
