/** Everything a kid can end up carrying. */
import type { Item } from '../../../generator/catalog.ts';
import { INV_NAME_MAX } from '../../../format/screen.ts';
import type { Rule } from '../../../format/types.ts';
import { on, open } from '../script.ts';
import { gotIt } from '../rules.ts';

const { cue, words, word } = open('things');
const nameOf = (id: string) => word('Names of things to carry', id, INV_NAME_MAX);

/** Something to carry. What `rules` don't say is up to the house. */
const item = (id: string, serves: string, words: Record<string, string>, ...rules: Rule[]): Item => ({ id, name: nameOf(id), serves: [serves], words, rules: [gotIt(id), on('pickup', id, { take: id }, ...cue('Pick up: anything on this page')), ...rules] });

// ---- What opens the cellar ----

const keys: Item[] = [
  item('cellarKey', 'cellar', words('Cellar key', ['a', 'openBadge', 'openTape', 'openDare']),
  on('whatis', 'cellarKey', ...cue('What is: cellar key')),
  on('read', 'cellarKey', ...cue('Read: cellar key'))),
  item('skeletonKey', 'cellar', words('Skeleton key', ['a', 'openBadge', 'openTape', 'openDare']),
  on('whatis', 'skeletonKey', ...cue('What is: skeleton key')),
  on('read', 'skeletonKey', ...cue('Read: skeleton key'))),
  item('hatpin', 'cellar', words('Hatpin', ['a', 'openBadge', 'openTape', 'openDare']),
  on('whatis', 'hatpin', ...cue('What is: hatpin')),
  on('use', 'hatpin', ...cue('Use: hatpin'))),
];

// ---- What lights it ----

const lights: Item[] = [
  item('flashlight', 'light', words('Flashlight', ['a', 'hangBadge', 'hangTape', 'hangDare', 'thanks']),
  on('whatis', 'flashlight', ...cue('What is: flashlight')),
  on('read', 'flashlight', ...cue('Read: flashlight')),
  on('turnon', 'flashlight', ...cue('Turn on: flashlight'))),
  item('lantern', 'light', words('Lantern', ['a', 'hangBadge', 'hangTape', 'hangDare', 'thanks']),
  on('whatis', 'lantern', ...cue('What is: lantern')),
  on('read', 'lantern', ...cue('Read: lantern')),
  on('turnon', 'lantern', ...cue('Turn on: lantern'))),
  item('nightLight', 'light', words('Night-light', ['a', 'hangBadge', 'hangTape', 'hangDare', 'thanks']),
  on('whatis', 'nightLight', ...cue('What is: night-light')),
  on('read', 'nightLight', ...cue('Read: night-light')),
  on('turnon', 'nightLight', ...cue('Turn on: night-light'))),
];

// ---- What carries a voice ----

const cords: Item[] = [
  item('stringLights', 'cord', words('String of lights', ['a', 'long', 'fixBadge', 'fixTape', 'fixDare']),
  on('whatis', 'stringLights', ...cue('What is: string of lights')),
  on('read', 'stringLights', ...cue('Read: string of lights')),
  on('turnon', 'stringLights', ...cue('Turn on: string of lights'))),
  item('pianoWire', 'cord', words('Piano wire', ['a', 'long', 'fixBadge', 'fixTape', 'fixDare']),
  on('whatis', 'pianoWire', ...cue('What is: piano wire')),
  on('push', 'pianoWire', ...cue('Push: piano wire'))),
  item('tinsel', 'cord', words('Tinsel', ['a', 'long', 'fixBadge', 'fixTape', 'fixDare']),
  on('whatis', 'tinsel', ...cue('What is: tinsel')),
  on('open', 'tinsel', ...cue('Open: tinsel'))),
];

// ---- What gets a stuck door moving ----

const slippery: Item[] = [
  item('oilCan', 'loosen', words('Oil can', ['a', 'oilBadge', 'oilTape', 'oilDare']),
  on('whatis', 'oilCan', ...cue('What is: oil can')),
  on('read', 'oilCan', ...cue('Read: oil can'))),
  item('butter', 'loosen', words('Stick of butter', ['a', 'oilBadge', 'oilTape', 'oilDare']),
  on('whatis', 'butter', ...cue('What is: stick of butter')),
  on('read', 'butter', ...cue('Read: stick of butter'))),
  item('hairTonic', 'loosen', words('Hair tonic', ['a', 'oilBadge', 'oilTape', 'oilDare']),
  on('whatis', 'hairTonic', ...cue('What is: hair tonic')),
  on('read', 'hairTonic', ...cue('Read: hair tonic')),
  on('use', 'hairTonic', ...cue('Use: hair tonic'))),
];

// ---- What shuts up whoever is behind it all ----

