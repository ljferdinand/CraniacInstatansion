/** What a run can need, and how each need is met. */
import type { Need } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { tally } from '../rules.ts';
import { flag, offer, open, pair, when } from '../script.ts';

const { cue } = open('story');

const admitted: Step[] = [{ lose: '$pass' }, { state: 'gate', to: 1 }, { set: 'gateOpen', to: true }, ...cue('Opening the gate')];
const plugged: Step[] = [{ lose: '$plug' }, ...cue('Plugging it in'), { state: 'relic', to: 1 }, { set: 'relicOn', to: true }, { wait: 60 }, ...cue('Plugging it in', 2), tally];
const persuaded: Step[] = [
  { lose: '$reason' },
  ...cue('A reason'),
  { wait: 60 },
  ...cue('A reason', 2),
  { wait: 60 },
  { set: 'founderListens', to: true },
  { state: 'glassCase', to: 1 },
  ...cue('A reason', 3),
  tally,
];
/** How whatever is in the cradle comes to let go of the line. What's particular about it is in the words. */
const letGo = (goal: string): Need => {
  const steps: Step[] = [
    { lose: `$${goal}` },
    ...cue('Settling what is in the cradle', 1, { blanks: { goal } }),
    { wait: 60 },
    ...cue('Settling what is in the cradle', 2, { blanks: { goal } }),
    { wait: 60 },
    { set: 'cradleCalm', to: true },
    ...cue('Settling what is in the cradle', 3, { blanks: { goal } }),
    tally,
  ];
  return { id: goal, rules: offer(`$${goal}`, '$cradle', ...steps) };
};

export const needs: Need[] = [
  { id: 'pass', rules: [pair('unlock', 'gate', '$pass', ...admitted), ...offer('$pass', 'gate', ...admitted)].map((r) => when([flag('gateOpen', false)], r)) },
  { id: 'plug', rules: offer('$plug', 'relic', ...plugged) },
  { id: 'reason', rules: offer('$reason', 'vesper', ...persuaded) },
  letGo('honestNo'), letGo('enough'), letGo('company'),
  { id: 'realFood' }, { id: 'goodNews' }, { id: 'marker' }, { id: 'snack' }, { id: 'fetch' },
];
