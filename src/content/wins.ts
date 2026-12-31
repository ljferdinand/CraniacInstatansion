/** Good endings, for any scenario. */
import type { Step } from '../format/types.ts';
import type { Reader } from '../script/use.ts';
import { flag, lost, talk } from './script.ts';

/** The last thing said, by whoever did it, and by a friend: how they're getting along by now, and how close it came. */
export const partingWords: Step[] = [talk('lastWord'), talk('partWays', 'friend')];

/**
 * A good ending from its scene in the script, for when everybody is where they should be. The scene has four parts: what happens, how it turns out, the ENDING when a
 * kid is gone, and the ENDING when nobody is.
 */
export const winning = (KIDS: readonly string[], cue: Reader['cue']) => (scene: string, as: string, between: Step[] = [{ wait: 60 }]): Step[] => [
  ...cue(scene),
  ...between,
  ...cue(scene, 2),
  ...partingWords,
  ...KIDS.map((gone): Step => ({ if: [flag(lost(gone))], then: [{ wait: 60 }, ...cue(scene, 3, { as, blanks: { them: gone } })] })),
  ...cue(scene, 4, { as }),
];
