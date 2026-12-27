/** Checks a game and writes it as the JSON file both players read. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { validate } from '../src/format/validate.ts';
import { solve } from '../src/core/solver.ts';
import { drivein } from '../src/content/drivein/game.ts';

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
writeFileSync(`build/${drivein.id}.game.json`, JSON.stringify(drivein));
console.log(`${drivein.title}: solvable in ${moves.length} commands, no dead ends in ${situations} situations.`);
for (const m of moves) console.log(`  ${m ? [m.verb, m.a, m.b].filter(Boolean).join(' ') : 'switch kid'}`);
