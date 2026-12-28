/** Ways for things to go wrong that any scenario can use. */
import type { KidLoss, Ruin } from '../generator/catalog.ts';
import type { Facing, Image, Room, RoomObject, Rule, Step, Verb } from '../format/types.ts';
import type { Reader } from '../script/use.ts';
import { flag, lost, on, when } from './script.ts';

// ---- Wasting something ----

/** Loses the item for good. Once `ruined` is set, the clock of the drifting ending starts. */
export const waste = (id: string): Step[] => [{ lose: '$item' }, { set: id, to: true }, { set: 'ruined', to: true }];
export const ruin = (id: string, name: string, sign: Ruin['sign'], items: string[], rules: Rule[], extra: Partial<Ruin> = {}): Ruin =>
  ({ id, name, sign, items, rules, when: [flag(id)], ...extra });

// ---- How a bad ending goes ----

/**
 * The room's music stops, for the ending to bring its own once it has been quiet for a while, and the verbs leave the screen a few at a time until only one is left. `last` is that one.
 */
export const telling = (verbs: Verb[]) => (last: string, ...steps: Step[]): Step[] => {
  const leaving = verbs.map((v) => v.id).filter((v) => v !== last);
  const out: Step[] = [{ hush: true }];
  steps.forEach((s, i) => {
    out.push(s);
    for (const v of leaving.splice(0, Math.ceil(leaving.length / Math.max(1, steps.length - 1 - i)))) out.push({ drop: v });
  });
  return out;
};

export const stage = (id: string, name: string, image: Image, objects: RoomObject[] = []): Room =>
  ({ id, name, image, walk: { x1: 24, y1: 108, x2: 296, y2: 130 }, objects });
export const prop = (id: string, [x, y, w, h]: [number, number, number, number], images: Image[], more: Partial<RoomObject> = {}): RoomObject =>
  ({ id, name: id, x, y, w, h, traits: [], stand: { x: 160, y: 110, face: 'N' }, scenery: true, images, ...more });
export const show = (room: string): Step => ({ cut: room, x: 160 });
export const put = (id: string, room: string, x: number, y: number, face: Facing): Step => ({ place: id, room, at: { x, y, face } });

// ---- Losing a kid ----

/** How it goes for one kid: what's seen before they're gone, and what the others would have heard after. */
interface Scene {
  before: Step[];
  after: Step[];
}

/** For a scenario's kids, a way to lose one. `resume` brings back the music there was before, and the scenario's script has what is said about it. */
export const taking = <Kid extends string>(KIDS: readonly Kid[], resume: Step[], { cue, word }: Pick<Reader, 'cue' | 'word'>) => (
  about: Pick<KidLoss, 'id' | 'name' | 'withoutGiver'>, [verb, thing]: [string, string], sign: Rule, [room, x]: [string, number], thinksTwice: Step[], scene: (k: Kid) => Scene,
): KidLoss => {
  const warned = `${about.id}Warned`;
  const warning = { verb: sign.verb, a: sign.a };
  return {
    ...about, sign: warning,
    rules: [
      sign,
      when([flag(warned, false)], on(verb, thing, { set: warned, to: true }, ...thinksTwice)),
      when([flag('alone')], on(verb, thing, ...cue('When nobody is left to come looking'))),
      ...KIDS.map((k) => when([{ kid: k, is: true }], on(verb, thing,
        ...scene(k).before,
        // The camera stays on the spot, and there's nobody in it.
        { cut: room, x },
        { hide: k },
        { tune: 'dread' },
        { wait: 60 },
        ...scene(k).after,
        { wait: 60 },
        { set: lost(k), to: true },
        { if: [flag('lostOne')], then: [{ set: 'alone', to: true }, { set: 'ruined', to: true }], else: [{ set: 'lostOne', to: true }] },
        { lost: 'ego', as: about.id },
        ...resume,
        ...cue('After a kid is gone', 1, { blanks: { them: k } }),
        { if: [flag('alone')], then: cue('After a kid is gone', 2), else: cue('After a kid is gone', 3, { blanks: { them: k } }) }))),
    ],
    dooms: [{ id: 'aloneDoom', name: word('Names of the ways to lose a kid', 'aloneDoom'), when: [flag('alone')], sign: warning }],
  };
};
