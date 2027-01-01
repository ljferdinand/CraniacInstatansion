/** Everything a kid can end up carrying. */
import type { Item } from '../../../generator/catalog.ts';
import { INV_NAME_MAX } from '../../../format/screen.ts';
import { gotIt, saying } from '../rules.ts';
import { on, open } from '../script.ts';

const { cue, words, word } = open('things');
const says = saying(cue);

const TWIST = ['a', 'doHope', 'doFear', 'doPip', 'last', 'after'];
/** What each need wants to know about whatever meets it. */
const WORDS = {
  pass: ['a', 'openHope', 'openFear', 'openPip'],
  plug: ['a', 'plugHope', 'plugFear', 'plugPip'],
  reason: ['a', 'giveHope', 'giveFear', 'givePip', 'last', 'after'],
  honestNo: TWIST,
  enough: TWIST,
  company: TWIST,
  realFood: ['a', 'thanks'],
  goodNews: ['a', 'thanks'],
  marker: ['a', 'thanks', 'mark'],
  snack: ['a', 'thanks'],
  fetch: ['a', 'thanks', 'power'],
};

/** Something to carry: its name in the scripts, what it's for, and the verbs that get an answer of their own. */
const item = (id: string, name: string, serves: keyof typeof WORDS, ...verbs: string[]): Item => ({
  id, name: word('Names of things to carry', id, INV_NAME_MAX), serves: [serves],
  words: words(`${name[0].toUpperCase()}${name.slice(1)}`, WORDS[serves]),
  rules: [gotIt(id), on('pickup', id, { take: id }, ...cue('Pick up: anything on this page')), ...says(id, name, 'whatis', ...verbs)],
});

export const items: Item[] = [
  // What gets anybody past the gate: looking like you belong, or lunch.
  item('hoodie', 'company hoodie', 'pass', 'read'),
  item('lanyard', 'lanyard', 'pass', 'read'),
  item('pizzaBox', 'pizza box', 'pass', 'open', 'read'),
  // What gets 1987 into a wall from 2026.
  item('dongles', 'chain of dongles', 'plug', 'pull'),
  item('adapter', 'world adapter', 'plug', 'push'),
  item('extCord', 'extension cord', 'plug', 'pull'),
  // What one person made, for one other person.
  item('letter', 'letter', 'reason', 'read'),
  item('crane', 'paper crane', 'reason', 'read'),
  item('mixtape', 'mixtape', 'reason', 'read', 'push'),
  // What whatever is in the cradle never had.
  item('redPen', 'red pen', 'honestNo', 'push'),
  item('oneStar', 'one-star review', 'honestNo', 'read'),
  item('eggTimer', 'egg timer', 'enough', 'read'),
  item('whistle', 'whistle', 'enough', 'push'),
  item('nightLight', 'night light', 'company', 'turnon'),
  item('storybook', 'storybook', 'company', 'read', 'open'),
  // What everybody else could do with.
  item('hotDog', 'hot dog', 'realFood', 'pull'),
  item('grilledCheese', 'grilled cheese', 'realFood', 'pull'),
  item('peach', 'peach', 'realFood', 'push'),
  item('ozoneStory', 'news clipping', 'goodNews', 'read'),
  item('birthCard', 'birth card', 'goodNews', 'read'),
  item('seedling', 'tomato seedling', 'goodNews', 'read'),
  item('fatMarker', 'fat marker', 'marker', 'read'),
  item('sprayPaint', 'spray paint', 'marker', 'read'),
  item('lipstick', 'lipstick', 'marker', 'pull'),
  item('popcorn', 'popcorn', 'snack', 'read'),
  item('oldCandy', 'old candy', 'snack', 'read'),
  item('rootBeer', 'root beer', 'snack', 'read'),
  item('tennisBall', 'tennis ball', 'fetch', 'push'),
  item('squeakyBone', 'squeaky bone', 'fetch', 'push'),
  item('stick', 'real stick', 'fetch', 'push'),
];
