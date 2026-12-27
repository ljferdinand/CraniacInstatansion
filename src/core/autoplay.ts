/** Plays commands through mouse clicks, the way a person would. Used by tests and the ScummVM comparison. */
import { INV_ARROW_X, INV_Y, ROOM_H, ROOM_TOP, SCREEN_W, VERB_COLS, VERB_COL_W, VERB_Y } from '../format/screen.ts';
import type { Move } from './solver.ts';
import { holder } from './logic.ts';
import type { World } from './world.ts';

export interface Click {
  x: number;
  y: number;
}

/** Frames before giving up on something finishing: two minutes of play. */
const PATIENCE = 1800;

export function settle(world: World): void {
  for (let i = 0; i < PATIENCE; i++) {
    if (world.idle || (world.state.ended && world.speech)) return;
    world.tick();
  }
  throw new Error('The game never came to rest');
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

/** Performs one move, reporting each click once the game has settled after it. */
export function play(world: World, move: Move, after: (click: Click, what: string) => void = () => {}): void {
  const click = (at: Click, what: string) => {
    world.click(at.x, at.y);
    world.tick();
    settle(world);
    after(at, what);
  };
  if (!move) return click(verbSpot(world, 'newkid'), 'New kid');
  const things = [move.a, ...(move.b ? [move.b] : [])];
  // Scroll until everything named is on screen. Each kid's own things are always in reach.
  for (const id of things) {
    for (let tries = 0; !thingSpot(world, id) && holder(world.state, id) !== world.state.ego; tries++) {
      const object = world.ix.objects.get(id);
      const x = object ? object.x + object.w / 2 : world.bodies.get(id)!.x;
      if (tries > 8) throw new Error(`Can't get ${id} on screen`);
      // Click bare ground near the edge of the screen in that direction.
      const right = x > world.ego.x;
      const y = ROOM_TOP + ROOM_H - 6;
      let gx = right ? SCREEN_W - 8 : 8;
      while (world.thingAt(gx, y)) gx += right ? -8 : 8;
      click({ x: gx, y }, 'walk');
    }
  }
  if (move.verb !== 'walk') click(verbSpot(world, move.verb), world.ix.verb(move.verb).name);
  for (const id of things) {
    // Scroll the inventory to it: all the way up, then down until it shows.
    for (const way of [-1, 1] as const) {
      while (!thingSpot(world, id) && world.canScroll(way)) click({ x: INV_ARROW_X + 4, y: INV_Y + (way < 0 ? 4 : 12) }, 'scroll');
    }
    click(thingSpot(world, id)!, world.ix.thing(id).name);
  }
}
