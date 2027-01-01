/**
 * Recorded voices for the remastered games, whoever or whatever does the talking.
 *
 *   npm run voices -- sheet drivein     writes what there is to record, one sheet for each character, to build/sheets/drivein
 *   npm run voices -- pack drivein      puts the recordings in recordings/drivein next to the built page (needs ffmpeg)
 *
 * A recording is called what the sheet says, in a folder for its character: recordings/drivein/crumb/its-not-going-to-rain-i-1a2b3c4d.wav
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { promisify } from 'node:util';
import { recast } from '../src/cast/cast.ts';
import { showOf } from '../src/content/shows.ts';
import { spoken } from '../src/format/spoken.ts';
import { type TakesIndex, takeName } from '../src/format/takes.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { remastered } from '../src/web/remaster/pixel/rooms/index.ts';

const run = promisify(execFile);
/** Sound is fetched in files of about this many bytes. */
const PART = 1_000_000;
const RATE = 24000;
const KBITS = 48;
/** Enough nights for nearly every line with nearly every name in it. */
const NIGHTS = 300;
const KINDS = /\.(wav|mp3|flac|ogg|m4a|aif|aiff)$/i;

const [job, id, folder = `recordings/${id}`] = process.argv.slice(2);
const show = showOf(id);
if (!['sheet', 'pack'].includes(job) || !show || !remastered.includes(id)) {
  console.error(`Say what to do, and for which game: npm run voices -- sheet|pack ${remastered.join('|')} [folder]`);
  process.exit(1);
}

/** Every line there is, by who says it and then by its name. */
function lines(): Map<string, Map<string, string>> {
  const all = new Map<string, Map<string, string>>();
  for (let i = 0; i < NIGHTS; i++) {
    const night = recast(assemble(show!.scenario, plan(show!.scenario, `VOICE${i}`, 0)), `VOICE${i}`);
    for (const { who, text } of spoken(night)) {
      if (!all.has(who)) all.set(who, new Map());
      all.get(who)!.set(takeName(text), text.replace(/\s+/g, ' ').trim());
    }
  }
  return all;
}

function sheet(): void {
  const out = `build/sheets/${id}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const [who, said] of lines()) {
    writeFileSync(`${out}/${who}.txt`, [...said].map(([name, text]) => `${text}\n    ${name}\n`).join('\n'));
    const done = existsSync(`${folder}/${who}`) ? readdirSync(`${folder}/${who}`).filter((f) => said.has(f.replace(KINDS, ''))).length : 0;
    console.log(`${who}: ${said.size} lines, ${done} recorded`);
  }
  console.log(`Wrote ${out}`);
}

/** As small as speech can be without sounding it, and about as loud as every other line. */
async function squeeze(file: string): Promise<{ bytes: Buffer; ms: number }> {
  const even = 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-2:LRA=11';
  const { stdout: bytes } = await run('ffmpeg', ['-v', 'error', '-i', file, '-af', even, '-ar', String(RATE), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', `${KBITS}k`, '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', 'pipe:1'], { encoding: 'buffer', maxBuffer: 1 << 28 });
  // Every second takes as many bytes as any other.
  return { bytes, ms: Math.ceil((bytes.length * 8) / KBITS) };
}

async function pack(): Promise<void> {
  const out = `build/web/voices/${id}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const files = readdirSync(folder, { withFileTypes: true }).filter((d) => d.isDirectory())
    .flatMap(({ name: who }) => readdirSync(`${folder}/${who}`).filter((f) => KINDS.test(f)).sort().map((f) => ({ who, name: f.replace(KINDS, ''), file: `${folder}/${who}/${f}` })));
  const done: { bytes: Buffer; ms: number }[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    for (let i = next++; i < files.length; i = next++) done[i] = await squeeze(files[i].file);
  }));
  const index: TakesIndex = { parts: [], lines: {} };
  let part: Buffer[] = [];
  let size = 0;
  const close = () => {
    if (!size) return;
    index.parts.push(`${index.parts.length + 1}.mp3`);
    writeFileSync(`${out}/${index.parts.at(-1)}`, Buffer.concat(part));
    [part, size] = [[], 0];
  };
  files.forEach(({ who, name }, i) => {
    const { bytes, ms } = done[i];
    if (size + bytes.length > PART) close();
    (index.lines[who] ??= {})[name] = [index.parts.length, size, bytes.length, ms];
    part.push(bytes);
    size += bytes.length;
  });
  close();
  writeFileSync(`${out}/index.json`, JSON.stringify(index));
  const all = done.reduce((n, d) => n + d.bytes.length, 0);
  console.log(`Wrote ${files.length} recordings to ${out}: ${(all / 1e6).toFixed(1)} MB in ${index.parts.length} files`);
}

if (job === 'sheet') sheet();
else await pack();
