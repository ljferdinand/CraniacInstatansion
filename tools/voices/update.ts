/** From rewritten scripts to a game that says them: checks the scripts, records what has no recording, makes it small, and builds the page. */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, openSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { createInterface } from 'node:readline/promises';
import { shows } from '../../src/content/shows.ts';
import { type Line, missing, recorded } from './lines.ts';
import { pack } from './pack.ts';

const PYTHON = process.env.VOICES_PYTHON ?? 'vendor/voices/bin/python';
/** Lines recorded in a minute on an M4 Pro, which is what the estimate goes by. */
const PACE = 55;
/** More than this is seldom what somebody meant by changing a few lines. */
const MANY = 500;
/** Where the many things go that the voice model and the recognizer have to say about themselves. */
const LOG = 'build/recording.log';
const SETUP = 'bash tools/voices/setup.sh';

function stop(why: string): never {
  console.error(`\n${why}`);
  process.exit(1);
}

/** Runs something out of sight, and gives back what it printed. */
const quietly = (command: string, ...args: string[]) => new Promise<{ ok: boolean; said: string }>((done) => {
  const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  for (const out of [child.stdout, child.stderr]) out.setEncoding('utf8').on('data', (s: string) => (said += s));
  child.on('error', (e) => done({ ok: false, said: String(e) }));
  child.on('close', (code) => done({ ok: code === 0, said }));
});
const there = (command: string) => (process.env.PATH ?? '').split(':').some((dir) => existsSync(`${dir}/${command}`));

/** Every script of these games checked, and a fresh list of what there is to say. */
async function look(games: string[], voiced: string[]): Promise<void> {
  const jobs = [...games.map((g) => ['tools/check-scripts.ts', g]), ...voiced.map((g) => ['tools/voices.ts', 'sheet', g])];
  const results: { ok: boolean; said: string; checks: boolean }[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(2, availableParallelism() - 1) }, async () => {
    for (let job = jobs[next++]; job; job = jobs[next++]) results.push({ ...(await quietly(process.execPath, ...job)), checks: job[0].includes('check') });
  }));
  // A mistake in a script trips up the sheets too, but only the check says where it is.
  const wrong = results.filter((r) => !r.ok);
  const told = wrong.some((r) => r.checks) ? wrong.filter((r) => r.checks) : wrong;
  if (told.length) stop(`${[...new Set(told.flatMap((r) => r.said.trim().split('\n')))].join('\n')}\n\nNothing was recorded. Fix this first, and run it again.`);
}

function show(id: string, lines: Line[]): void {
  if (!lines.length) return console.log(`${id}: every line is recorded`);
  console.log(`${id}: ${lines.length} ${lines.length === 1 ? 'line' : 'lines'} to record`);
  // With everybody's name in it, one line can turn into a dozen. Those that are always the same say more about what changed.
  const first = [...lines].sort((a, b) => Number(a.named) - Number(b.named)).slice(0, 12);
  for (const { who, pages } of first) console.log(`  ${who}: ${pages.map((p) => p.text).filter(Boolean).join(' ')}`);
  if (lines.length > first.length) console.log(`  and ${lines.length - first.length} more`);
}

export interface Options {
  /** Only say what would happen. */
  dry: boolean;
  /** Record however much it is, without asking. */
  yes: boolean;
}

/** True if there is anything new to listen to. */
export async function update(asked: string[], voiced: string[], { dry, yes }: Options): Promise<boolean> {
  const all = shows.map((s) => s.scenario.base.id);
  const games = asked.length ? asked : all;
  const unknown = games.filter((g) => !all.includes(g));
  if (unknown.length) stop(`There is no ${unknown.join(' or ')}. The games are ${all.join(', ')}.`);
  const withVoices = games.filter((g) => voiced.includes(g));
  const lacking = ['ffmpeg', 'velvetmp3'].filter((c) => !there(c));
  if (!dry && withVoices.length && lacking.length) stop(`${lacking.join(' and ')} can't be found. Run this once: ${SETUP}`);

  console.log(`Checking the scripts of ${games.join(', ')}. This takes about a minute.\n`);
  await look(games, withVoices);
  const todo = withVoices.map((id) => ({ id, lines: missing(id) }));
  for (const { id, lines } of todo) show(id, lines);
  const silent = games.filter((g) => !voiced.includes(g));
  if (silent.length) console.log(`${silent.join(', ')}: no recorded voices yet, so there is only the text to update`);
  const count = todo.reduce((n, t) => n + t.lines.length, 0);
  const minutes = Math.ceil(count / PACE) + 1;
  if (count) console.log(`\nThat's ${count} ${count === 1 ? 'line' : 'lines'}, or about ${minutes < 90 ? `${minutes} minutes` : `${(minutes / 60).toFixed(1)} hours`} on an M4 Pro.`);
  if (dry) return false;

  if (count && !existsSync(PYTHON)) stop(`The voices aren't installed. Run this once: ${SETUP}`);
  if (count > MANY && !yes) {
    const bare = todo.filter((t) => t.lines.length && !recorded(t.id).size).map((t) => t.id);
    if (bare.length) console.log(`There are no recordings at all for ${bare.join(', ')}. If you have them somewhere else, copy them first: ${SETUP} <that recordings folder>`);
    if (!process.stdin.isTTY) stop('That is a lot. Add --yes if you mean it.');
    const ask = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await ask.question('Record all of that now? You can stop at any time, and go on later. [y/N] ');
    ask.close();
    if (!/^y/i.test(answer)) stop('Nothing was recorded.');
  }

  // The page doesn't need the recordings, so it's put together meanwhile.
  const page = (async () => {
    const words = await quietly(process.execPath, 'tools/build-words.ts');
    if (!words.ok) return words;
    for (const tool of ['build-data', 'build-web']) {
      const built = await quietly(process.execPath, `tools/${tool}.ts`);
      if (!built.ok) return built;
    }
    return words;
  })();
  for (const { id } of todo.filter((t) => t.lines.length)) {
    console.log(`\nRecording ${id}. Ctrl+C stops it, and running this again goes on from there.`);
    const record = [PYTHON, 'tools/voices/record.py', id, '--named'];
    // A Mac that falls asleep stops recording.
    if (process.platform === 'darwin') record.unshift('caffeinate', '-i');
    const { status } = spawnSync(record[0], record.slice(1), { stdio: ['inherit', 'inherit', openSync(LOG, 'w')] });
    if (status !== 0) stop(`${readFileSync(LOG, 'utf8').trim().split('\n').slice(-8).join('\n')}\n\nRecording ${id} stopped early. What was finished is kept. Run this again to go on.`);
  }
  const built = await page;
  if (!built.ok) stop(`The page could not be built:\n${built.said}`);
  for (const id of withVoices) {
    if (!recorded(id).size) continue;
    console.log(`\nPacking ${id}`);
    await pack(id);
  }
  const spell = built.said.split('\n').find((l) => l.startsWith('Spell these out'));
  if (spell) console.log(`\nThe original games' voices don't know some new words. ${spell}`);
  const left = withVoices.reduce((n, id) => n + missing(id).length, 0);
  console.log(left ? `\nDone, but ${left} ${left === 1 ? 'line' : 'lines'} still without a recording. Until there is one, the modeled voice says it.` : '\nDone. Every line has its recording.');
  return count > 0;
}
