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
export type Effect = 'take' | 'give' | 'door' | 'clunk' | 'zap' | 'power' | 'splash' | 'gulp' | 'click' | 'sting' | 'reel' | 'coin' | 'rattle' | 'ring' | 'surge' | 'chain' | 'horn' | 'flame' | 'shimmer' | 'ash';

/** What some things sound like when they change. Everything else clunks. */
const NOISES: Record<string, Effect> = {
  breakers: 'door', playSwitch: 'power', fuseSocket: 'zap', darkness: 'power', projector: 'reel', reel: 'reel', sevenCan: 'reel', quarter: 'coin', token: 'coin', tickets: 'rattle', popcornBox: 'rattle', jar: 'rattle', glowJar: 'rattle',
  // Dredge Hill: lids and doors, bells, and things that pour.
  guestDoor: 'door', fridge: 'door', trunk: 'door', mailbox: 'door', gloom: 'power', furnaceFire: 'power', lightHook: 'zap', frame: 'door',
  bikeBell: 'ring', dinnerBell: 'ring', cowbell: 'ring', lantern: 'rattle', cellarKey: 'coin', skeletonKey: 'coin', woodenNickel: 'coin', checker: 'rattle', domino: 'rattle', stringLights: 'rattle', tinsel: 'rattle', warmMilk: 'gulp', cocoa: 'gulp', oilCan: 'gulp', butter: 'gulp', hairTonic: 'gulp', mustard: 'splash',
  // Slack Harbor: what opens, what floods, and what's on the end of the chain.
  harborGate: 'door', seaChest: 'door', iceChest: 'door', glare: 'power', tide: 'surge', basin: 'surge', lookingIn: 'surge', sinking: 'splash', deepMud: 'splash', chain: 'chain', departing: 'horn', letSign: 'click', newNumber: 'click',
  gateKey: 'coin', ticketPunch: 'click', paidStamp: 'clunk', fishHook: 'coin', boltCutters: 'clunk', waterBottle: 'gulp', gum: 'gulp', teapot: 'splash', tankCastle: 'splash', glowworms: 'rattle', bigBulb: 'rattle', candles: 'rattle', jigsaw: 'rattle', bakingTrays: 'rattle', radio: 'click',
};
/** What sounds different in one game, or is only in that one. The Abbey: what lights, what rings, and what goes. */
const LOCAL: Record<string, Record<string, Effect>> = { chiaroscuro: {
  sanctumGate: 'chain', chest: 'door', cabinet: 'door', cinderFire: 'flame', cinderGauge: 'click', pedestalFire: 'flame', livingMended: 'shimmer', daybreak: 'shimmer', ashen: 'ash', gloom: 'shimmer',
  sunCandle: 'flame', emberLamp: 'flame', foldLantern: 'flame', incense: 'flame', camphor: 'flame', starKey: 'coin', chimeBell: 'ring', tuningFork: 'shimmer', silverMirror: 'shimmer', sunShard: 'shimmer', dewJar: 'splash', glassDrop: 'ring', amberDrop: 'ring', waxSeal: 'click', waxSignet: 'click', musicBox: 'rattle', whorlShell: 'rattle',
} };

export function effectsOf(world: World, before: Heard | null): Heard {
  const { state } = world;
  const now: Heard = { room: world.room.id, held: new Map(state.held.map((h) => [h.object, h.by])), objects: { ...state.objects }, lost: Object.keys(state.lost).length, play: [] };
  if (!before) return now;
  const play = new Set<Effect>();
  const noise = (id: string, or: Effect): Effect => LOCAL[world.ix.game.id]?.[id] ?? NOISES[id] ?? or;
  for (const [object, by] of now.held) {
    const had = before.held.get(object);
    if (!had) play.add('take');
    else if (had !== by) play.add('give');
  }
  for (const object of before.held.keys()) if (!now.held.has(object)) play.add(noise(object, 'give'));
  // Moving to another place changes nothing by itself.
  for (const [id, n] of Object.entries(now.objects)) if (n !== before.objects[id] && !now.held.has(id) && !before.held.has(id) && world.room.objects.some((o) => o.id === id)) play.add(noise(id, 'clunk'));
  if (now.lost > before.lost) play.add('sting');
  now.play = [...play].slice(0, 2);
  return now;
}
