/** Every view besides the classic one. */
import { shows } from '../content/shows.ts';
import { FirstPerson } from './fp/index.ts';
import { summoned } from './fp/trigger.ts';
import { remastered } from './remaster/pixel/rooms/index.ts';
import { Remastered } from './remaster/remaster.ts';
import type { Listed } from './view.ts';

export const views: Listed[] = [
  { id: 'remastered', shows: remastered, remember: true, make: () => new Remastered() },
  // A secret. How to find it is in fp/trigger.ts.
  { id: 'windshield', shows: ['drivein'], summoned, make: () => new FirstPerson(shows.find((s) => s.scenario.base.id === 'drivein')!.scenario.base) },
];
