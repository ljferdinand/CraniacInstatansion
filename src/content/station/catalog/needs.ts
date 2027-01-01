/** What a run can need, and how each need is met. */
import type { Need } from '../../../generator/catalog.ts';
import type { Step } from '../../../format/types.ts';
import { tally } from '../rules.ts';
import { offer, open, pair } from '../script.ts';

const { cue } = open('story');

const wait = (n: number): Step => ({ wait: n });
const running: Step[] = [
  { lose: '$belt' }, { state: 'generator', to: 1 }, ...cue('Fixing the generator'),
  { state: 'bunkDoor', to: 1 }, { cut: 'bunks', x: 160 }, wait(60), ...cue('Fixing the generator', 2), { set: 'powerOn', to: true }, { back: true }, ...cue('Fixing the generator', 3), tally,
];
const melted: Step[] = [
  { lose: '$thaw' }, { state: 'iceDoor', to: 1 }, ...cue('Opening the tunnel'),
  { cut: 'tunnel', x: 160 }, wait(60), ...cue('Opening the tunnel', 2), { set: 'tunnelOpen', to: true }, { back: true }, ...cue('Opening the tunnel', 3), tally,
];
const tuned: Step[] = [{ lose: '$aerial' }, { state: 'radioSet', to: 1 }, ...cue('Fixing the radio'), wait(60), { set: 'radioWorks', to: true }, ...cue('Fixing the radio', 2), tally];
const opened: Step[] = [{ lose: '$pick' }, { state: 'lockerTwelve', to: 1 }, { set: 'lockerOpen', to: true }, ...cue('Opening the twelfth locker'), tally];
const fed: Step[] = [
  { lose: '$treat' }, ...cue('Leaving something by the hatch'), { cut: 'corridor', x: 400 }, wait(60), ...cue('Leaving something by the hatch', 2),
  { state: 'hatch', to: 1 }, { set: 'hatchOpen', to: true }, { back: true }, ...cue('Leaving something by the hatch', 3), tally,
];

export const needs: Need[] = [
  { id: 'belt', rules: [pair('fix', 'generator', '$belt', ...running), ...offer('$belt', 'generator', ...running)] },
  { id: 'thaw', rules: offer('$thaw', 'iceDoor', ...melted) },
  { id: 'aerial', rules: [pair('fix', 'radioSet', '$aerial', ...tuned), ...offer('$aerial', 'radioSet', ...tuned)] },
  { id: 'pick', rules: [pair('unlock', 'lockerTwelve', '$pick', ...opened), ...offer('$pick', 'lockerTwelve', ...opened)] },
  { id: 'treat', rules: offer('$treat', 'hatch', ...fed) },
  { id: 'spice' }, { id: 'tune' }, { id: 'mitt' }, { id: 'summer' }, { id: 'hush' },
];
