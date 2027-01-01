/** The scripts: reading them, what they say about mistakes, and that nobody can break a puzzle by rewriting them. */
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { FILES, type File } from '../src/content/scripts.ts';
import { shows } from '../src/content/shows.ts';
import { text } from '../src/content/texts.ts';
import { recast } from '../src/cast/cast.ts';
import { validate } from '../src/format/validate.ts';
import { generate } from '../src/generator/generate.ts';
import { check } from '../src/script/check.ts';
import { parse } from '../src/script/parse.ts';
import { condition, told } from '../src/script/use.ts';
import { found } from '../tools/check-scripts.ts';

const files = Object.keys(FILES) as File[];
const drivein = shows.find((s) => s.scenario.base.id === 'drivein')!.scenario;
/** What the game says about a script of the Drive-In after replacing something in it. */
function after(file: File, from: string, to: string): string[] {
  const source = text(`drivein/${file}`);
  assert.ok(source.includes(from), `"${from}" is no longer in ${file}.txt`);
  return check(drivein, `src/content/drivein/script/${file}.txt`, source.replace(from, () => to), source).map((m) => told(file, m));
}
const lineOf = (file: File, what: string) => text(`drivein/${file}`).split(what)[0].split('\n').length;

test('nothing is wrong with the scripts', () => assert.deepEqual(found(), []));

test('a script is read like a screenplay', () => {
  const { scenes, words, reactions, mistakes } = parse([
    '# A note.', '== Somewhere ==', '',
    'SCENE: What is: tree', 'KID: It\u2019s a \u201ctree\u201d\u2026', '  and it knows.', '[a pause]', 'SNACK CLERK: No.', 'GUS (only): Yes: it is.', '',
    'WORDS: Tree', 'a: a tree', '',
    'REACTION: chat, point', '[friends; if not ruined]', 'ROXY, DEE: Nice tree.',
  ].join('\r\n'));
  assert.deepEqual(mistakes, []);
  const { section, parts } = scenes.get('What is: tree')!;
  assert.equal(section, 'Somewhere');
  assert.deepEqual(parts.map((p) => p.map(({ who, note, text: said }) => [who[0], note, said])), [
    [['KID', undefined, 'It\'s a "tree"... and it knows.']],
    [['SNACK CLERK', undefined, 'No.'], ['GUS', 'only', 'Yes: it is.']],
  ]);
  assert.equal(words.get('Tree')!.entries.get('a')!.text, 'a tree');
  assert.deepEqual(reactions[0].rules.map((r) => r.text), ['friends', 'if not ruined']);
  assert.deepEqual(reactions[0].cues[0].who, ['ROXY', 'DEE']);
});

