/** Makes the recordings as small as speech can be, and puts them next to the built page. */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { promisify } from 'node:util';
import type { TakesIndex } from '../../src/format/takes.ts';
import { orderOf, recorded } from './lines.ts';

const run = promisify(execFile);
/** Sound is fetched in files of about this many kilobytes. Larger ones are fewer, for places that only take so many files, but then a night fetches more it doesn't need. */
const PART = Number(process.env.PART_KB ?? 500) * 1000;
/** The lowest rate Velvet makes. What the voices are recorded at fits in it. */
const RATE = 32000;
const KBITS = process.env.KBPS ?? '48';
/** No silence in front, and about as loud as every other line. */
const TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB';
const LEVEL = 'loudnorm=I=-18:TP=-2:LRA=11';

async function squeeze(file: string, through?: string): Promise<{ bytes: Buffer; ms: number }> {
  const binary = { encoding: 'buffer', maxBuffer: 1 << 28 } as const;
  const level = (...filters: (string | undefined)[]) => run('ffmpeg', ['-v', 'error', '-i', file, '-af', filters.filter(Boolean).join(), '-ar', String(RATE), '-ac', '1', '-c:a', 'pcm_s16le', '-f', 'wav', 'pipe:1'], binary);
  // A few recordings crash ffmpeg 7.1.1, unless they come in even pieces.
  const { stdout: wav } = await level(through, TRIM, LEVEL).catch(() => level(through, TRIM, 'asetnsamples=4096', LEVEL));
  const encoder = run('velvetmp3', ['-q', '-t', '1', '-b', KBITS, '-', '-'], binary);
  encoder.child.stdin!.end(wav);
  const { stdout: bytes } = await encoder;
  return { bytes, ms: Math.ceil((wav.length * 1000) / (RATE * 2)) };
}

/** Needs a sheet first. What was made small before is kept in build/squeezed, so that only new recordings take time. */
export async function pack(id: string, folder?: string): Promise<void> {
  const found = recorded(id, folder);
  const files = orderOf(id).filter((key) => found.has(key));
  if (found.size > files.length) console.log(`${found.size - files.length} recordings left out: nobody says those words any more`);
  // What is between somebody and whoever listens: a door, a scarf, a small speaker.
  const casting = (JSON.parse(readFileSync('tools/voices/casting.json', 'utf8')) as Record<string, Record<string, { through?: string }>>)[id];
  const store = `build/squeezed/${id}`;
  mkdirSync(store, { recursive: true });
  const stored = new Map(readdirSync(store).filter((f) => f.endsWith('.mp3')).map((f) => [f.split('-')[0], f]));
  const used = new Set<string>();
  const done: { bytes: Buffer; ms: number }[] = [];
  let [next, made] = [0, 0];
  await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    for (let i = next++; i < files.length; i = next++) {
      const file = found.get(files[i])!;
      const { size, mtimeMs } = statSync(file);
      const through = casting[files[i].split('/')[0]]?.through;
      const key = createHash('sha1').update([file, size, mtimeMs, through, TRIM, LEVEL, RATE, KBITS].join('\n')).digest('hex');
      const old = stored.get(key);
      used.add(key);
      if (old) {
        done[i] = { bytes: readFileSync(`${store}/${old}`), ms: Number(old.slice(0, -4).split('-')[1]) };
        continue;
      }
      done[i] = await squeeze(file, through);
      // Under another name until it's whole, in case somebody stops this halfway.
      writeFileSync(`${store}/${key}.part`, done[i].bytes);
      renameSync(`${store}/${key}.part`, `${store}/${key}-${done[i].ms}.mp3`);
      if (++made % 1000 === 0) console.log(`${made} made smaller`);
    }
  }));
  for (const [key, f] of stored) if (!used.has(key)) rmSync(`${store}/${f}`);

  const out = `build/web/voices/${id}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const index: TakesIndex = { parts: [], lines: {} };
  let part: Buffer[] = [];
  let size = 0;
  const close = () => {
    if (!size) return;
    index.parts.push(`${index.parts.length + 1}.mp3`);
    writeFileSync(`${out}/${index.parts.at(-1)}`, Buffer.concat(part));
    [part, size] = [[], 0];
  };
  files.forEach((key, i) => {
    const [who, name] = key.split('/');
    const { bytes, ms } = done[i];
    if (size + bytes.length > PART) close();
    (index.lines[who] ??= {})[name] = [index.parts.length, size, bytes.length, ms];
    part.push(bytes);
    size += bytes.length;
  });
  close();
  writeFileSync(`${out}/index.json`, JSON.stringify(index));
  const all = done.reduce((n, d) => n + d.bytes.length, 0);
  console.log(`Wrote ${files.length} recordings to ${out}: ${(all / 1e6).toFixed(1)} MB in ${index.parts.length} files, ${made} of them new`);
}
