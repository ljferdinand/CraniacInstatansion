/** Recorded lines for the remastered games. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type TakesIndex, takeName } from '../src/format/takes.ts';
import { Takes, follow } from '../src/web/remaster/sound/takes.ts';

const settled = () => new Promise((done) => setTimeout(done, 5));
const index: TakesIndex = { parts: ['1.mp3'], lines: { crumb: { [takeName('NO REFUNDS.')]: [0, 2, 3, 900] } } };
const server = (files: Record<string, BodyInit>) => async (file: string) => (file in files ? new Response(files[file]) : new Response('', { status: 404 }));

test('a recording is called after its words, however they are laid out', () => {
  assert.equal(takeName("It's not going\nto rain. I didn't"), takeName("It's not going to rain. I didn't "));
  assert.match(takeName("It's not going to rain."), /^its-not-going-to-rain-[\da-f]{8}$/);
  assert.notEqual(takeName('It rains.'), takeName('It rains!'));
});

test('a line is cut out of the file it is in, for whoever says it', async () => {
  const takes = new Takes('drivein', server({ 'voices/drivein/index.json': JSON.stringify(index), 'voices/drivein/1.mp3': new Uint8Array([0, 1, 2, 3, 4, 5]) }));
  await settled();
  const take = takes.find('crumb', 'NO REFUNDS.');
  assert.equal(take?.ms, 900);
  assert.deepEqual([...new Uint8Array((await take!.sound)!)], [2, 3, 4]);
  assert.equal(takes.find('pell', 'NO REFUNDS.'), null);
  assert.equal(takes.find('crumb', 'Some refunds.'), null);
  assert.equal(takes.find('constructor', 'NO REFUNDS.'), null);
});

test('only the files with lines of this night in them are fetched ahead', async () => {
  const two: TakesIndex = { parts: ['1.mp3', '2.mp3', '3.mp3'], lines: { crumb: { [takeName('One.')]: [0, 0, 1, 9], [takeName('Two.')]: [1, 0, 1, 9], [takeName('Three.')]: [2, 0, 1, 9] } } };
  const asked: string[] = [];
  const takes = new Takes('drivein', async (file) => (asked.push(file), new Response(file.endsWith('json') ? JSON.stringify(two) : new Uint8Array([7]))));
  await takes.expect([{ who: 'crumb', text: 'Three.' }, { who: 'crumb', text: 'One.' }, { who: 'crumb', text: 'Rewritten.' }]);
  assert.deepEqual(asked, ['voices/drivein/index.json', 'voices/drivein/3.mp3', 'voices/drivein/1.mp3']);
  assert.deepEqual([...new Uint8Array((await takes.find('crumb', 'Two.')!.sound)!)], [7]);
});

test('without recordings, or without a connection, nothing breaks', async () => {
  const none = new Takes('drivein', server({}));
  const offline = new Takes('drivein', () => Promise.reject(new TypeError('offline')));
  const half = new Takes('drivein', server({ 'voices/drivein/index.json': JSON.stringify(index) }));
  await settled();
  for (const takes of [none, offline]) assert.equal(takes.find('crumb', 'NO REFUNDS.'), null);
  assert.equal(await half.find('crumb', 'NO REFUNDS.')!.sound, null);
});

test('lips open for a voice, stay nearly shut for an S, and close for silence', () => {
  const rate = 24000;
  const tone = (hz: number) => Array.from({ length: rate / 4 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * hz * i) / rate));
  const lips = follow(Float32Array.from([...tone(300), ...tone(6000), ...new Array(rate / 4).fill(0)]), rate);
  assert.ok(lips[8].open > 0.8);
  assert.ok(lips[21].open < 0.35 && lips[21].open > 0);
  assert.equal(lips.at(-1)!.open, 0);
});
