/**
 * Writes one finished night as build/drivein.game.json, for ScummVM, after proving it.
 * Also writes the moves that win, ruin and end it, for tools/compare-scummvm.ts.
 *
 *   npm run build:data                       the handmade night, with its original kids
 *   npm run build:data -- K7Q2M              night K7Q2M, exactly as the browser deals it
 *   npm run build:data -- K7Q2M handmade     the handmade night, with the cast of night K7Q2M
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { validate } from '../src/format/validate.ts';
import { scenario } from '../src/content/drivein/catalog/index.ts';
import { drivein as original, night } from '../src/content/drivein/night.ts';
import { playthrough, smallTalk } from '../src/content/drivein/playthrough.ts';
import { generate, prove } from '../src/generator/generate.ts';
import { readSeed, recast } from '../src/cast/cast.ts';

const [asked, handmade] = process.argv.slice(2);
const seed = readSeed(asked);
if (asked && !seed) {
  console.error(`"${asked}" is not a night's number. They look like K7Q2M.`);
  process.exit(1);
}
const game = !seed ? original : recast(handmade ? night : generate(scenario, seed).game, seed);

const errors = validate(game);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const { flaw, solution } = prove(game);
if (flaw) {
  console.error(flaw);
  process.exit(1);
}
mkdirSync('build', { recursive: true });
writeFileSync(`build/${game.id}.game.json`, JSON.stringify(game));
const routes = { ...Object.fromEntries([...solution.losses, ...solution.dooms, ...solution.endings]), ...(solution.without ? { without: solution.without } : {}), theEnd: !seed || handmade ? playthrough : solution.moves, smallTalk };
writeFileSync(`build/${game.id}.moves.json`, JSON.stringify(routes));
const list = (moves: typeof solution.moves) => moves!.map((m) => (m ? [m.verb, m.a, m.b].filter(Boolean).join(' ') : 'switch kid')).join('\n    ');
console.log(`Cast: ${game.actors.filter((a) => a.kid).map((a) => a.name).join(', ')}`);
console.log(`${game.title}: solvable in ${solution.moves!.length} commands, no unplanned dead ends in ${solution.situations} situations.\n    ${list(solution.moves)}`);
for (const [id, moves] of [...solution.losses, ...solution.dooms, ...solution.endings]) if (id !== 'theEnd') console.log(`${id}, ending with: ${list(moves.slice(-3))}`);
