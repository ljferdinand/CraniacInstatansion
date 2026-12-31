/** Everything a kid can end up carrying. */
import type { Item } from '../../../generator/catalog.ts';
import { INV_NAME_MAX } from '../../../format/screen.ts';
import { gotIt, saying } from '../rules.ts';
import { on, open } from '../script.ts';

const { cue, words, word } = open('things');
const says = saying(cue);

/** What each need wants to know about whatever meets it. */
const WORDS = {
  gate: ['a', 'openDoubt', 'openShell', 'openDeal'],
  crossing: ['a', 'crossDoubt', 'crossShell', 'crossDeal'],
  beacon: ['a', 'lightDoubt', 'lightShell', 'lightDeal', 'thanks'],
  patch: ['a', 'fixDoubt', 'fixShell', 'fixDeal'],
  payUp: ['a', 'doDoubt', 'doShell', 'doDeal', 'last', 'after'],
  keepBusy: ['a', 'doDoubt', 'doShell', 'doDeal', 'last', 'after'],
  newHome: ['a', 'doDoubt', 'doShell', 'doDeal', 'last', 'after'],
  answer: ['a', 'doDoubt', 'doShell', 'doDeal', 'last', 'after'],
  letAshore: ['a', 'doDoubt', 'doShell', 'doDeal', 'last', 'after'],
  keepWarm: ['a', 'doDoubt', 'doShell', 'doDeal', 'last', 'after'],
  flavor: ['a', 'kind', 'thanks'],
  waves: ['a', 'kind', 'thanks'],
  wobble: ['a', 'kind', 'thanks'],
  air: ['a', 'kind', 'thanks'],
};

/** Something to carry: its name in the scripts, what it's for, and the verbs that get an answer of their own. What those don't say is up to the town. */
const item = (id: string, name: string, serves: keyof typeof WORDS, ...verbs: string[]): Item => ({
  id, name: word('Names of things to carry', id, INV_NAME_MAX), serves: [serves],
  words: words(`${name[0].toUpperCase()}${name.slice(1)}`, WORDS[serves]),
  rules: [gotIt(id), on('pickup', id, { take: id }, ...cue('Pick up: anything on this page')), ...says(id, name, 'whatis', ...verbs)],
});

export const items: Item[] = [
  // What opens the harbor gate.
  item('gateKey', 'harbor key', 'gate', 'read'),
  item('boltCutters', 'bolt cutters', 'gate', 'read'),
  item('fishHook', 'big fish hook', 'gate', 'use'),
  // What gets anybody across the mud.
  item('snowshoes', 'snowshoes', 'crossing', 'use', 'read'),
  item('rackets', 'tennis rackets', 'crossing', 'use'),
  item('bakingTrays', 'baking trays', 'crossing', 'read'),
  // What the sea can find its way home by.
  item('bigBulb', 'giant light bulb', 'beacon', 'read', 'turnon'),
  item('glowworms', 'jar of glowworms', 'beacon', 'read', 'open'),
  item('candles', 'birthday candles', 'beacon', 'read', 'turnon'),
  // What keeps water out of a ferry.
  item('bigCork', 'giant cork', 'patch', 'read'),
  item('gum', 'pack of gum', 'patch', 'read', 'open use'),
  item('bathMat', 'rubber bath mat', 'patch', 'read'),
  // What makes somebody let go of a sea.
  item('paidStamp', 'PAID stamp', 'payUp', 'read', 'use'),
  item('coupon', 'coupon', 'payUp', 'read'),
  item('yarn', 'ball of yarn', 'keepBusy', 'pull', 'push'),
  item('jigsaw', 'jigsaw puzzle', 'keepBusy', 'read', 'open'),
  item('teapot', 'teapot', 'newHome', 'open'),
  item('birdhouse', 'birdhouse', 'newHome', 'read'),
  // What the town never got around to.
  item('postcard', 'postcard', 'answer', 'read'),
  item('newspaper', 'newspaper', 'answer', 'read', 'open'),
  item('hallPass', 'hall pass', 'letAshore', 'read'),
  item('ticketPunch', 'ticket punch', 'letAshore', 'use push'),
  item('woolHat', 'wool hat', 'keepWarm', 'use'),
  item('waterBottle', 'hot-water bottle', 'keepWarm', 'open'),
  // What the neighbors want.
  item('rubberLobster', 'rubber lobster', 'flavor', 'push'),
  item('oldBoot', 'old boot', 'flavor', 'use', 'open'),
  item('tankCastle', 'aquarium castle', 'flavor', 'open'),
  item('conch', 'big seashell', 'waves', 'use'),
  item('whaleRecord', 'whale record', 'waves', 'read'),
  item('radio', 'broken radio', 'waves', 'turnon use', 'fix'),
  item('pogoStick', 'pogo stick', 'wobble', 'use'),
  item('skateboard', 'skateboard', 'wobble', 'use'),
  item('wobblyStool', 'wobbly stool', 'wobble', 'use', 'fix'),
  item('bikePump', 'bicycle pump', 'air', 'use push'),
  item('balloon', 'balloon', 'air', 'read'),
  item('bellows', 'bellows', 'air', 'use push'),
];
