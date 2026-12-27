/**
 * Checks a game and writes it as JSON, twice: `drivein.night.json` has no cast yet, so the browser can roll one,
 * and `drivein.game.json` is one finished game, for ScummVM. Add a cast number (npm run build:data -- K7Q2M) to pick who is in it.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { validate } from '../src/format/validate.ts';
import { solve } from '../src/core/solver.ts';
import { drivein as original, night, originals } from '../src/content/drivein/night.ts';
import { readSeed, recast } from '../src/cast/cast.ts';

const asked = process.argv[2];
const seed = readSeed(asked);
if (asked && !seed) {
  console.error(`"${asked}" is not a cast number. They look like K7Q2M.`);
  process.exit(1);
}
const drivein = seed ? recast(night, seed) : original;

const errors = validate(drivein);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const { moves, deadEnd, situations } = solve(drivein);
if (!moves || deadEnd) {
  console.error(moves ? `The player can get stuck: ${JSON.stringify(deadEnd)}` : 'This game cannot be won.');
  process.exit(1);
}
mkdirSync('build', { recursive: true });
writeFileSync(`build/${drivein.id}.night.json`, JSON.stringify({ game: night, originals }));
writeFileSync(`build/${drivein.id}.game.json`, JSON.stringify(drivein));
console.log(`Cast: ${drivein.actors.filter((a) => a.kid).map((a) => a.name).join(', ')}`);
console.log(`${drivein.title}: solvable in ${moves.length} commands, no dead ends in ${situations} situations.`);
for (const m of moves) console.log(`  ${m ? [m.verb, m.a, m.b].filter(Boolean).join(' ') : 'switch kid'}`);
