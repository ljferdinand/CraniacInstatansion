/** Every view besides the classic one. */
import { Remastered } from './remaster/remaster.ts';
import type { Listed } from './view.ts';

export const views: Listed[] = [
  { id: 'remastered', shows: ['drivein'], remember: true, make: () => new Remastered() },
];
