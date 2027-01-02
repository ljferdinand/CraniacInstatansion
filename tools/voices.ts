/**
 * Recorded voices for the remastered games, whoever or whatever does the talking. docs/voices.md explains all of it.
 *
 *   npm run voices -- update            after changing the scripts: records what changed, and puts it in the game
 *   npm run voices -- status            only says what would be recorded
 *   npm run voices -- listen            plays the recordings and the game, and lets you send a recording back
 *
 *   npm run voices -- sheet drivein     writes what there is to record, one sheet for each character, to build/sheets/drivein
 *   npm run voices -- pack drivein      puts the recordings in recordings/drivein next to the built page (needs ffmpeg and velvetmp3)
 *   KBPS=64 npm run voices -- ...       larger files that sound better; 48 unless you say so
 *   PART_KB=1500 npm run voices -- ...  fewer files, for a place that only takes so many, such as a claude.ai page; 500 unless you say so
 *
 * The first two take the names of games too, if you don't want all of them: update dredge lowtide
 */
import { remastered } from '../src/web/remaster/pixel/rooms/index.ts';
import { sheet } from './voices/lines.ts';
import { listen } from './voices/listen.ts';
import { pack } from './voices/pack.ts';
import { update } from './voices/update.ts';

const [job, ...rest] = process.argv.slice(2);
const flags = rest.filter((a) => a.startsWith('--'));
const names = rest.filter((a) => !a.startsWith('--'));
const wrong = flags.find((f) => !['--yes', '--no-listen'].includes(f));

if (!wrong && (job === 'update' || job === 'status')) {
  const fresh = await update(names, remastered, { dry: job === 'status', yes: flags.includes('--yes') });
  if (job === 'update' && !flags.includes('--no-listen')) listen(remastered, fresh);
} else if (!wrong && job === 'listen') {
  listen(remastered, true);
} else if (!wrong && (job === 'sheet' || job === 'pack') && remastered.includes(names[0])) {
  sheet(names[0], names[1]);
  if (job === 'pack') await pack(names[0], names[1]);
} else {
  console.error(`Say what to do: npm run voices -- update|status [game ...] [--yes] [--no-listen], or listen, or sheet|pack ${remastered.join('|')} [folder]`);
  process.exit(1);
}
