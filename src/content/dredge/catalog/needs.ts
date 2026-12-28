/** What a run can need, and how each need is met. */
import type { Need } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { callHome, goUp } from '../rules.ts';
import { BOSS, PAL_IN, flag, offer, pair, state, open, when } from '../script.ts';

const { cue, words } = open('story');

const dark = state('gloom', 1);
/** With one kid left, nobody can win. The rules in the hall say so. */
const alone = flag('alone');

const unlocked: Step[] = [
  { lose: '$cellar' },
  { set: 'cellarOpen', to: true },
  ...cue('Opening the cellar'),
  { if: [dark], then: cue('Opening the cellar', 2) },
];

/** Whoever is behind it all gets a good look at them. */
export const meeting: Step[] = [
  { lose: '$light' },
  { state: 'lightHook', to: 1 },
  { state: 'gloom', to: 2 },
  { place: '$boss', room: 'cellar', at: BOSS },
  { place: 'palIn', room: 'cellar', at: PAL_IN },
  ...cue('Hanging the light'),
  { wait: 60 },
  ...cue('Hanging the light', 2),
];

const opened: Step[] = [
  { lose: '$loosen' },
  { state: 'guestDoor', to: 2 },
  ...cue('Freeing the friend'),
  { hide: 'palIn' },
  { place: 'pal', room: 'cellar', at: { x: 256, y: 112, face: 'W' } },
  { set: 'palFree', to: true },
  ...cue('Freeing the friend', 2),
  {
    if: [flag('bossMuted')],
    then: goUp,
    else: [
      { walk: 'pal', to: { x: 232, y: 112 } },
      ...cue('Freeing the friend', 3),
      { walk: 'pal', to: { x: 256, y: 112 } },
      ...cue('Freeing the friend', 4),
    ],
  },
];

const plugged: Step[] = [
  { lose: '$cord' },
  { state: 'phone', to: 1 },
  ...cue('Mending the telephone'),
  { if: [flag('palUp')], then: [...cue('Mending the telephone', 2), ...callHome], else: cue('Mending the telephone', 3) },
];

const twoHands = cue('The cord, with only one kid left');

/** How each of them is shut up is up to the twist. This is what they all have in common. */
export const shutUp = (goal: string): Step[] => [
  { lose: `$${goal}` },
  ...cue('Shutting up the boss', 1, { blanks: { goal } }),
  { wait: 90 },
  { set: 'bossMuted', to: true },
  ...cue('Shutting up the boss', 2, { blanks: { goal } }),
  { if: [flag('palFree')], then: goUp, else: cue('Shutting up the boss', 3) },
];

const mute = (goal: string): Need => ({
  id: goal,
  rules: [
    ...['use', 'give'].map((verb) => when([alone], pair(verb, `$${goal}`, '$boss', ...cue('Use / Give: what the boss hates, once only one kid is left')))),
    ...offer(`$${goal}`, '$boss', ...shutUp(goal)),
  ],
});

export const needs: Need[] = [
  {
    id: 'cellar',
    spare: { chance: 0.2, setup: { flags: ['cellarOpen'] }, words: {} },
    rules: [pair('unlock', 'cellarDoor', '$cellar', ...unlocked), ...offer('$cellar', 'cellarDoor', ...unlocked)],
  },
  {
    id: 'light',
    spare: { chance: 0.2, setup: { states: { gloom: 2, lightHook: 1 } }, words: words('When there is light already', ['thanks']) },
    rules: [
      ...offer('$light', 'gloom', ...meeting),
      ...offer('$light', 'lightHook', ...meeting),
    ],
  },
  {
    id: 'cord',
    rules: [
      when([alone], pair('fix', 'phone', '$cord', ...twoHands)),
      ...['use', 'give'].map((verb) => when([alone], pair(verb, '$cord', 'phone', ...twoHands))),
      pair('fix', 'phone', '$cord', ...plugged),
      ...offer('$cord', 'phone', ...plugged),
    ],
  },
  {
    id: 'loosen',
    rules: [
      when([alone], pair('fix', 'guestDoor', '$loosen', ...cue('Fix: guest room door with the slippery thing, once only one kid is left'))),
      ...['use', 'give'].map((verb) => when([alone], pair(verb, '$loosen', 'guestDoor', ...cue('Use / Give: the slippery thing with guest room door, once only one kid is left')))),
      ...offer('$loosen', 'guestDoor', ...opened),
      ...offer('$loosen', 'palIn', ...cue('Use / Give: the slippery thing with the friend, locked in')),
    ],
  },
  mute('muteHam'), mute('muteMachine'), mute('muteChess'),
  { id: 'chime' }, { id: 'quiet' }, { id: 'nap' }, { id: 'disguise' },
];
