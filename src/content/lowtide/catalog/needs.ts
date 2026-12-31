/** What a run can need, and how each need is met. */
import type { Need } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { tally } from '../rules.ts';
import { offer, open, pair } from '../script.ts';

const { cue, words } = open('story');

const unlocked: Step[] = [{ lose: '$gate' }, { state: 'harborGate', to: 1 }, { set: 'gateOpen', to: true }, ...cue('Opening the harbor gate')];
const crossed: Step[] = [{ lose: '$crossing' }, { state: 'deepMud', to: 1 }, { set: 'mudCrossed', to: true }, ...cue('A way across the mud')];
const lit: Step[] = [{ lose: '$beacon' }, ...cue('Lighting the lamp'), { state: 'glare', to: 1 }, { set: 'lampLit', to: true }, { wait: 60 }, ...cue('Lighting the lamp', 2), tally];
const patched: Step[] = [{ lose: '$patch' }, { state: 'hole', to: 1 }, { set: 'ferryFixed', to: true }, ...cue('Patching the ferry'), tally];

/** How whoever has the sea is talked out of it. What's particular about it is in the words. */
const letGo = (goal: string): Need => {
  const steps: Step[] = [
    { lose: `$${goal}` },
    ...cue('Getting the sea away from whoever has it', 1, { blanks: { goal } }),
    { wait: 60 },
    ...cue('Getting the sea away from whoever has it', 2, { blanks: { goal } }),
    { set: 'seaFree', to: true },
    ...cue('Getting the sea away from whoever has it', 3, { blanks: { goal } }),
    tally,
  ];
  return { id: goal, rules: offer(`$${goal}`, '$thief', ...steps) };
};
/** The same for whatever was under it, which only ever wanted somebody to ask. */
const settle = (goal: string): Need => {
  const steps: Step[] = [
    { lose: `$${goal}` },
    ...cue('Settling things with what was under it', 1, { blanks: { goal } }),
    { wait: 60 },
    ...cue('Settling things with what was under it', 2, { blanks: { goal } }),
    { set: 'belowCalm', to: true },
    ...cue('Settling things with what was under it', 3, { blanks: { goal } }),
    tally,
  ];
  return { id: goal, rules: offer(`$${goal}`, '$under', ...steps) };
};

export const needs: Need[] = [
  {
    id: 'gate',
    spare: { chance: 0.2, setup: { flags: ['gateOpen'], states: { harborGate: 1 } }, words: {} },
    rules: [pair('unlock', 'harborGate', '$gate', ...unlocked), ...offer('$gate', 'harborGate', ...unlocked)],
  },
  { id: 'crossing', rules: offer('$crossing', 'deepMud', ...crossed) },
  {
    id: 'beacon',
    spare: { chance: 0.2, setup: { flags: ['lampLit'], states: { glare: 1 } }, words: words('When the lamp is lit already', ['thanks']) },
    rules: offer('$beacon', 'lens', ...lit),
  },
  { id: 'patch', rules: [pair('fix', 'hole', '$patch', ...patched), ...offer('$patch', 'hole', ...patched), ...offer('$patch', 'ferryHull', ...patched)] },
  letGo('payUp'), letGo('keepBusy'), letGo('newHome'),
  settle('answer'), settle('letAshore'), settle('keepWarm'),
  { id: 'flavor' }, { id: 'waves' }, { id: 'wobble' }, { id: 'air' },
];
