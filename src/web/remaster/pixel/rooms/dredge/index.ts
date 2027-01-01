/** Every place on Dredge Hill, by the id of its room. */
import type { Art } from '../art.ts';
import { attic } from './attic.ts';
import { cellar } from './cellar.ts';
import { dining } from './dining.ts';
import * as after from './endings.ts';
import { hall } from './hall.ts';
import { kitchen } from './kitchen.ts';
import { landing } from './landing.ts';
import { porch } from './porch.ts';
import { study } from './study.ts';
import { title } from './title.ts';
import { wickRoom } from './wick.ts';
import { flatYard, yard } from './yard.ts';

export const rooms: Record<string, Art> = { hall, kitchen, dining, landing, wickRoom, study, attic, cellar, porch, yard, flatYard, title, ...after };
