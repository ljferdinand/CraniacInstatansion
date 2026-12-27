/** What a run can need, and how each need is met. Lines are in the order roxy, gus, dee. */
import type { Need } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { ego, flag, narrator, offer, on, pair, says, state, when } from '../script.ts';
import { mummyGoesHome } from '../rules.ts';

const rewrap: Step[] = [
  ego('{wrap.wrapRoxy}', '{wrap.wrapGus}', '{wrap.wrapDee}'),
  { lose: '$wrap' },
  { set: 'wrapped', to: true },
  { wait: 40 },
  says('mummy', '{wrap.ahh}'),
  {
    if: [state('screen', 0)],
    then: [says('mummy', "But I can't go home to a dark screen. Somebody get my picture back on.")],
    else: mummyGoesHome,
  },
];

const payUp: Step[] = [
  ego('{pay.payRoxy}', '{pay.payGus}', '{pay.payDee}'),
  { lose: '$pay' },
  says('filmMummy', '{pay.ahh}'),
  says('filmMummy', '{pay.never}'),
  { hide: 'filmMummy' },
  { state: 'sarcophagus', to: 1 },
  { set: 'settled', to: true },
  { wait: 40 },
  ego("He's down. Now, how do I get out of a movie?", 'Night, buddy. ...Hey, how do I get out?', 'Good. Now somebody out there has to get me back.'),
];

const plugFuse: Step[] = [
  { lose: '$power' },
  { state: 'fuseSocket', to: 1 },
  narrator('*FZZT* ...hummmmmm.'),
  ego('Power to the booth! I have always wanted to say that.', 'I did electricity!', 'Snug. The projection booth has power.'),
];
const noFuse = state('fuseSocket', 0);

const unlock: Step[] = [
  { lose: '$restroom' },
  { set: 'restroomOpen', to: true },
  narrator('*clunk*'),
  ego('And we are in. Lucky us.', 'Sweet freedom!', "One use only. I'll wedge it open."),
];

export const needs: Need[] = [
  {
    id: 'reel',
    rules: [
      pair('use', '$reel', 'projector', { lose: '$reel' }, { state: 'reelOn', to: 1 },
        ego('Over, under, through the gate. I have read about this.', 'I just kept looping it until it stopped falling off.', "Threaded. It's only a sewing machine for light.")),
    ],
  },
  {
    id: 'light',
    spare: {
      chance: 0.2, setup: { states: { lamp: 1 } },
      words: {
        liveRoxy: 'It lives! Somebody was in there the whole time!', liveGus: "It's going! It's going!", liveDee: 'There she goes. They built them right in 1951.',
        on: 'Beautifully.', thanks: 'And the bulb never even flickered.',
      },
    },
    rules: [
      pair('use', '$light', 'projector', { lose: '$light' }, { state: 'lamp', to: 1 }, ego('{light.fitRoxy}', '{light.fitGus}', '{light.fitDee}')),
    ],
  },
  {
    id: 'power',
    spare: { chance: 0.4, setup: { states: { fuseSocket: 1 } }, words: {} },
    rules: [
      when([state('breakers', 0)], on('open', 'breakers', { state: 'breakers', to: 1 },
        { if: [noFuse], then: [ego('P for playground, B for booth. The booth is missing a fuse.')], else: [ego('P for playground, B for booth. Both humming.')] })),
      pair('use', '$power', 'fuseSocket', ...plugFuse),
      pair('give', '$power', 'fuseSocket', ...plugFuse),
      when([noFuse], on('whatis', 'fuseSocket', ego('An empty socket marked B, for booth. A fuse goes there.', 'An empty hole marked B. It wants a doodad.', 'No fuse for the booth. A big car fuse would fit.'))),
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
      ...offer('$pay', 'mummy', says('mummy', '{pay.later}')),
    ],
  },
  {
    id: 'restroom',
    spare: { chance: 0.25, setup: { flags: ['restroomOpen'] }, words: {} },
    rules: [
      pair('unlock', 'restroomDoor', '$restroom', ...unlock),
      pair('use', '$restroom', 'restroomDoor', ...unlock),
      pair('give', '$restroom', 'restroomDoor', ...unlock),
      when([flag('restroomOpen', false)], on('whatis', 'restroomDoor', ego('The restroom. The door takes tokens.'))),
    ],
  },
  { id: 'food' },
  { id: 'cone' },
  { id: 'jar' },
];
