/** Listens to a night for things that ought to make a noise. */
import type { World } from '../../core/world.ts';

export interface Heard {
  room: string;
  held: Map<string, string>;
  objects: Record<string, number>;
  lost: number;
  /** What just happened, as names of sounds. */
  play: Effect[];
}
export type Effect = 'take' | 'give' | 'door' | 'clunk' | 'zap' | 'power' | 'splash' | 'gulp' | 'click' | 'sting' | 'reel' | 'coin' | 'rattle';

/** What some things sound like when they change. Everything else clunks. */
const NOISES: Record<string, Effect> = {
  breakers: 'door', playSwitch: 'power', fuseSocket: 'zap', darkness: 'power', projector: 'reel', reel: 'reel', sevenCan: 'reel', quarter: 'coin', token: 'coin', tickets: 'rattle', popcornBox: 'rattle', jar: 'rattle', glowJar: 'rattle',
};

export function effectsOf(world: World, before: Heard | null): Heard {
  const { state } = world;
  const now: Heard = { room: world.room.id, held: new Map(state.held.map((h) => [h.object, h.by])), objects: { ...state.objects }, lost: Object.keys(state.lost).length, play: [] };
  if (!before) return now;
  const play = new Set<Effect>();
  for (const [object, by] of now.held) {
    const had = before.held.get(object);
    if (!had) play.add('take');
    else if (had !== by) play.add('give');
  }
  for (const object of before.held.keys()) if (!now.held.has(object)) play.add(NOISES[object] ?? 'give');
  // Moving to another place changes nothing by itself.
  for (const [id, n] of Object.entries(now.objects)) if (n !== before.objects[id] && !now.held.has(id) && !before.held.has(id) && world.room.objects.some((o) => o.id === id)) play.add(NOISES[id] ?? 'clunk');
  if (now.lost > before.lost) play.add('sting');
  now.play = [...play].slice(0, 2);
  return now;
}
