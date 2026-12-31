/** Everything a night of Chiaroscuro: The Living Light can be woven from. */
import type { Scenario } from '../../../generator/catalog.ts';
import { night } from '../game.ts';
import { dialog } from './dialog.ts';
import { extras } from './extras.ts';
import { givers } from './givers.ts';
import { items } from './items.ts';
import { losses } from './losses.ts';
import { needs } from './needs.ts';
import { endings, ruins } from './trouble.ts';
import { twists } from './twists.ts';

export const scenario: Scenario = {
  base: night, needs, items, givers, twists, ruins, losses, endings, extras, dialog,
  goals: ['seal', 'flame', 'note', 'thread'],
  size: { givers: [5, 9], ruins: [2, 3], losses: 1, dealt: 2 },
};
