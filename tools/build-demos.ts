/**
 * Picks a few nights that between them hold every way to lose a kid, every way to ruin a night and every bad ending, and writes down how to play each one, in
 * src/content/<scenario>/demos.json. Run it again after changing a catalog: the tests say when it's needed.
 *
 *   npm run build:demos              every scenario
 *   npm run build:demos -- dredge    only that one
 */
import { writeFileSync } from 'node:fs';
import { dice, newSeed, recast } from '../src/cast/cast.ts';
import { type Demo, demoNames } from '../src/content/demos.ts';
import { type Show, shows } from '../src/content/shows.ts';
import { flaw, generate, plan, prove } from '../src/generator/generate.ts';

/** How many nights to choose from. */
const HANDS = 3000;

function filmed({ scenario, smallTalk }: Show): void {
  const roll = dice('DEMOS', 'nights');
  const nights = Array.from({ length: HANDS }, () => newSeed(roll)).map((seed) => {
    const p = plan(scenario, seed);
    return { seed, holds: [...p.losses, ...p.losses.flatMap((id) => scenario.losses.find((l) => l.id === id)!.dooms).map((d) => d.id), ...p.ruins.map((r) => `${r.id}Doom`), ...p.endings, ...p.endings.flatMap((id) => scenario.endings.find((e) => e.id === id)!.dooms ?? []).map((d) => d.id)] };
  });
  const order = [...demoNames(scenario).keys()];
  /** These come from the first night, whichever that is. */
  const given = ['theEnd', 'without', 'smallTalk'];
  const missing = new Set(order.filter((id) => !given.includes(id)));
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
  demos.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  writeFileSync(`src/content/${scenario.base.id}/demos.json`, `[\n${demos.map((d) => `  ${JSON.stringify(d)}`).join(',\n')}\n]\n`);
  console.log(`${scenario.base.title}: ${demos.length} demos from nights ${[...new Set(demos.map((d) => d.seed))].join(', ')}`);
}

const only = process.argv[2];
for (const show of shows) if (!only || show.scenario.base.id === only) filmed(show);
