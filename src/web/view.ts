/**
 * Another way to show and hear a game. The rules, the saves, the demos and the buttons under the game stay with the page, and a view only
 * looks at the World and asks it for things: `aim`, `pick`, `chooseVerb`, `order` and `walk`. So any view can take over halfway through a night.
 */
import type { World } from '../core/world.ts';
import type { Sound } from './sound.ts';

/** What a view may know about the page around it. */
export interface Page {
  /** The player may act. Not during a demo, while a night is dealt, before the first click, or with the script open. */
  readonly open: boolean;
  /** For a click or tap while it isn't open: hurries a demo along, and otherwise does nothing. */
  press(): void;
  /** Opens the settings. */
  settings(): void;
  /** Back to the classic look. */
  leave(): void;
}

/** Big buttons for fingers, drawn the way a look draws everything else. The page lays them out next to the picture. Sizes are in the screen's own pixels. */
export interface Deck {
  /** How many of the 200 rows of the screen stay when the buttons move off it, and the row the room starts at. */
  rows: number;
  top: number;
  /** A verb. `names` are all of them, so that they can agree on a size. */
  key(name: string, names: string[], look: 'key' | 'hot' | 'lit', down: boolean, w: number, h: number): HTMLCanvasElement;
  /** Something that's carried: 0 is lying there, 1 is pointed at, and 2 is in use. Without a picture, its name has to do. */
  thing?(id: string, name: string, look: 0 | 1 | 2): HTMLCanvasElement;
  /** Whether that picture has the name in it. */
  named?: boolean;
  /** What pressing one sounds like. */
  click?(): void;
}

export interface View {
  /** Without one, a view has to bring buttons that fingers can hit. */
  deck?: Deck;
  /** For a view that looks around: turns the head, each way from -1 to 1. */
  turn?(x: number, y: number): void;
  /** And turns it to the next thing to one side, which it names. */
  glance?(way: -1 | 1): string | null;
  /** What it sounds like. Without one, the classic sound carries on. Made once, when the view is first shown. */
  sound?: Sound;
  /** Puts its elements on the stage, which is as big as the classic screen. The curtain stays on top of them. */
  show(stage: HTMLElement, world: World, page: Page): void;
  /** There's another World now: a new night, a demo, or something taken back. */
  world(world: World): void;
  /** Every frame the browser draws, which is more often than the World moves. */
  draw(world: World, now: number): void;
  /** Takes everything off the stage again. */
  hide(): void;
}

/** A line in the list below. The view itself is only made when somebody wants to see it. */
export interface Listed {
  id: string;
  /** The scenarios it can show, by id. */
  shows: string[];
  /** Whether a player who chose it gets it again next time. */
  remember?: boolean;
  make(): View;
  /** For a view nobody is told about: whether what was just done in the game calls it up. Asked after every command. */
  summoned?(world: World): boolean;
}
