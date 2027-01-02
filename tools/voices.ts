/**
 * Recorded voices for the remastered games, whoever or whatever does the talking.
 *
 *   npm run voices -- sheet drivein     writes what there is to record, one sheet for each character, to build/sheets/drivein
 *   npm run voices -- pack drivein      puts the recordings in recordings/drivein next to the built page (needs ffmpeg and velvetmp3)
 *   KBPS=64 npm run voices -- ...       larger files that sound better; 48 unless you say so
 *
 * A recording is called what the sheet says, in a folder for its character: recordings/drivein/crumb/its-not-going-to-rain-i-1a2b3c4d.wav
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { promisify } from 'node:util';
import { recast } from '../src/cast/cast.ts';
import { showOf } from '../src/content/shows.ts';
import { spokenLines } from '../src/format/spoken.ts';
import type { Game } from '../src/format/types.ts';
import { type TakesIndex, takeName } from '../src/format/takes.ts';
import { assemble, plan } from '../src/generator/generate.ts';
import { remastered } from '../src/web/remaster/pixel/rooms/index.ts';

const run = promisify(execFile);
/** Sound is fetched in files of about this many bytes. */
const PART = 500_000;
/** The lowest rate Velvet makes. What the voices are recorded at fits in it. */
const RATE = 32000;
const KBITS = process.env.KBPS ?? '48';
/** Enough nights for nearly every line with nearly every name in it. */
const NIGHTS = 300;
const KINDS = /\.(wav|mp3|flac|ogg|m4a|aif|aiff)$/i;

const [job, id, folder = `recordings/${id}`] = process.argv.slice(2);
const show = showOf(id);
if (!['sheet', 'pack'].includes(job) || !show || !remastered.includes(id)) {
  console.error(`Say what to do, and for which game: npm run voices -- sheet|pack ${remastered.join('|')} [folder]`);
  process.exit(1);
}

interface Line {
  who: string;
  /** Only heard on nights with certain names or clothes in them. */
  named: boolean;
  /** The nights it can be heard in. */
  nights: number[];
  /** What is shown, and so heard, at a time. A page without a name has nothing to say. */
  pages: { name: string; text: string }[];
}
function lines(): Line[] {
  const all = new Map<string, Line>();
  const keep = (night: Game, n: number, named: boolean) => {
    for (const { who, pages } of spokenLines(night)) {
      const key = `${who}: ${pages.join('|')}`;
      if (pages.some((p) => p.includes('{'))) continue;
      if (all.has(key)) {
        if (named) all.get(key)!.nights.push(n);
        continue;
      }
      all.set(key, { nights: named ? [n] : [], who, named, pages: pages.map((p) => ({ name: p && takeName(p), text: p.replace(/\s+/g, ' ').trim() })) });
    }
  };
  const nights = Array.from({ length: NIGHTS }, (_, i) => [`VOICE${i}`, assemble(show!.scenario, plan(show!.scenario, `VOICE${i}`, 0))] as const);
  nights.forEach(([, night], n) => keep(night, n, false));
  nights.forEach(([seed, night], n) => keep(recast(night, seed), n, true));
  return [...all.values()];
}

function sheet(): void {
  const out = `build/sheets/${id}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const all = lines();
  writeFileSync(`${out}/lines.json`, JSON.stringify(all.map(({ nights, ...line }) => line)));
  for (const who of new Set(all.map((l) => l.who))) {
    const said = new Map(all.filter((l) => l.who === who).flatMap((l) => l.pages.filter((p) => p.name).map((p) => [p.name, p.text])));
    writeFileSync(`${out}/${who}.txt`, [...said].map(([name, text]) => `${text}\n    ${name}\n`).join('\n'));
    const done = existsSync(`${folder}/${who}`) ? readdirSync(`${folder}/${who}`).filter((f) => said.has(f.replace(KINDS, ''))).length : 0;
    console.log(`${who}: ${said.size} recordings, ${done} done`);
  }
  console.log(`Wrote ${out}`);
}

/** As small as speech can be without sounding it, and about as loud as every other line. */
async function squeeze(file: string, through?: string): Promise<{ bytes: Buffer; ms: number }> {
  const even = 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-2:LRA=11';
  const binary = { encoding: 'buffer', maxBuffer: 1 << 28 } as const;
  const { stdout: wav } = await run('ffmpeg', ['-v', 'error', '-i', file, '-af', through ? `${through},${even}` : even, '-ar', String(RATE), '-ac', '1', '-c:a', 'pcm_s16le', '-f', 'wav', 'pipe:1'], binary);
  const encoder = run('velvetmp3', ['-q', '-t', '1', '-b', KBITS, '-', '-'], binary);
  encoder.child.stdin!.end(wav);
  const { stdout: bytes } = await encoder;
  return { bytes, ms: Math.ceil((wav.length * 1000) / (RATE * 2)) };
}

async function pack(): Promise<void> {
  const out = `build/web/voices/${id}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const order = new Map<string, string>();
  // Most nights' lines come first, then those of the same nights together, so that a night needs few files.
  for (const { who, nights, pages } of lines()) for (const { name } of pages) if (name) order.set(`${who}/${name}`, nights.length * 2 > NIGHTS ? '' : nights.map((n) => String(n).padStart(3, '0')).join() || '~');
  const found = readdirSync(folder, { withFileTypes: true }).filter((d) => d.isDirectory())
    .flatMap(({ name: who }) => readdirSync(`${folder}/${who}`).filter((f) => KINDS.test(f)).sort().map((f) => ({ who, name: f.replace(KINDS, ''), file: `${folder}/${who}/${f}` })));
  const files = found.filter(({ who, name }) => order.has(`${who}/${name}`));
  const rank = ({ who, name }: (typeof files)[number]) => order.get(`${who}/${name}`)!;
  files.sort((a, b) => (rank(a) < rank(b) ? -1 : rank(a) > rank(b) ? 1 : 0));
  if (found.length > files.length) console.log(`${found.length - files.length} recordings left out: nobody says those words any more`);
  // What is between somebody and whoever listens: a door, a scarf, a small speaker.
  const casting = (JSON.parse(readFileSync('tools/voices/casting.json', 'utf8')) as Record<string, Record<string, { through?: string }>>)[id];
  const done: { bytes: Buffer; ms: number }[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    for (let i = next++; i < files.length; i = next++) done[i] = await squeeze(files[i].file, casting[files[i].who]?.through);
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
