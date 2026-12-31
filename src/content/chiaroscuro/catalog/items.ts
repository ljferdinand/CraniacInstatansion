/** Every luminous relic and token an apprentice can carry. */
import type { Item } from '../../../generator/catalog.ts';
import { INV_NAME_MAX } from '../../../format/screen.ts';
import type { Rule } from '../../../format/types.ts';
import { gotIt } from '../rules.ts';
import { on, open } from '../script.ts';

const { cue, words, word } = open('things');
const nameOf = (id: string) => word('Names of things to carry', id, INV_NAME_MAX);
const item = (id: string, serves: string, w: Record<string, string>, ...rules: Rule[]): Item =>
  ({ id, name: nameOf(id), serves: [serves], words: w, rules: [gotIt(id), on('pickup', id, { take: id }, ...cue('Take: anything on this page')), ...rules] });

const seals: Item[] = [
  item('starKey', 'seal', words('Star key', ['a']), on('whatis', 'starKey', ...cue('What is: star key')), on('read', 'starKey', ...cue('Read: star key'))),
  item('waxSignet', 'seal', words('Wax signet', ['a']), on('whatis', 'waxSignet', ...cue('What is: wax signet')), on('read', 'waxSignet', ...cue('Read: wax signet'))),
];

const flames: Item[] = [
  item('sunCandle', 'flame', words('Sun candle', ['a']), on('whatis', 'sunCandle', ...cue('What is: sun candle')), on('turnon', 'sunCandle', ...cue('Kindle: sun candle'))),
  item('emberLamp', 'flame', words('Ember lamp', ['a']), on('whatis', 'emberLamp', ...cue('What is: ember lamp')), on('turnon', 'emberLamp', ...cue('Kindle: ember lamp'))),
];

const notes: Item[] = [
  item('chimeBell', 'note', words('Chime bell', ['a']), on('whatis', 'chimeBell', ...cue('What is: chime bell')), on('use', 'chimeBell', ...cue('Use: chime bell'))),
  item('reedFlute', 'note', words('Reed flute', ['a']), on('whatis', 'reedFlute', ...cue('What is: reed flute')), on('use', 'reedFlute', ...cue('Use: reed flute'))),
];

const threads: Item[] = [
  item('goldThread', 'thread', words('Gold thread', ['a']), on('whatis', 'goldThread', ...cue('What is: gold thread'))),
  item('moonSilk', 'thread', words('Moon silk', ['a']), on('whatis', 'moonSilk', ...cue('What is: moon silk'))),
];

const calms: Item[] = [
  item('camphor', 'calmMoth', words('Camphor box', ['a', 'after']), on('whatis', 'camphor', ...cue('What is: camphor box'))),
  item('lanternSilk', 'calmMoth', words('Lantern silk', ['a', 'after']), on('whatis', 'lanternSilk', ...cue('What is: lantern silk'))),
  item('tuningFork', 'calmChoir', words('Tuning fork', ['a', 'after']), on('whatis', 'tuningFork', ...cue('What is: tuning fork'))),
  item('waxSeal', 'calmChoir', words('Mute wax', ['a', 'after']), on('whatis', 'waxSeal', ...cue('What is: mute wax'))),
  item('sunShard', 'calmEclipse', words('Sun shard', ['a', 'after']), on('whatis', 'sunShard', ...cue('What is: sun shard'))),
  item('silverMirror', 'calmEclipse', words('True mirror', ['a', 'after']), on('whatis', 'silverMirror', ...cue('What is: true mirror'))),
];

const offerings: Item[] = [
  item('amberDrop', 'offering', words('Amber drop', ['a']), on('whatis', 'amberDrop', ...cue('What is: amber drop'))),
  item('incense', 'offering', words('Cedar incense', ['a']), on('whatis', 'incense', ...cue('What is: cedar incense'))),
  item('petal', 'offering', words('Moon petal', ['a']), on('whatis', 'petal', ...cue('What is: moon petal'))),
];

const hymns: Item[] = [
  item('songLeaf', 'hymn', words('Hymn leaf', ['a']), on('whatis', 'songLeaf', ...cue('What is: hymn leaf')), on('read', 'songLeaf', ...cue('Read: hymn leaf'))),
  item('glassDrop', 'hymn', words('Glass drop', ['a']), on('whatis', 'glassDrop', ...cue('What is: glass drop'))),
];

/** These only matter to another way of bringing back the morning. */
const vessels: Item[] = [
  item('dewJar', 'vessel', words('Dew jar', ['a', 'kind']), on('whatis', 'dewJar', ...cue('What is: dew jar'))),
  item('foldLantern', 'vessel', words('Paper lantern', ['a', 'kind']), on('whatis', 'foldLantern', ...cue('What is: paper lantern'))),
];
const echoes: Item[] = [
  item('whorlShell', 'echo', words('Whorled shell', ['a', 'kind']), on('whatis', 'whorlShell', ...cue('What is: whorled shell')), on('use', 'whorlShell', ...cue('Use: whorled shell'))),
  item('musicBox', 'echo', words('Music box', ['a', 'kind']), on('whatis', 'musicBox', ...cue('What is: music box')), on('open', 'musicBox', ...cue('Open: music box'))),
];

export const items: Item[] = [...vessels, ...echoes, ...seals, ...flames, ...notes, ...threads, ...calms, ...offerings, ...hymns];