const muzzles: Item[] = [
  item('mustard', 'muteHam', words('Jar of mustard', ['a', 'doBadge', 'doTape', 'doDare', 'last', 'after']),
  on('whatis', 'mustard', ...cue('What is: jar of mustard')),
  on('read', 'mustard', ...cue('Read: jar of mustard'))),
  item('apple', 'muteHam', words('Apple', ['a', 'doBadge', 'doTape', 'doDare', 'last', 'after']),
  on('whatis', 'apple', ...cue('What is: apple'))),
  item('woodenNickel', 'muteMachine', words('Wooden nickel', ['a', 'doBadge', 'doTape', 'doDare', 'last', 'after']),
  on('whatis', 'woodenNickel', ...cue('What is: wooden nickel')),
  on('read', 'woodenNickel', ...cue('Read: wooden nickel'))),
  item('orderSign', 'muteMachine', words('Cardboard sign', ['a', 'doBadge', 'doTape', 'doDare', 'last', 'after']),
  on('whatis', 'orderSign', ...cue('What is: cardboard sign')),
  on('read', 'orderSign', ...cue('Read: cardboard sign'))),
  item('checker', 'muteChess', words('Red checker', ['a', 'doBadge', 'doTape', 'doDare', 'last', 'after']),
  on('whatis', 'checker', ...cue('What is: red checker'))),
  item('domino', 'muteChess', words('Domino', ['a', 'doBadge', 'doTape', 'doDare', 'last', 'after']),
  on('whatis', 'domino', ...cue('What is: domino')),
  on('push', 'domino', ...cue('Push: domino'))),
];

// ---- What the family wants ----

const bells: Item[] = [
  item('bikeBell', 'chime', words('Bicycle bell', ['a', 'ring', 'kind', 'love']),
    on('whatis', 'bikeBell', ...cue('What is: bicycle bell')), on('push', 'bikeBell', ...cue('Push: bicycle bell')), on('use', 'bikeBell', ...cue('Use: bicycle bell'))),
  item('dinnerBell', 'chime', words('Dinner bell', ['a', 'ring', 'kind', 'love']),
    on('whatis', 'dinnerBell', ...cue('What is: dinner bell')), on('use', 'dinnerBell', ...cue('Use: dinner bell'))),
  item('cowbell', 'chime', words('Cowbell', ['a', 'ring', 'kind', 'love']),
    on('whatis', 'cowbell', ...cue('What is: cowbell')), on('use', 'cowbell', ...cue('Use: cowbell')), on('push', 'cowbell', ...cue('Push: cowbell'))),
];

const hushes: Item[] = [
  item('earmuffs', 'quiet', words('Earmuffs', ['a', 'thanks', 'kind']),
    on('whatis', 'earmuffs', ...cue('What is: earmuffs'))),
  item('cottonBalls', 'quiet', words('Cotton balls', ['a', 'thanks', 'kind']),
    on('whatis', 'cottonBalls', ...cue('What is: cotton balls')),
    on('open', 'cottonBalls', ...cue('Open: cotton balls'))),
  item('teaCozy', 'quiet', words('Tea cozy', ['a', 'thanks', 'kind']),
    on('whatis', 'teaCozy', ...cue('What is: tea cozy')),
    on('use', 'teaCozy', ...cue('Use: tea cozy'))),
];

const naps: Item[] = [
  item('warmMilk', 'nap', words('Warm milk', ['a', 'how', 'kind']),
    on('whatis', 'warmMilk', ...cue('What is: warm milk'))),
  item('cocoa', 'nap', words('Mug of cocoa', ['a', 'how', 'kind']),
    on('whatis', 'cocoa', ...cue('What is: mug of cocoa')),
    on('read', 'cocoa', ...cue('Read: mug of cocoa'))),
  item('houseRules', 'nap', words('Volume of rules', ['a', 'how', 'kind']),
    on('whatis', 'houseRules', ...cue('What is: volume of rules')),
    on('read', 'houseRules', ...cue('Read: volume of rules')),
    on('open', 'houseRules', ...cue('Open: volume of rules'))),
];

const disguises: Item[] = [
  item('jokeGlasses', 'disguise', words('Joke glasses', ['a', 'kind', 'love', 'worn']),
    on('whatis', 'jokeGlasses', ...cue('What is: joke glasses')),
    on('use', 'jokeGlasses', ...cue('Use: joke glasses'))),
  item('flowerpot', 'disguise', words('Flowerpot', ['a', 'kind', 'love', 'worn']),
    on('whatis', 'flowerpot', ...cue('What is: flowerpot')),
    on('use', 'flowerpot', ...cue('Use: flowerpot'))),
  item('paperBag', 'disguise', words('Paper bag', ['a', 'kind', 'love', 'worn']),
    on('whatis', 'paperBag', ...cue('What is: paper bag')),
    on('read', 'paperBag', ...cue('Read: paper bag'))),
];

export const items: Item[] = [...keys, ...lights, ...cords, ...slippery, ...muzzles, ...bells, ...hushes, ...naps, ...disguises];
