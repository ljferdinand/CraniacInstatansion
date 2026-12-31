/**
 * What people say that depends on the night: who is there, what they've seen, what they're wearing and how they're getting along.
 *
 * The lines are in script/talk.txt. Every one is a piece on its own, and any opener has to make sense before any point, and any kicker after it. Clues that a night can't be
 * won without don't belong here: those are in the rules, where they're said every time.
 */
import type { Dialog } from '../../../generator/catalog.ts';
import type { Fact, Talk } from '../../../format/types.ts';
import { always, missed, once } from '../../dialog.ts';
import { KIDS, type Kid, at, flag, lost, state, open } from '../script.ts';

const { reactions } = open('talk');

const talks: Talk[] = [
  // The first minute of the night.
  always('firstLook'), always('whereFrom'), always('thePlan'),
  // Looking at the mummy, for the first time and after that.
  { id: 'seeMummy', parts: [{ id: 'opener' }, { id: 'point', again: true }, { id: 'kicker' }] },
  // Kids and each other. `chat` is what they say when looked at, and `comeback` when heckled.
  always('sizeUp'), always('chat', 'opener'), always('jab'), always('comeback'),
  // Walking in somewhere, and whoever was there already.
  once('arrive', 'point'), once('greet', 'point'),
  // A friend who saw that.
  once('aside', 'point'),
  // Grown-ups: something they noticed, and what they say when nobody needs anything from them.
  once('notice', 'point'), always('small'),
  // Things that don't work.
  always('noPickup'), always('noUse'), always('noOpen'), always('noGive'), always('boo'),
  // The last word.
  always('lookBack'),
  // Whoever won it, and then a friend: how they get along by now, and how close it came.
  always('lastWord'), once('partWays', 'bond', 'scare'),
];

const caught = (k: Kid) => `caught${k[0].toUpperCase()}${k.slice(1)}`;
const lectured = (k: Kid) => `lectured${k[0].toUpperCase()}${k.slice(1)}`;

/** The first one on this list that somebody has only just found out is the one they talk about. */
const facts: Fact[] = [
  ...KIDS.map((k): Fact => ({ id: missed(k), when: [flag(lost(k))] })),
  { id: 'sawSeven', when: [flag('sevenRunning')], in: 'here' },
  { id: 'sawRuin', when: [flag('ruined')], in: 'here' },
  { id: 'wentHome', when: [state('screen', 2)] },
  { id: 'showtime', when: [state('beam', 1)] },
  { id: 'gotWrapped', when: [flag('wrapped')], in: 'lot' },
  { id: 'crumbCame', when: [at('crumbOut', 'lot')], in: 'lot' },
  ...KIDS.map((k): Fact => ({ id: caught(k), when: [flag(lectured(k))], in: 'lot' })),
  { id: 'reelBack', when: [flag('gotReel')], in: 'here' },
  { id: 'clerkHappy', when: [flag('clerkFed')], in: 'snackBar' },
  { id: 'usherHappy', when: [flag('raccoonFed')], in: 'behind' },
  { id: 'speakerWorks', when: [state('deadSpeaker', 1)], in: 'lot' },
  { id: 'stallCalm', when: [flag('gotRoll')], in: 'restroom' },
  { id: 'clownDone', when: [flag('clownSpat')], in: 'playground' },
  { id: 'phoneHit', when: [flag('gotQuarter')], in: 'gate' },
  { id: 'bugsCaught', when: [flag('caught')], in: 'here' },
  { id: 'reelLoaded', when: [state('reelOn', 1)], in: 'booth' },
  { id: 'lampLit', when: [state('lamp', 1)], in: 'booth' },
  { id: 'powerUp', when: [state('breakers', 1), state('fuseSocket', 1)], in: 'behind' },
  { id: 'lampDead', when: [state('lamp', 0)], in: 'booth' },
  { id: 'socketEmpty', when: [state('breakers', 1), state('fuseSocket', 0)], in: 'behind' },
  { id: 'reelGone', when: [state('reelOn', 0)], in: 'booth' },
];

export const dialog: Dialog = {
  talks, facts, aside: 'aside',
  pieces: [...open('extras').reactions('The last word'), ...reactions()],
};
