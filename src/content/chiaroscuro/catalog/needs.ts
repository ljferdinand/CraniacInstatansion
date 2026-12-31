/** What a night in the Abbey can need, and how each need is answered. */
import type { Need } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { checkDawn } from '../rules.ts';
import { ASPECT, flag, offer, open, pair, state, when } from '../script.ts';

const { cue, words } = open('story');

const dark = state('gloom', 1);
const alone = flag('alone');

const unseal: Step[] = [
  { lose: '$seal' },
  { state: 'sanctumGate', to: 1 },
  { set: 'sanctumOpen', to: true },
  ...cue('Unsealing the sanctum'),
  { if: [dark], then: cue('Unsealing the sanctum', 2) },
];

export const kindleSanctum: Step[] = [
  { lose: '$flame' },
  { state: 'pedestalFire', to: 1 },
  { state: 'gloom', to: 2 },
  { place: '$aspect', room: 'sanctum', at: ASPECT },
  ...cue('Kindling the sanctum'),
  { wait: 60 },
  ...cue('Kindling the sanctum', 2),
];

const tuneLight: Step[] = [
  { lose: '$note' },
  { set: 'lightTuned', to: true },
  ...cue('Tuning the Living Light'),
  ...checkDawn,
];

const bindLight: Step[] = [
  { lose: '$thread' },
  { set: 'lightBound', to: true },
  ...cue('Binding the Living Light'),
  ...checkDawn,
];

const calm = (goal: string): Need => ({
  id: goal,
  rules: [
    ...['use', 'give'].map((verb) => when([alone], pair(verb, `$${goal}`, '$aspect', ...cue('Calming the Aspect alone')))),
    ...offer(`$${goal}`, '$aspect',
      { lose: `$${goal}` },
      ...cue('Calming the Aspect', 1, { blanks: { goal } }),
      { wait: 60 },
      { set: 'aspectQuiet', to: true },
      ...cue('Calming the Aspect', 2, { blanks: { goal } }),
      ...checkDawn),
  ],
});

export const needs: Need[] = [
  {
    id: 'seal',
    spare: { chance: 0.2, setup: { flags: ['sanctumOpen'], states: { sanctumGate: 1 } }, words: {} },
    rules: [pair('unlock', 'sanctumGate', '$seal', ...unseal), ...offer('$seal', 'sanctumGate', ...unseal)],
  },
  {
    id: 'flame',
    spare: { chance: 0.2, setup: { states: { gloom: 2, pedestalFire: 1 } }, words: words('When the sanctum is already lit', ['thanks']) },
    rules: [...offer('$flame', 'gloom', ...kindleSanctum), ...offer('$flame', 'pedestal', ...kindleSanctum)],
  },
  {
    id: 'note',
    rules: [
      when([alone], pair('fix', 'livingLight', '$note', ...cue('Mending the Living Light alone'))),
      ...['use', 'give'].map((verb) => when([alone], pair(verb, '$note', 'livingLight', ...cue('Mending the Living Light alone')))),
      pair('fix', 'livingLight', '$note', ...tuneLight),
      ...offer('$note', 'livingLight', ...tuneLight),
    ],
  },
  {
    id: 'thread',
    rules: [
      when([alone], pair('fix', 'livingLight', '$thread', ...cue('Mending the Living Light alone'))),
      ...['use', 'give'].map((verb) => when([alone], pair(verb, '$thread', 'livingLight', ...cue('Mending the Living Light alone')))),
      pair('fix', 'livingLight', '$thread', ...bindLight),
      ...offer('$thread', 'livingLight', ...bindLight),
    ],
  },
  calm('calmMoth'), calm('calmChoir'), calm('calmEclipse'),
  { id: 'offering' },
  { id: 'hymn' },
  { id: 'vessel' },
  { id: 'echo' },
];
