/** Everything a kid can end up carrying. */
import type { Item } from '../../../generator/catalog.ts';
import { INV_NAME_MAX } from '../../../format/screen.ts';
import { gotIt, saying } from '../rules.ts';
import { on, open } from '../script.ts';

const { cue, words, word } = open('things');
const says = saying(cue);

/** What each need wants to know about whatever meets it. */
const WORDS = {
  belt: ['a', 'fixClue', 'fixRecord', 'fixNana'],
  thaw: ['a', 'meltClue', 'meltRecord', 'meltNana'],
  aerial: ['a', 'tuneClue', 'tuneRecord', 'tuneNana'],
  pick: ['a', 'openClue', 'openRecord', 'openNana'],
  treat: ['a', 'leaveClue', 'leaveRecord', 'leaveNana'],
  spice: ['a', 'kind', 'thanks'],
  tune: ['a', 'kind', 'thanks'],
  mitt: ['a', 'kind', 'thanks'],
  summer: ['a', 'kind', 'thanks'],
  hush: ['a', 'kind', 'thanks'],
};

/** Something to carry: its name in the scripts, what it's for, and the verbs that get an answer of their own. What those don't say is up to the station. */
const item = (id: string, name: string, serves: keyof typeof WORDS, ...verbs: string[]): Item => ({
  id, name: word('Names of things to carry', id, INV_NAME_MAX), serves: [serves],
  words: words(`${name[0].toUpperCase()}${name.slice(1)}`, WORDS[serves]),
  rules: [gotIt(id), on('pickup', id, { take: id }, ...cue('Pick up: anything on this page')), ...says(id, name, 'whatis', ...verbs)],
});

export const items: Item[] = [
  // What makes a generator go round.
  item('fanBelt', 'fan belt', 'belt', 'pull'),
  item('suspenders', 'suspenders', 'belt', 'pull'),
  item('jumpRope', 'jump rope', 'belt', 'pull'),
  // What gets through a wall of ice.
  item('hairDryer', 'hair dryer', 'thaw', 'read'),
  item('saltBag', 'bag of salt', 'thaw', 'read'),
  item('icePick', 'ice pick', 'thaw', 'push'),
  // What the mainland can be heard on.
  item('coatHanger', 'coat hanger', 'aerial', 'pull'),
  item('umbrella', 'broken umbrella', 'aerial', 'open'),
  item('eggWhisk', 'egg whisk', 'aerial', 'turnon'),
  // What opens a locker that belongs to nobody.
  item('lockerKey', 'locker key', 'pick', 'read'),
  item('hairpin', 'hairpin', 'pick', 'read'),
  item('canOpener', 'can opener', 'pick', 'push'),
  // What anything would come out of a wall for.
  item('cake', 'slice of cake', 'treat', 'read'),
  item('marshmallows', 'marshmallows', 'treat', 'read'),
  item('candyBar', 'candy bar', 'treat', 'read'),
  // What the crew want.
  item('hotSauce', 'hot sauce', 'spice', 'read'),
  item('pickles', 'jar of pickles', 'spice', 'open'),
  item('toothpaste', 'toothpaste', 'spice', 'read'),
  item('musicBox', 'music box', 'tune', 'open'),
  item('kazoo', 'kazoo', 'tune', 'turnon'),
  item('mixTape', 'tape', 'tune', 'read'),
  item('sockPuppet', 'sock puppet', 'mitt', 'push'),
  item('ovenMitt', 'oven mitt', 'mitt', 'read'),
  item('teaCozy', 'tea cozy', 'mitt', 'pull'),
  item('flamingo', 'plastic flamingo', 'summer', 'read'),
  item('beachBall', 'beach ball', 'summer', 'read'),
  item('paperPalm', 'paper palm tree', 'summer', 'read'),
  item('earmuffs', 'earmuffs', 'hush', 'pull'),
  item('cottonBalls', 'cotton balls', 'hush', 'read'),
  item('pillow', 'pillow', 'hush', 'push'),
];
