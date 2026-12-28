/**
 * Writes one finished night as build/<scenario>.game.json, for ScummVM, after proving it. `drivein` is the scenario unless another is named first.
 * Also writes the moves that win, ruin and end it, for tools/compare-scummvm.ts.
 *
 *   npm run build:data                       the handmade night, with its original kids
 *   npm run build:data -- K7Q2M              night K7Q2M, exactly as the browser deals it
 *   npm run build:data -- K7Q2M handmade     the handmade night, with the cast of night K7Q2M
 *   npm run build:data -- dredge K7Q2M       night K7Q2M in the house on Dredge Hill
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { validate } from '../src/format/validate.ts';
import { showOf, shows } from '../src/content/shows.ts';
import { generate, prove } from '../src/generator/generate.ts';
import { fill, readSeed, recast } from '../src/cast/cast.ts';
import { stopOnMistakes } from './check-scripts.ts';

stopOnMistakes();
const args = process.argv.slice(2);
const { scenario, smallTalk, handmade } = showOf(args[0]) ?? showOf('drivein')!;
if (showOf(args[0])) args.shift();
const [asked, byHand] = args;
const seed = readSeed(asked);
if (asked && !seed) {
  console.error(`"${asked}" is not a night's number, which look like K7Q2M, or a scenario: ${shows.map((s) => s.scenario.base.id).join(', ')}.`);
  process.exit(1);
}
const original = !seed || byHand ? handmade : undefined;
if (!seed && !original) {
  console.error(`${scenario.base.title} has no handmade night. Give the number of one, such as K7Q2M.`);
  process.exit(1);
}
const uncast = original ? original.night : generate(scenario, seed!).game;
const game = seed ? recast(uncast, seed) : fill(uncast, handmade!.originals);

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
const routes = { ...Object.fromEntries([...solution.losses, ...solution.dooms, ...solution.endings]), ...(solution.without ? { without: solution.without } : {}), theEnd: original ? original.playthrough : solution.moves, smallTalk };
writeFileSync(`build/${game.id}.moves.json`, JSON.stringify(routes));
const list = (moves: typeof solution.moves) => moves!.map((m) => (m ? [m.verb, m.a, m.b].filter(Boolean).join(' ') : 'switch kid')).join('\n    ');
console.log(`Cast: ${game.actors.filter((a) => a.kid).map((a) => a.name).join(', ')}`);
console.log(`${game.title}: solvable in ${solution.moves!.length} commands, no unplanned dead ends in ${solution.situations} situations.\n    ${list(solution.moves)}`);
for (const [id, moves] of [...solution.losses, ...solution.dooms, ...solution.endings]) if (id !== 'theEnd') console.log(`${id}, ending with: ${list(moves.slice(-3))}`);
