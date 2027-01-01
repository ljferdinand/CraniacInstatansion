/** What a player chose about buttons and sticks. Kept apart from any game, in the browser. */
export const ACTIONS = {
  act: 'Do it, skip speech', cancel: 'Cancel, back', look: 'What is', newkid: 'New kid', verbs: 'Hold for the verbs', pockets: 'Hold for your things',
  before: 'Verb before', after: 'Next verb', names: 'Hold to name everything', menu: 'Settings',
} as const;
export type Action = keyof typeof ACTIONS;
export type Maker = 'xbox' | 'playstation' | 'nintendo' | 'deck';

/** Which button does what, by its place on a standard controller. */
export const STANDARD: Record<Action, number> = { act: 0, cancel: 1, look: 2, newkid: 3, before: 4, after: 5, pockets: 6, verbs: 7, names: 8, menu: 9 };

export interface Controls {
  /** Large buttons next to the picture. */
  large: 'auto' | 'on' | 'off';
  side: 'right' | 'left';
  speed: number;
  dead: number;
  swap: boolean;
  shake: boolean;
  maker: 'auto' | Maker;
  buttons: Record<Action, number>;
}
export const USUAL: Controls = { large: 'auto', side: 'right', speed: 5, dead: 15, swap: false, shake: true, maker: 'auto', buttons: STANDARD };

const among = <T>(value: unknown, options: readonly T[], usual: T): T => (options.includes(value as T) ? (value as T) : usual);
const within = (value: unknown, low: number, high: number, usual: number): number => (typeof value === 'number' && value >= low && value <= high ? value : usual);
/** Whatever was kept, made whole. */
export function controls(kept: unknown): Controls {
  const k = (kept && typeof kept === 'object' ? kept : {}) as Partial<Controls>;
  const buttons = { ...STANDARD };
  for (const a of Object.keys(STANDARD) as Action[]) buttons[a] = within(k.buttons?.[a], 0, 31, STANDARD[a]);
  // Two actions on one button would leave one of them out of reach.
  const clash = new Set(Object.values(buttons)).size < Object.keys(STANDARD).length;
  return {
    large: among(k.large, ['auto', 'on', 'off'], USUAL.large), side: among(k.side, ['right', 'left'], USUAL.side), speed: within(k.speed, 1, 10, USUAL.speed), dead: within(k.dead, 5, 40, USUAL.dead),
    swap: k.swap === true, shake: k.shake !== false, maker: among(k.maker, ['auto', 'xbox', 'playstation', 'nintendo', 'deck'], USUAL.maker), buttons: clash ? { ...STANDARD } : buttons,
  };
}
/** Gives an action another button. Whatever was on that button moves to the old one. */
export function assign(buttons: Record<Action, number>, action: Action, button: number): Record<Action, number> {
  const other = (Object.keys(buttons) as Action[]).find((a) => buttons[a] === button);
  return { ...buttons, ...(other ? { [other]: buttons[action] } : {}), [action]: button };
}

/** Who made a controller, going by what it calls itself. */
export function makerOf(id: string): Maker {
  if (/054c|playstation|dualsense|dualshock|sony/i.test(id)) return 'playstation';
  if (/057e|nintendo|joy-?con|pro controller/i.test(id)) return 'nintendo';
  if (/28de|steam|valve/i.test(id)) return 'deck';
  return 'xbox';
}
const MARKS: Record<Maker, string[]> = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', 'Up', 'Down', 'Left', 'Right', 'Xbox'],
  playstation: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right', 'PS', 'Touchpad'],
  nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L stick', 'R stick', 'Up', 'Down', 'Left', 'Right', 'Home', 'Capture'],
  deck: ['A', 'B', 'X', 'Y', 'L1', 'R1', 'L2', 'R2', 'View', 'Menu', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right', 'Steam'],
};
/** What is printed on a button. */
export const mark = (maker: Maker, button: number): string => MARKS[maker][button] ?? `Button ${button + 1}`;

/** A stick without its wobble: nothing near the middle, then slowly at first. From 0 to 1, in the direction it's pushed. */
export function stick(x: number, y: number, dead: number): { x: number; y: number } {
  const far = Math.hypot(x, y);
  const d = dead / 100;
  if (!(far > d)) return { x: 0, y: 0 };
  const push = Math.min(1, (far - d) / (0.95 - d)) ** 1.8;
  return { x: (x / far) * push, y: (y / far) * push };
}
