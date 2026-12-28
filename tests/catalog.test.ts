/** What any scenario's catalog has to get right. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recast } from '../src/cast/cast.ts';
import { shows } from '../src/content/shows.ts';
import { validate } from '../src/format/validate.ts';
import { assemble, plan } from '../src/generator/generate.ts';

for (const { scenario } of shows) {
  const name = scenario.base.title;

  test(`${name}: nights differ in more than their cast`, () => {
    const plans = Array.from({ length: 300 }, (_, i) => JSON.stringify({ ...plan(scenario, `S${i}`), voice: '' }));
    assert.equal(new Set(plans).size, plans.length);
  });

  test(`${name}: every piece of the catalog turns up`, () => {
    const plans = Array.from({ length: 600 }, (_, i) => plan(scenario, `S${i}`));
    const seen = new Set(plans.flatMap((p) => [...Object.values(p.meets), ...Object.values(p.has), ...p.ruins.map((r) => r.id), ...p.losses, ...p.endings, ...p.spared, ...(p.twists ?? [])]));
    const all = [...scenario.items, ...(scenario.twists ?? []), ...scenario.givers, ...scenario.ruins, ...scenario.losses, ...scenario.endings, ...scenario.needs.filter((n) => n.spare)].map((x) => x.id);
    assert.deepEqual(all.filter((id) => !seen.has(id)), []);
  });

  test(`${name}: everything any giver can hold makes a valid game`, () => {
    // Enough nights to see nearly every pairing. Building one is quick; it's proving it that takes time.
    for (let i = 0; i < 150; i++) {
      const seed = `S${i}`;
      assert.deepEqual(validate(recast(assemble(scenario, plan(scenario, seed)), seed)), [], seed);
    }
  });
}