test('mistakes come with a line and a way out', () => {
  const movies = 'GUS: So this is where movies are made.';
  const line = lineOf('people', movies);
  const cases: [File, string, string, RegExp][] = [
    ['people', `${movies}\n`, '', new RegExp(`^people, line ${line - 1}: Each kid needs a version of this line, and there is none for GUS`, 'm')],
    ['people', movies, 'So this is where movies are made.', new RegExp(`^people, line ${line}: Who says this\\?`, 'm')],
    ['people', movies, 'GIL: So this is where movies are made.', new RegExp(`^people, line ${line}: Nobody here is called GIL`, 'm')],
    ['people', movies, 'GUS: The caf\u00e9!', /letters don't include \u00e9/],
    ['people', movies, 'GUS: My {food.kind}!', /can't fill in \{food\.kind\} here/],
    ['people', movies, 'GUS: My {gus.hat}!', /doesn't know \{gus\.hat\}/],
    ['people', movies, 'GUS: Where is {them}?', /isn't settled yet who \{them\} is/],
    ['people', movies, `GUS: ${'A'.repeat(41)}`, /too long for the screen/],
    ['people', 'CLERK: {food.cry}', 'CLERK: {food.cri}', /There is no "cri"/],
    ['people', '[we see the front gate]\n', '', /needs at least 5 parts, and has 4\. Is a \[stage direction\] missing/],
    ['people', 'SCENE: Use / Turn on: horn\n', 'SCENE: Honking\n', /needs a SCENE called "Use \/ Turn on: horn"/],
    ['things', 'pickles: jar of pickles', 'pickles: enormous jar of pickles', /There's room for 18 letters/],
    ['things', 'heckle: Heckle', 'heckle: Tell jokes', /There's room for 8 letters/],
    ['trouble', 'ENDING:', 'NARRATOR:', /has to finish with an ENDING/],
    ['talk', '[knows sawRuin]', '[knows sawRain]', /asks about a fact that the game doesn't have/],
    ['talk', '[talking to roxy]', '[talking with roxy]', /isn't a rule that a reaction can have/],
    ['talk', 'REACTION: firstLook, point\n', 'REACTION: firstLook, point\n[friends]\n', /GUS could run out of things to say/],
    ['talk', 'CLERK (hotdog)', 'CLERK (hotdogs)', /Nobody has an outfit called "hotdogs"/],
  ];
  for (const [file, from, to, expected] of cases) assert.match(after(file, from, to).join('\n'), expected, to || `without ${from}`);
});

test('there is room for more, less and other words', () => {
  assert.deepEqual(after('people', 'GUS: So this is where movies are made.\n', 'GUS: Wow.\n'), []);
  assert.deepEqual(after('people', 'CRUMB: Honking? HONKING? On MY lot?', 'CRUMB: Honking?\nCRUMB: HONKING?\nNARRATOR: He means it, {gus}.'), []);
  assert.deepEqual(after('talk', 'GUS: Is this the free gift?\n', ''), []);
  assert.deepEqual(after('talk', 'GUS: Is this the free gift?\n', 'GUS: One.\nGUS: Two, {roxy}.\nGUS: Is this the free {wrap.a}?\n'), []);
});

test('every rule that docs/scripts.md lists is one', () => {
  for (const rule of ['news: reelBack', 'just saw reelBack', 'knows reelBack', 'does not know reelBack', 'listener knows reelBack', 'listener does not know reelBack', 'friends', 'not speaking', 'talking to gus', 'not talking to gus',
    'here: snackBar', 'not here: snackBar', 'with gus', 'not with gus', 'with everybody', 'if ruined', 'if not ruined', 'if beam is 1', 'if crumbOut is in lot', 'if crumbOut is not in lot', 'last']) assert.ok(condition(rule), rule);
  assert.equal(condition('friends and family'), null);
});

/** Says something else on every line, and one line more or less than there was. */
const reword = (source: string): string => source.split('\n').flatMap((line, i, all) => {
  if (/^(#|\[|==|SCENE:|WORDS:|REACTION:|  )/.test(line) || !line) return [line];
  const [, who, said] = /^([^:]*: )(.*)$/.exec(line)!;
  if (/^[a-z]/i.test(who) && who !== who.toUpperCase() && !/\((only|\w+)\): $/.test(who)) return [`${who}bla ${i % 7}`];
  if (who === 'KID: ') return [`${who}Bla.`, 'NARRATOR: Bla bla bla.'];
  if (who === 'NARRATOR: ' && /^(?!SCENE)[A-Z]/.test(all[i - 1])) return [];
  return [`${who}${who === 'VOICE: ' ? '"Bla," it says.' : said.includes('"') ? 'Bla?' : 'Bla bla!'}`];
}).join('\n');

test('rewriting every line changes nothing but the words', async () => {
  for (const { scenario: { base } } of shows) {
    const { scenario } = shows.find((s) => s.scenario.base === base)!;
    for (const file of files) {
      const source = text(`${base.id}/${file}`);
      assert.deepEqual(check(scenario, `src/content/${base.id}/script/${file}.txt`, reword(source), source), [], `${base.id}/${file}`);
    }
  }
  // The whole game once more, from scripts in which everybody says something else.
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      const at = next(specifier, context);
      return context.parentURL?.endsWith('?bla') && at.url.startsWith('file:') && !at.url.endsWith('.json') ? { ...at, url: `${at.url}?bla` } : at;
    },
    load(url, context, next) {
      return url.endsWith('/content/texts.ts?bla') ? { format: 'module', source: 'export const text = globalThis.reworded;', shortCircuit: true } : next(url, context);
    },
  });
  Object.assign(globalThis, { reworded: (path: string) => reword(text(path)) });
  const other = (await import(`${import.meta.resolve('../src/content/shows.ts')}?bla`) as typeof import('../src/content/shows.ts')).shows;
  hooks.deregister();

  /** All there is to a scenario, without the words, and without verbs leaving the screen in between them. */
  const bones = (scenario: unknown) => JSON.parse(JSON.stringify(scenario, (key, value) =>
    ['line', 'name', 'title', 'end', 'words', 'holds', 'aloud', 'pieces', 'asIs'].includes(key) ? undefined : Array.isArray(value) ? value.filter((v) => !v?.say && !v?.drop) : value));
  other.forEach(({ scenario }, i) => {
    assert.ok(JSON.stringify(scenario).includes('Bla bla!'));
    assert.deepEqual(bones(scenario), bones(shows[i].scenario));
    const { game } = generate(scenario, 'BLABB');
    assert.deepEqual(validate(recast(game, 'BLABB')), []);
  });
});
