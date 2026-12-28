/** What a run can need, and how each need is met. Lines are in the order badge, tape, dare. */
import type { Need } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { callHome, goUp } from '../rules.ts';
import { BOSS, PAL_IN, ego, flag, narrator, offer, pair, says, state, when } from '../script.ts';

const dark = state('gloom', 1);
/** With one kid left, nobody can win. The rules in the hall say so. */
const alone = flag('alone');

const unlocked: Step[] = [
  { lose: '$cellar' },
  { set: 'cellarOpen', to: true },
  narrator('*clunk* *clunk* *rattle* ...*creeeeak*'),
  ego('{cellar.openBadge}', '{cellar.openTape}', '{cellar.openDare}'),
  { if: [dark], then: [narrator('Cold air comes up the stairs. It smells of coal and mints. It is very dark.')] },
];

/** Whoever is behind it all gets a good look at them. */
export const meeting: Step[] = [
  { lose: '$light' },
  { state: 'lightHook', to: 1 },
  { state: 'gloom', to: 2 },
  { place: '$boss', room: 'cellar', at: BOSS },
  { place: 'palIn', room: 'cellar', at: PAL_IN },
  ego('{light.hangBadge}', '{light.hangTape}', '{light.hangDare}'),
  { wait: 60 },
  says('$boss', '{boss.hello}'),
  says('palIn', "It gives the ORDERS! They all just DO what it says! Make it STOP!"),
  ego('{boss.seenBadge}', '{boss.seenTape}', '{boss.seenDare}'),
];

const opened: Step[] = [
  { lose: '$loosen' },
  { state: 'guestDoor', to: 2 },
  ego('{loosen.oilBadge}', '{loosen.oilTape}', '{loosen.oilDare}'),
  narrator('One pushes. One pulls. *skreeeeEEEEE*'),
  { hide: 'palIn' },
  { place: 'pal', room: 'cellar', at: { x: 256, y: 112, face: 'W' } },
  { set: 'palFree', to: true },
  says('pal', "I'm OUT! ...Do you have any idea how many MINTS there are in there?"),
  {
    if: [flag('bossMuted')],
    then: goUp,
    else: [
      { walk: 'pal', to: { x: 232, y: 112 } },
      says('$boss', '{boss.sit}'),
      { walk: 'pal', to: { x: 256, y: 112 } },
      says('pal', "...See? I SAT. I didn't even want to! I can't get past it until it shuts UP!"),
    ],
  },
];

const plugged: Step[] = [
  { lose: '$cord' },
  { state: 'phone', to: 1 },
  ego('{cord.fixBadge}', '{cord.fixTape}', '{cord.fixDare}'),
  { if: [flag('palUp')], then: [says('pal', 'Is that... is that a DIAL TONE? MOVE!'), ...callHome], else: [ego("The phone works. Now for whoever wants to use it.")] },
];

const twoHands = ego('It takes somebody at each end to hold it. ...There used to be somebody.');

/** How each of them is shut up is up to the twist. This is what they all have in common. */
export const shutUp = (goal: string): Step[] => [
  { lose: `$${goal}` },
  ego(`{${goal}.doBadge}`, `{${goal}.doTape}`, `{${goal}.doDare}`),
  says('$boss', `{${goal}.last}`),
  { wait: 90 },
  { set: 'bossMuted', to: true },
  narrator('The whole house lets out a breath. Upstairs, somebody drops a spoon.'),
  ego(`{${goal}.after}`),
  { if: [flag('palFree')], then: goUp, else: [says('palIn', "It stopped! It STOPPED! ...I'm still in here, you know!")] },
];

const mute = (goal: string): Need => ({
  id: goal,
  rules: [
    ...['use', 'give'].map((verb) => when([alone], pair(verb, `$${goal}`, '$boss', says('$boss', '{boss.sit}'), ego("I... I sat down. There's nobody here to tell me not to listen.")))),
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
    spare: { chance: 0.2, setup: { states: { gloom: 2, lightHook: 1 } }, words: { thanks: 'Somebody should turn that cellar light off. Not me.' } },
    rules: [
      ...offer('$light', 'gloom', ...meeting),
      ...offer('$light', 'lightHook', ...meeting),
    ],
  },
  {
    id: 'cord',
    rules: [
      when([alone], pair('fix', 'phone', '$cord', twoHands)),
      ...['use', 'give'].map((verb) => when([alone], pair(verb, '$cord', 'phone', twoHands))),
      pair('fix', 'phone', '$cord', ...plugged),
      ...offer('$cord', 'phone', ...plugged),
    ],
  },
  {
    id: 'loosen',
    rules: [
      when([alone], pair('fix', 'guestDoor', '$loosen', ego('It takes one to push and one to pull. I can only do the one.'))),
      ...['use', 'give'].map((verb) => when([alone], pair(verb, '$loosen', 'guestDoor', ego('It takes one to push and one to pull. I can only do the one.')))),
      ...offer('$loosen', 'guestDoor', ...opened),
      ...offer('$loosen', 'palIn', says('palIn', 'Not ME! The HINGES!')),
    ],
  },
  mute('muteHam'), mute('muteMachine'), mute('muteChess'),
  { id: 'chime' }, { id: 'quiet' }, { id: 'nap' }, { id: 'disguise' },
];
