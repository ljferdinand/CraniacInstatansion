/** People painted into a place: behind a desk, in a window, in line. They're drawn the way everybody is, and then they hold still. */
import { type Paint, S } from '../../paint.ts';
import { type Clip, frame } from '../../../roto/bones.ts';
import { GROWN } from '../../../roto/cast.ts';
import { Figure, type Light, type Look, SHEET } from '../../../roto/figure.ts';
import { CALM, type Mood } from '../../../roto/head.ts';

export interface Pose { yaw?: number; mood?: Partial<Mood>; clip?: Clip; at?: number; light?: Light; within?: readonly [number, number, number, number] }
/** The green light of a street with the sea over it. */
export const SUNK: Light = { tint: '#c0f0e0', shade: '#4c80b0', rim: '#e0fff0', from: -1 };
/** Stands somebody with their feet at a point. */
export function person(p: Paint, look: Look, x: number, y: number, { yaw = 0.2, mood = {}, clip = 'waitIdle', at = 6, light = SUNK, within = [-1e4, -1e4, 2e4, 2e4] }: Pose = {}): void {
  const all = new Uint32Array(SHEET.w * SHEET.h);
  new Figure().draw(all, { ...look, above: undefined }, frame(clip, at), yaw, { ...CALM, ...mood }, light);
  p.paste(all, SHEET.w, x - SHEET.x / S, y - SHEET.y / S, within);
}

const town = (id: string): Look => GROWN[id].look;
const long = town('pym').head;
export const LOOKS: Record<string, Look> = {
  // The Water Department's, from the neck up and from the desk down.
  clerk: { head: { ...long, eyes: 'sleepy', brows: 'thin' }, skin: 'pale', hair: 'visor', wear: 'harborsuit', grown: true },
  // The Mayor Below, who was Eddy, and is.
  eddy: { head: { ...town('tidewell').head, mouth: 'grin' }, skin: 'drowned', hair: 'topper', wear: 'peacoat', grown: true },
  purser: { head: { ...long, mouth: 'flat' }, skin: 'drowned', hair: 'pillbox', wear: 'purser', grown: true },
};
/** Everybody who was ever aboard has the same faces as people upstairs. It runs in families. */
export const aboard: Look[] = [
  { ...town('dot'), hair: 'set', wear: 'cardigan' }, { ...town('tidewell'), hair: 'bald', wear: 'trenchcoat' }, { ...town('wren'), hair: 'storm', wear: 'raincoat' }, { ...town('captain'), hair: 'beard', wear: 'suit' }, { ...town('pym'), wear: 'counter' },
].map((l) => ({ ...l, skin: 'drowned', above: undefined }));
