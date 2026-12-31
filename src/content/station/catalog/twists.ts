/** Who is one too many, what everybody drinks, wears and sleeps with, what sort of thing it is, and what sort of night. A run has one of each. */
import type { Twist } from '../../../generator/catalog.ts';
import type { Rule } from '../../../format/types.ts';
import { CREW, type Crew, on, open } from '../script.ts';

const { words } = open('people');
const extra = open('extras');

// ---- Whoever it is ----

const TITLES: Record<Crew, string> = { auger: 'Mr. Auger', cookie: 'Cookie', bly: 'Commander Bly', vesper: 'Dr. Vesper', sparks: 'Sparks', gasket: 'Gasket' };
/** Its id is its actor's. What gives it away is whatever that person happens to drink, wear and sleep with tonight. */
const theOne = (id: Crew): Twist => ({
  id, kind: 'extra', goals: [], rules: [],
  words: { ...words(`The extra one is ${TITLES[id]}`, ['caught', 'end']), drink: `{habits.${id}Drink}`, mitt: `{habits.${id}Mitt}`, bed: `{habits.${id}Bed}` },
});

const DRINKS = Object.values(words('What people drink', ['cocoa', 'tea', 'coffee']));
const MITTS = Object.values(words('What color their mittens are', ['red', 'green', 'yellow']));
const BEDS = Object.values(words('What people sleep with', ['bear', 'torch', 'harp']));
/** No two people have the same three, and no one clue ever settles it. */
const SETS = [[0, 0, 0], [0, 1, 1], [1, 1, 2], [1, 2, 0], [2, 2, 1], [2, 0, 2]];
/** Who has which set tonight. */
const habits = (id: string, order: number[]): Twist => ({
  id, kind: 'habits', goals: [], rules: [],
  words: Object.fromEntries(CREW.flatMap((who, i) => {
    const [drink, mitt, bed] = SETS[order[i]];
    return [[`${who}Drink`, DRINKS[drink]], [`${who}Mitt`, MITTS[mitt]], [`${who}Bed`, BEDS[bed]]];
  })),
});

// ---- Whatever it is ----

const sort = (id: string, title: string, nice: boolean): Twist => ({
  id, kind: 'nature', goals: ['treat'], rules: [], words: words(title, ['sort', 'nest', 'verdict', 'parting', 'after']),
  ...(nice ? { opening: [{ set: 'isNice', to: true }] } : {}),
});
export const MEAN = ['hungry', 'collector'];
export const NICE = ['homesick', 'helper'];

/** Something that is on tonight. It changes what people talk about, and nothing that anybody needs. */
const occasion = (id: string, title: string, ...rules: Rule[]): Twist => ({
  id, kind: 'occasion', goals: [], rules, words: extra.words(title, ['a', 'end']), opening: extra.cue(`The opening, ${title}`), pieces: extra.reactions(title),
});

export const twists: Twist[] = [
  ...CREW.map(theOne),
  habits('habitsA', [0, 1, 2, 3, 4, 5]), habits('habitsB', [3, 0, 5, 1, 2, 4]), habits('habitsC', [5, 4, 1, 2, 0, 3]),
  habits('habitsD', [2, 3, 4, 0, 5, 1]), habits('habitsE', [1, 5, 3, 4, 2, 0]), habits('habitsF', [4, 2, 0, 5, 1, 3]),
  sort('homesick', 'A homesick one', true), sort('helper', 'A helpful one', true),
  sort('hungry', 'A hungry one', false), sort('collector', 'A collecting one', false),
  occasion('midwinter', "Midwinter's Day", on('whatis', 'plates', ...extra.cue("What is: twelve plates, on Midwinter's Day"))),
  occasion('blizzard', 'The big blizzard', on('whatis', 'messWindow', ...extra.cue('What is: window, in the blizzard'))),
  occasion('talentShow', 'The talent show', on('whatis', 'gong', ...extra.cue('What is: dinner gong, on the night of the talent show'))),
];
