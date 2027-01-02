/** Plays commands through mouse clicks, the way a person would. Used by tests and the ScummVM comparison. */
import { INV_ARROW_X, INV_Y, ROOM_H, ROOM_TOP, SCREEN_W, VERB_COLS, VERB_COL_W, VERB_Y } from '../format/screen.ts';
import type { Move } from './solver.ts';
import { holder } from './logic.ts';
import type { World } from './world.ts';

export interface Click {
  x: number;
  y: number;
}

/** Something a move needs can't be clicked: somebody stands in front of it, or the two things it takes are too far apart. */
export class OutOfSight extends Error {}

/** Frames before giving up on something finishing: three minutes of play. */
const PATIENCE = 2700;

/** Waits until the game has come to rest. Like everything here that yields, it needs the world to tick once for each time it does. */
function* settling(world: World): Generator<void> {
  for (let i = 0; i < PATIENCE; i++) {
    if (world.idle || (world.state.ended && world.speech)) return;
    yield;
  }
  throw new Error('The game never came to rest');
}

export function settle(world: World): void {
  for (const _ of settling(world)) world.tick();
}

function verbSpot(world: World, id: string): Click {
  const i = world.ix.game.verbs.findIndex((v) => v.id === id);
  return { x: (i % VERB_COLS) * VERB_COL_W + 12, y: VERB_Y + Math.floor(i / VERB_COLS) * 8 + 4 };
}

/** The middle of wherever a thing can be clicked right now. */
function thingSpot(world: World, id: string): Click | null {
  const hits: Click[] = [];
  for (let y = ROOM_TOP + 2; y < ROOM_TOP + ROOM_H; y += 4) for (let x = 2; x < SCREEN_W; x += 4) if (world.thingAt(x, y) === id) hits.push({ x, y });
  for (let y = INV_Y + 4; y < INV_Y + 16; y += 8) for (let x = 12; x < SCREEN_W; x += 8) if (world.thingAt(x, y) === id) hits.push({ x, y });
  return hits[hits.length >> 1] ?? null;
}

/** Frames the pointer takes to cross the screen in a demo, and rests before it clicks. */
const GLIDE = 7;
const REST = 2;

/**
 * Performs one move, click by click, so that it can be watched. With `glide` the pointer travels to each click instead of jumping.
 * Reports each click once the game has settled after it.
 */
export function* playing(world: World, move: Move, glide = false, after: (click: Click, what: string) => void = () => {}): Generator<void> {
  function* click(at: Click, what: string): Generator<void> {
    const from = world.mouse;
    for (let i = 1; glide && i <= GLIDE + REST; i++) {
      const part = Math.min(1, i / GLIDE);
      world.moveMouse(Math.round(from.x + (at.x - from.x) * part), Math.round(from.y + (at.y - from.y) * part));
      yield;
    }
    world.click(at.x, at.y);
    yield;
    yield* settling(world);
    after(at, what);
  }
  if (!move) return yield* click(verbSpot(world, 'newkid'), 'New kid');
  const things = [move.a, ...(move.b ? [move.b] : [])];
  // Scroll until everything named is on screen. Each kid's own things are always in reach.
  for (const id of things) {
    for (let tries = 0; !thingSpot(world, id) && holder(world.state, id) !== world.state.ego; tries++) {
      const object = world.ix.objects.get(id);
      const x = object ? object.x + object.w / 2 : world.bodies.get(id)!.x;
      if (tries > 8) throw new OutOfSight(`Can't get ${id} on screen`);
      // Click bare ground near the edge of the screen in that direction.
      const right = x > world.ego.x;
      const y = ROOM_TOP + ROOM_H - 6;
      let gx = right ? SCREEN_W - 8 : 8;
      while (world.thingAt(gx, y)) gx += right ? -8 : 8;
      yield* click({ x: gx, y }, 'walk');
    }
  }
  if (move.verb !== 'walk') yield* click(verbSpot(world, move.verb), world.ix.verb(move.verb).name);
  for (const id of things) {
    // Scroll the inventory to it: all the way up, then down until it shows.
    for (const way of [-1, 1] as const) {
      while (!thingSpot(world, id) && world.canScroll(way)) yield* click({ x: INV_ARROW_X + 4, y: INV_Y + (way < 0 ? 4 : 12) }, 'scroll');
    }
    const spot = thingSpot(world, id);
    if (!spot) throw new OutOfSight(`${id} left the screen`);
    yield* click(spot, world.ix.thing(id).name);
  }
}

/** Performs one move at once. */
export function play(world: World, move: Move, after?: (click: Click, what: string) => void): void {
  for (const _ of playing(world, move, false, after)) world.tick();
}
