/** Finding lines to record, and sending recordings back. */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { missing, sayable } from '../tools/voices/lines.ts';
import { rows, send } from '../tools/voices/listen.ts';

process.chdir(mkdtempSync(`${tmpdir()}/voices-`));
const line = (who: string, ...texts: string[]) => ({ who, named: false, pages: texts.map((text) => ({ name: text && text.replace(/\W+/g, '-').toLowerCase(), text })) });
mkdirSync('build/sheets/game', { recursive: true });
writeFileSync('build/sheets/game/lines.json', JSON.stringify([line('crumb', 'No refunds', 'ever'), line('crumb', '*Cough*', 'Well'), line('pell', 'Raisins')]));
mkdirSync('recordings/game/crumb', { recursive: true });
for (const name of ['no-refunds', 'ever', 'well']) writeFileSync(`recordings/game/crumb/${name}.flac`, name);
writeFileSync('recordings/game/check.txt', 'crumb | No refunds ever | no re funds ever\n');

const todo = () => missing('game').map((l) => l.pages.map((p) => p.text).join(' '));

test('a line is missing if any words in it have no recording, and a cough is not words', () => {
  assert.equal(sayable('*HOOOONK*'), false);
  assert.equal(sayable('*Sigh* Fine.'), true);
  assert.deepEqual(todo(), ['Raisins']);
});

test('the listening page finds what was recorded, and what was hard to make out', () => {
  assert.equal(rows(['game']).length, 2);
  assert.deepEqual(rows(['game'], 'crumb REFUNDS').map((r) => r.heard), ['no re funds ever']);
  assert.equal(rows(['game'], 'raisins').length, 0);
});

test('a line that is sent back is missing, all of it, until it is recorded or taken back', () => {
  assert.ok(send(['game'], { game: 'game', who: 'crumb', name: 'ever', mood: 'big' }));
  assert.deepEqual(todo(), ['No refunds ever', 'Raisins']);
  assert.ok(rows(['game'])[0].waiting);
  assert.deepEqual(JSON.parse(readFileSync('recordings/game/moods.json', 'utf8')), { 'crumb/no-refunds': 'big', 'crumb/ever': 'big' });
  assert.ok(send(['game'], { game: 'game', who: 'crumb', name: 'ever', undo: true }));
  assert.deepEqual(todo(), ['Raisins']);
  assert.equal(readFileSync('recordings/game/crumb/ever.flac', 'utf8'), 'ever');
});

test('only lines on the sheet can be sent back', () => {
  for (const ask of [{}, { game: '../game', who: 'crumb', name: 'ever' }, { game: 'game', who: '..', name: 'ever' }, { game: 'game', who: 'crumb', name: '../../x' }, { game: 'game', who: 'crumb', name: '' }]) assert.equal(send(['game'], ask), false);
  assert.ok(existsSync('recordings/game/crumb/ever.flac'));
});
