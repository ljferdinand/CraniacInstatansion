/**
 * Picks a few nights that between them hold every way to lose a kid, every way to ruin a night and every bad ending, and writes down how to play each one, in
 * src/content/drivein/demos.json. Run it again after changing the catalog: the tests say when it's needed.
 *
 *   npm run build:demos
 */
import { writeFileSync } from 'node:fs';
import { scenario } from '../src/content/drivein/catalog/index.ts';
import { dice, newSeed, recast } from '../src/cast/cast.ts';
import { smallTalk } from '../src/content/drivein/playthrough.ts';
import type { Demo } from '../src/content/drivein/demos.ts';
import { flaw, generate, plan, prove } from '../src/generator/generate.ts';

/** How many nights to choose from. */
const HANDS = 3000;

const roll = dice('DEMOS', 'nights');
const nights = Array.from({ length: HANDS }, () => newSeed(roll)).map((seed) => {
  const p = plan(scenario, seed);
  return { seed, holds: [...p.losses, ...p.losses.flatMap((id) => scenario.losses.find((l) => l.id === id)!.dooms).map((d) => d.id), ...p.ruins.map((r) => `${r.id}Doom`), ...p.endings, ...p.endings.flatMap((id) => scenario.endings.find((e) => e.id === id)!.dooms ?? []).map((d) => d.id)] };
});
const names = new Map([
  ...scenario.ruins.map((r) => [`${r.id}Doom`, r.name] as const),
  ...scenario.losses.flatMap((l) => l.dooms).map((d) => [d.id, d.name] as const),
  ...scenario.endings.flatMap((e) => e.dooms ?? []).map((d) => [d.id, d.name] as const),
]);
const missing = new Set([...scenario.losses.map((l) => l.id), ...names.keys(), ...scenario.endings.map((e) => e.id)]);
const demos: Demo[] = [];
while (missing.size) {
  const news = (n: (typeof nights)[number]) => n.holds.filter((id) => missing.has(id)).length;
  const best = nights.reduce((a, b) => (news(b) > news(a) ? b : a));
  if (!news(best)) throw new Error(`No night has ${[...missing].join(', ')}`);
  nights.splice(nights.indexOf(best), 1);
  const run = generate(scenario, best.seed);
  const game = recast(run.game, best.seed);
  const { solution } = prove(game);
  // The quick look above may have been at a deal that didn't hold up, in which case this night isn't the one it seemed.
  if (flaw(game, solution)) continue;
  if (!demos.length) demos.push({ id: 'theEnd', kind: 'win', seed: best.seed, attempt: run.attempt, moves: solution.moves! }, { id: 'without', kind: 'without', seed: best.seed, attempt: run.attempt, moves: solution.without! }, { id: 'smallTalk', kind: 'talk', seed: best.seed, attempt: run.attempt, moves: smallTalk });
  for (const [kind, found] of [['loss', solution.losses], ['ruin', solution.dooms], ['ending', solution.endings]] as const) {
    for (const [id, moves] of found) if (missing.delete(id)) demos.push({ id, kind, seed: best.seed, attempt: run.attempt, moves });
  }
}
const order = ['theEnd', 'without', 'smallTalk', ...scenario.losses.map((l) => l.id), ...names.keys(), ...scenario.endings.map((e) => e.id)];
demos.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
writeFileSync('src/content/drivein/demos.json', `[\n${demos.map((d) => `  ${JSON.stringify(d)}`).join(',\n')}\n]\n`);
console.log(`${demos.length} demos from nights ${[...new Set(demos.map((d) => d.seed))].join(', ')}`);
