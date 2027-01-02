/** Everything there is to play. A new scenario joins in by being added here. */
import type { Move } from '../core/solver.ts';
import type { Cast } from '../cast/cast.ts';
import type { Game } from '../format/types.ts';
import type { Scenario } from '../generator/catalog.ts';
import type { Demo } from './demos.ts';
import { scenario as afraid } from './afraid/catalog/index.ts';
import afraidDemos from './afraid/demos.json' with { type: 'json' };
import { AGAIN, NOTES, noteFound, noteLeft } from './afraid/script.ts';
import { smallTalk as afraidTalk } from './afraid/smalltalk.ts';
import { scenario as chiaroscuro } from './chiaroscuro/catalog/index.ts';
import chiaroscuroDemos from './chiaroscuro/demos.json' with { type: 'json' };
import { smallTalk as chiaroscuroTalk } from './chiaroscuro/smalltalk.ts';
import { scenario as dredge } from './dredge/catalog/index.ts';
import dredgeDemos from './dredge/demos.json' with { type: 'json' };
import { smallTalk as dredgeTalk } from './dredge/smalltalk.ts';
import { scenario as drivein } from './drivein/catalog/index.ts';
import driveinDemos from './drivein/demos.json' with { type: 'json' };
import { night, originals } from './drivein/night.ts';
import { playthrough, smallTalk as driveinTalk } from './drivein/playthrough.ts';
import { scenario as lowtide } from './lowtide/catalog/index.ts';
import lowtideDemos from './lowtide/demos.json' with { type: 'json' };
import { smallTalk as lowtideTalk } from './lowtide/smalltalk.ts';
import { scenario as station } from './station/catalog/index.ts';
import stationDemos from './station/demos.json' with { type: 'json' };
import { smallTalk as stationTalk } from './station/smalltalk.ts';

export interface Show {
  scenario: Scenario;
  /** One line for whoever is choosing. */
  blurb: string;
  /** What it says while a night is being dealt. */
  curtain: string;
  demos: Demo[];
  /** Not on the list of what there is to play. Somebody has to know what to say. */
  hidden?: boolean;
  /** Flags that outlive a night that was won: the first of each pair, if it's set by then, sets the second at the start of the next one. */
  keeps?: [end: string, start: string][];
  /** A stroll around any night, only to hear people talk. It solves nothing. */
  smallTalk: Move[];
  /** A night from before they were dealt, with its own kids and the moves that win it. */
  handmade?: { night: Game; originals: Cast; playthrough: Move[] };
}

/** In the order they're offered. The first is what a new player gets, unless they choose another. */
export const shows: Show[] = [
  {
    scenario: dredge, smallTalk: dredgeTalk, demos: dredgeDemos as Demo[],
    blurb: 'A friend went up to the old house to use the phone. That was Tuesday.',
    curtain: 'Dusting the stairs...',
  },
  {
    scenario: drivein, smallTalk: driveinTalk, demos: driveinDemos as Demo[], handmade: { night, originals, playthrough },
    blurb: 'A mummy has climbed out of his own movie. Get him back in before it ends.',
    curtain: 'Threading the film...',
  },
  {
    scenario: lowtide, smallTalk: lowtideTalk, demos: lowtideDemos as Demo[],
    blurb: "The sea left on Sunday. The town says it's fine. The last ferry needs it back.",
    curtain: 'Waiting for the tide...',
  },
  {
    scenario: chiaroscuro, smallTalk: chiaroscuroTalk, demos: chiaroscuroDemos as Demo[],
    blurb: 'It has been evening at the Abbey of Seven Panes for nine days. Somebody has to go down and mend the morning.',
    curtain: 'Tuning the glass...',
  },
  {
    scenario: station, smallTalk: stationTalk, demos: stationDemos as Demo[],
    blurb: 'Eleven people live at the bottom of the world. Tonight the cook has laid twelve plates. Who is the extra one, and is it nice?',
    curtain: 'Counting the plates...',
  },
  {
    scenario: afraid, smallTalk: afraidTalk, demos: afraidDemos as Demo[], hidden: true, keeps: NOTES.flatMap((verb): [string, string][] => [[noteLeft(verb), noteFound(verb)], [noteLeft(verb), AGAIN]]),
    blurb: 'You typed HELLO on a computer in a shop, in 1987. It would only be polite to stay for the answer.',
    curtain: 'HELLO. BE NOT AFRAID.',
  },
];

export const showOf = (id: string | null | undefined): Show | undefined => shows.find((s) => s.scenario.base.id === id);
