/** Pointing with something blunter than a mouse. What a fingertip means, what comes next in a direction, and what the gestures stand for. */
import { ROOM_H, ROOM_TOP, SCREEN_W } from '../format/screen.ts';
import { type Command, actorRoom, doomOf, findRule, inPlace, inventory, needsSecond, runSteps } from './logic.ts';
import { type World, pose } from './world.ts';

/** Where something is on the classic screen, as far as it shows, and a spot on it that nothing else covers. */
export interface Box {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  at: { x: number; y: number };
}
export type Way = 'left' | 'right' | 'up' | 'down';

/** Everything in the room that can be pointed at now. */
export function boxes(world: World): Box[] {
  const { ix, state, room, scroll } = world;
  const all: Omit<Box, 'at'>[] = [];
  for (const { id } of ix.game.actors) {
    if (id === state.ego || actorRoom(ix, state, id) !== room.id) continue;
    const b = world.bodies.get(id)!;
    const img = pose(world, b);
    all.push({ id, x: b.x - img[0].length / 2 - scroll, y: b.y - img.length + ROOM_TOP, w: img[0].length, h: img.length });
  }
  for (const o of room.objects) if (!o.scenery && inPlace(ix, state, o.id)) all.push({ id: o.id, x: o.x - scroll, y: o.y + ROOM_TOP, w: o.w, h: o.h });
  return all.flatMap((b) => {
    const [x, y] = [Math.max(0, b.x), Math.max(ROOM_TOP, b.y)];
    const [w, h] = [Math.min(SCREEN_W, b.x + b.w) - x, Math.min(ROOM_TOP + ROOM_H, b.y + b.h) - y];
    if (w <= 0 || h <= 0) return [];
    const at = open(world, b.id, x, y, w, h);
    return at ? [{ id: b.id, x, y, w, h, at }] : [];
  });
}
/** The middle, or else the nearest spot to it where this is what would be clicked. */
function open(world: World, id: string, x: number, y: number, w: number, h: number): { x: number; y: number } | null {
  const spots = [];
  for (const v of [0.5, 0.25, 0.75, 0.05, 0.95]) for (const u of [0.5, 0.25, 0.75, 0.05, 0.95]) spots.push({ u, v });
  spots.sort((a, b) => Math.hypot(a.u - 0.5, a.v - 0.5) - Math.hypot(b.u - 0.5, b.v - 0.5));
  for (const { u, v } of spots) {
    const at = { x: Math.floor(x + w * u), y: Math.floor(y + h * v) };
    if (world.thingAt(at.x, at.y) === id) return at;
  }
  return null;
}

const away = (b: Box, x: number, y: number): number => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));

/**
 * What a fingertip means: whatever is right under it, or else the nearest thing it could have been after. `reach` is how far off it may be.
 * Something too thin to hit wins from something big behind it.
 */
export function near(world: World, x: number, y: number, reach: number): string | null {
  const under = world.thingAt(Math.round(x), Math.round(y));
  const around = boxes(world).map((b) => ({ b, far: away(b, x, y) })).filter(({ far }) => far <= reach).sort((a, b) => a.far - b.far);
  const hit = under && around.find(({ b }) => b.id === under)?.b;
  if (hit) {
    const thin = around.find(({ b, far }) => b !== hit && far <= reach / 3 && Math.min(b.w, b.h) < reach && b.w * b.h * 4 < hit.w * hit.h);
    return thin ? thin.b.id : under;
  }
  return under ?? around[0]?.b.id ?? null;
}

/** The next thing in a direction. Straight ahead counts for more than near. */
export function toward(world: World, from: { x: number; y: number }, way: Way): Box | null {
  const flat = way === 'left' || way === 'right';
  const sign = way === 'left' || way === 'up' ? -1 : 1;
  let best: { b: Box; cost: number } | null = null;
  for (const b of boxes(world)) {
    const [dx, dy] = [b.at.x - from.x, b.at.y - from.y];
    const [ahead, aside] = flat ? [dx * sign, Math.abs(dy)] : [dy * sign, Math.abs(dx)];
    if (ahead < 2) continue;
    const cost = ahead + aside * 2;
    if (!best || cost < best.cost) best = { b, cost };
  }
  return best?.b ?? null;
}

/** What tapping something twice does: opens or shuts it, if that's all there is to it, and otherwise takes a look. It never does anything that matters. */
export function obvious(world: World, id: string): string {
  const { ix, state } = world;
  for (const verb of ['open', 'close']) {
    if (!ix.verbs.has(verb) || state.dropped.includes(verb)) continue;
    const rule = findRule(ix, state, { verb, a: id });
    if (!rule?.do.some((s) => 'state' in s && s.state === id)) continue;
    if (!rule.do.every((s) => 'say' in s || 'wait' in s || 'face' in s || ('state' in s && s.state === id))) continue;
    const after = structuredClone(state);
    runSteps(ix, after, rule.do);
    if (!doomOf(ix, after) || doomOf(ix, state)) return verb;
  }
  return 'whatis';
}

/** What it means to put something that's being carried on something else: giving it to a person, and using it with anything else. Nothing, if it can't be used with things.
 * A verb that was `chosen` before, and wants two things, stays. */
export function offer(world: World, item: string, onto: string | null, chosen = 'walk'): Command | null {
  const { ix, state } = world;
  const verb = needsSecond(ix, chosen, item) ? chosen : onto && ix.actors.has(onto) ? 'give' : 'use';
  if (item === onto || !ix.verbs.has(verb) || state.dropped.includes(verb) || !inventory(state, state.ego).includes(item) || !needsSecond(ix, verb, item)) return null;
  return { verb, a: item, ...(onto ? { b: onto } : {}) };
}
