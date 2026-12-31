/** Which Shadow Aspect has settled into the Sanctum's mirror tonight. */
import type { Twist } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { ASPECT, flag, on, open, pair, when } from '../script.ts';
import { choir, eclipse, moth } from '../sprites.ts';
import { voices } from '../voices.ts';

const { cue, words, word } = open('people');

const quiet = flag('aspectQuiet');
const at = { room: 'sanctum', ...ASPECT };
const stand = { x: 204, y: 114, face: 'E' as const };

const common = (after: Step[], wrong: Step[]): Rule[] => [
  when([quiet], on('whatis', '$aspect', ...after)),
  ...['push', 'pull', 'pickup', 'open', 'use', 'turnoff', 'turnon'].map((verb) => when([quiet], on(verb, '$aspect', ...cue('Anything with the Aspect, once quiet')))),
  ...['give', 'use'].map((verb) => when([quiet], pair(verb, '*', '$aspect', ...cue('Offer: anything to the Aspect, once quiet')))),
  ...['give', 'use'].map((verb) => pair(verb, '*', '$aspect', ...wrong, ...cue('Offer: anything to the Aspect'))),
];

const extra = open('extras');
/** What sort of evening it is. It changes what people talk about, and nothing that anybody needs. */
const occasion = (id: string, title: string, ...rules: Rule[]): Twist => ({
  id, kind: 'occasion', goals: [], rules, words: extra.words(title, ['a', 'end']), opening: extra.cue(`The opening, ${title}`), pieces: extra.reactions(title),
});

export const twists: Twist[] = [
  {
    id: 'moth', kind: 'aspect', goals: ['calmMoth'],
    actor: { id: 'moth', name: word('Names of the Shadow Aspects', 'moth'), color: 14, voice: voices.moth, traits: ['person'], at, stand, costume: moth },
    words: words('The Velvet Moth', ['name', 'voice', 'fears', 'quiet', 'end']),
    rules: [
      ...common(cue('The Velvet Moth, quiet'), cue('The Velvet Moth, wrong gift')),
      on('whatis', 'moth', ...cue('What is: Velvet Moth')),
      on('read', 'moth', ...cue('Read: Velvet Moth')),
      ...['open', 'push', 'pull', 'pickup', 'use', 'turnon', 'turnoff'].map((verb) => on(verb, 'moth', ...cue('Touch: Velvet Moth'))),
    ],
  },
  {
    id: 'choir', kind: 'aspect', goals: ['calmChoir'],
    actor: { id: 'choir', name: word('Names of the Shadow Aspects', 'choir'), color: 26, voice: voices.choir, traits: ['person'], at, stand, costume: choir },
    words: words('The Hollow Choir', ['name', 'voice', 'fears', 'quiet', 'end']),
    rules: [
      ...common(cue('The Hollow Choir, quiet'), cue('The Hollow Choir, wrong gift')),
      on('whatis', 'choir', ...cue('What is: Hollow Choir')),
      on('read', 'choir', ...cue('Read: Hollow Choir')),
      ...['open', 'push', 'pull', 'pickup', 'use', 'turnon', 'turnoff'].map((verb) => on(verb, 'choir', ...cue('Touch: Hollow Choir'))),
    ],
  },
  {
    id: 'eclipse', kind: 'aspect', goals: ['calmEclipse'],
    actor: { id: 'eclipse', name: word('Names of the Shadow Aspects', 'eclipse'), color: 15, voice: voices.eclipse, traits: ['person'], at, stand, costume: eclipse },
    words: words('The Glass Eclipse', ['name', 'voice', 'fears', 'quiet', 'end']),
    rules: [
      ...common(cue('The Glass Eclipse, quiet'), cue('The Glass Eclipse, wrong gift')),
      on('whatis', 'eclipse', ...cue('What is: Glass Eclipse')),
      on('read', 'eclipse', ...cue('Read: Glass Eclipse')),
      ...['open', 'push', 'pull', 'pickup', 'use', 'turnon', 'turnoff'].map((verb) => on(verb, 'eclipse', ...cue('Touch: Glass Eclipse'))),
    ],
  },
  occasion('longVigil', 'The long vigil', on('whatis', 'brazier', ...extra.cue('What is: nave brazier, on the night of the vigil'))),
  occasion('firstSnow', 'The first snow', on('whatis', 'gardenLantern', ...extra.cue('What is: stone lantern, in the snow'))),
  occasion('quietDay', 'The day of silence', on('whatis', 'bellPost', ...extra.cue('What is: bell post, on the day of silence'))),
];
