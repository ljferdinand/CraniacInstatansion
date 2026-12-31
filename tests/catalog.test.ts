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
    const seen = new Set(plans.flatMap((p) => [...Object.values(p.meets), ...Object.values(p.has), ...p.ruins.map((r) => r.id), ...p.losses, ...p.endings, ...p.extras, ...p.spared, ...(p.twists ?? [])]));
    const all = [...scenario.items, ...(scenario.twists ?? []), ...scenario.givers, ...scenario.ruins, ...scenario.losses, ...scenario.endings, ...(scenario.extras ?? []), ...scenario.needs.filter((n) => n.spare)].map((x) => x.id);
    assert.deepEqual(all.filter((id) => !seen.has(id)), []);
  });

  test(`${name}: nearly every night has another way to win`, () => {
    const kinds = new Map(scenario.extras!.map((e) => [e.id, e.kind]));
    const plans = Array.from({ length: 300 }, (_, i) => plan(scenario, `S${i}`).extras.map((id) => kinds.get(id)));
    assert.ok(plans.filter((p) => p.includes('alternate')).length > 270);
    assert.ok(plans.every((p) => p.filter((k) => k === 'alternate').length <= 1 && p.filter((k) => k === 'wild').length <= 1));
    const wild = plans.filter((p) => p.includes('wild')).length;
    assert.ok(wild > 15 && wild < 90, `${wild}`);
  });

  test(`${name}: no two pieces of the catalog share a name`, () => {
    const all = [...scenario.items, ...(scenario.twists ?? []), ...scenario.ruins, ...scenario.losses, ...scenario.endings, ...scenario.extras!].map((x) => x.id);
    assert.deepEqual(all.filter((id, i) => all.indexOf(id) !== i), []);
  });

  test(`${name}: nothing extra is in the way of what can go wrong, or of its warnings`, () => {
    const about = (r: { verb: string; a?: string; b?: string }) => [r.verb, r.a, r.b].join(' ');
    const extra = new Set(scenario.extras!.flatMap((e) => e.rules.filter((r) => !r.when?.length && r.b === undefined).map(about)));
    const trouble = [...scenario.ruins, ...scenario.losses, ...scenario.endings];
    const taken = [...trouble.flatMap((t) => [...t.rules.map(about), ...(t.sign ? [about(t.sign)] : [])]), ...scenario.givers.flatMap((g) => g.rules.map(about))];
    assert.deepEqual(taken.filter((r) => extra.has(r)), []);
  });

  test(`${name}: everything any giver can hold makes a valid game`, () => {
    // Enough nights to see nearly every pairing. Building one is quick; it's proving it that takes time.
    for (let i = 0; i < 150; i++) {
      const seed = `S${i}`;
      assert.deepEqual(validate(recast(assemble(scenario, plan(scenario, seed)), seed)), [], seed);
    }
  });
}
