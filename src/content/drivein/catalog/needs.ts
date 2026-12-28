/** What a run can need, and how each need is met. */
import type { Need } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { flag, offer, on, pair, state, open, when } from '../script.ts';
import { mummyGoesHome } from '../rules.ts';

const { cue, words } = open('story');

const rewrap: Step[] = [
  ...cue('Wrapping the mummy'),
  { lose: '$wrap' },
  { set: 'wrapped', to: true },
  { wait: 40 },
  ...cue('Wrapping the mummy', 2),
  {
    if: [state('screen', 0)],
    then: cue('Wrapping the mummy', 3),
    else: mummyGoesHome,
  },
];

const payUp: Step[] = [
  ...cue('Paying the mummy'),
  { lose: '$pay' },
  ...cue('Paying the mummy', 2),
  { hide: 'filmMummy' },
  { state: 'sarcophagus', to: 1 },
  { set: 'settled', to: true },
  { wait: 40 },
  ...cue('Paying the mummy', 3),
];

const plugFuse: Step[] = [
  { lose: '$power' },
  { state: 'fuseSocket', to: 1 },
  ...cue('Putting the fuse in'),
];
const noFuse = state('fuseSocket', 0);

const unlock: Step[] = [
  { lose: '$restroom' },
  { set: 'restroomOpen', to: true },
  ...cue('Opening the restroom'),
];

export const needs: Need[] = [
  {
    id: 'reel',
    rules: [
      pair('use', '$reel', 'projector', { lose: '$reel' }, { state: 'reelOn', to: 1 },
        ...cue('Use: the reel with projector')),
    ],
  },
  {
    id: 'light',
    spare: {
      chance: 0.2, setup: { states: { lamp: 1 } },
      words: words('When there is light already', ['liveRoxy', 'liveGus', 'liveDee', 'on', 'thanks']),
    },
    rules: [
      pair('use', '$light', 'projector', { lose: '$light' }, { state: 'lamp', to: 1 }, ...cue('Use: the light with projector')),
    ],
  },
  {
    id: 'power',
    spare: { chance: 0.4, setup: { states: { fuseSocket: 1 } }, words: {} },
    rules: [
      when([state('breakers', 0)], on('open', 'breakers', { state: 'breakers', to: 1 },
        { if: [noFuse], then: cue('Open: breaker box, breaker box shut (What the night takes)'), else: cue('Open: breaker box, breaker box shut (What the night takes)', 2) })),
      pair('use', '$power', 'fuseSocket', ...plugFuse),
      pair('give', '$power', 'fuseSocket', ...plugFuse),
      when([noFuse], on('whatis', 'fuseSocket', ...cue('What is: fuse socket, without a fuse'))),
    ],
  },
  {
    id: 'wrap',
    rules: [
      pair('rewind', 'mummy', '$wrap', ...rewrap),
      ...offer('$wrap', 'mummy', ...rewrap),
    ],
  },
  {
    id: 'pay',
    rules: [
      ...offer('$pay', 'filmMummy', ...payUp),
      ...offer('$pay', 'mummy', ...cue('Use / Give: the payment with mummy')),
    ],
  },
  {
    id: 'restroom',
    spare: { chance: 0.25, setup: { flags: ['restroomOpen'] }, words: {} },
    rules: [
      pair('unlock', 'restroomDoor', '$restroom', ...unlock),
      pair('use', '$restroom', 'restroomDoor', ...unlock),
      pair('give', '$restroom', 'restroomDoor', ...unlock),
      when([flag('restroomOpen', false)], on('whatis', 'restroomDoor', ...cue('What is: restroom, before the restroom is open'))),
    ],
  },
  { id: 'food' },
  { id: 'cone' },
  { id: 'jar' },
];
