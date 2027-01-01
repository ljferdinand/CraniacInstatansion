/**
 * Ways of walking. Angles are in degrees, and forward is positive. The swing of the legs drives everything else:
 * arms go against them, and the hips sink when the feet are far apart.
 */
export interface Gait {
  /** Fits "they ___ along". */
  label: string;
  /** How far each leg reaches forward and back. */
  stride: number;
  /** How far the thigh comes up as a leg swings through, and how far that knee folds. */
  lift: number;
  knee: number;
  /** How far the arms swing, around which angle. */
  swing: number;
  carry?: number;
  /** How bent the elbows stay, and how much more they bend in front. */
  elbow: number;
  pump: number;
  /** Dots the chest leans forward, or back if negative. */
  lean?: number;
  /** Dots the body rocks from side to side, seen from the front. */
  sway: number;
  /** How far the elbows stick out, seen from the front: always, and at the back of a swing. */
  wide?: number;
  out: number;
  /** Knees that never quite straighten. */
  crouch?: number;
  /** Dots of spring in the air between steps. */
  hop?: number;
  /** Frames for two steps. */
  beats?: number;
}

export const GAITS = {
  strut: { label: 'strut', stride: 30, lift: 14, knee: 50, swing: 42, elbow: 22, pump: 50, lean: -1, sway: 2, out: 42 },
  bowl: { label: 'wind up like bowlers', stride: 32, lift: 10, knee: 45, swing: 65, elbow: 4, pump: 8, lean: 1, sway: 1, out: 34 },
  trudge: { label: 'trudge', stride: 20, lift: 6, knee: 32, swing: 24, carry: 6, elbow: 14, pump: 10, lean: 2, sway: 1, wide: 10, out: 18, beats: 12 },
  swagger: { label: 'swagger', stride: 28, lift: 10, knee: 42, swing: 34, elbow: 35, pump: 35, lean: -1, sway: 2, wide: 26, out: 26 },
  jog: { label: 'jog', stride: 30, lift: 28, knee: 95, swing: 42, elbow: 88, pump: 12, lean: 1, sway: 0, wide: 14, out: 30, hop: 1 },
  skip: { label: 'skip', stride: 28, lift: 46, knee: 88, swing: 55, elbow: 10, pump: 30, sway: 1, wide: 12, out: 30, hop: 2 },
  slouch: { label: 'slouch', stride: 24, lift: 8, knee: 40, swing: 30, carry: 8, elbow: 12, pump: 26, lean: 1, sway: 1, out: 26 },
  stomp: { label: 'stomp', stride: 22, lift: 52, knee: 72, swing: 34, elbow: 18, pump: 18, sway: 2, wide: 22, out: 14 },
  hike: { label: 'hike', stride: 34, lift: 24, knee: 58, swing: 46, elbow: 50, pump: 25, lean: 1, sway: 0, out: 34 },
  march: { label: 'march', stride: 22, lift: 66, knee: 88, swing: 68, elbow: 0, pump: 0, lean: -1, sway: 0, wide: 6, out: 30 },
  swish: { label: 'swish', stride: 17, lift: 10, knee: 40, swing: 14, carry: 14, elbow: 16, pump: 12, sway: 2, wide: 40, out: 12 },
  amble: { label: 'amble', stride: 24, lift: 10, knee: 40, swing: 38, carry: -6, elbow: 14, pump: 30, lean: -2, sway: 2, wide: 14, out: 26, beats: 12 },
  rattle: { label: 'rattle', stride: 30, lift: 36, knee: 80, swing: 46, carry: 28, elbow: 50, pump: 25, sway: 1, wide: 40, out: 24 },
  lumber: { label: 'lumber', stride: 24, lift: 12, knee: 36, swing: 34, carry: 16, elbow: 14, pump: 6, lean: 4, sway: 2, wide: 32, out: 14, crouch: 14, beats: 12 },
  bounce: { label: 'bounce on their toes', stride: 28, lift: 20, knee: 60, swing: 42, elbow: 40, pump: 35, sway: 1, wide: 8, out: 30, hop: 2 },
  tiptoe: { label: 'tiptoe', stride: 18, lift: 44, knee: 74, swing: 12, carry: 34, elbow: 84, pump: 10, lean: 1, sway: 1, wide: 22, out: 14, beats: 12 },
  sweep: { label: 'sweep along', stride: 32, lift: 10, knee: 40, swing: 30, elbow: 26, pump: 20, lean: -1, sway: 1, wide: 24, out: 22 },
  skulk: { label: 'skulk', stride: 26, lift: 14, knee: 40, swing: 16, carry: 14, elbow: 46, pump: 14, lean: 4, sway: 1, wide: 14, out: 14, crouch: 14, beats: 12 },
  roll: { label: 'roll like they have sea legs', stride: 26, lift: 10, knee: 40, swing: 40, elbow: 20, pump: 24, sway: 3, wide: 28, out: 20, beats: 12 },
  wade: { label: 'wade, even on land', stride: 24, lift: 34, knee: 48, swing: 26, elbow: 24, pump: 10, lean: -1, sway: 2, wide: 34, out: 14, beats: 12 },
  scuttle: { label: 'scuttle', stride: 16, lift: 20, knee: 46, swing: 14, carry: 56, elbow: 62, pump: 14, sway: 2, wide: 42, out: 12, beats: 8 },
  glide: { label: 'glide', stride: 15, lift: 4, knee: 20, swing: 5, carry: 26, elbow: 62, pump: 4, sway: 0, wide: 6, out: 6, beats: 12 },
  toll: { label: 'swing along like bells', stride: 27, lift: 10, knee: 42, swing: 60, elbow: 6, pump: 10, sway: 2, wide: 10, out: 36, beats: 12 },
  tread: { label: 'tread as if carrying glass', stride: 19, lift: 12, knee: 36, swing: 4, carry: 32, elbow: 56, pump: 4, lean: -1, sway: 0, wide: 16, out: 6, beats: 12 },
  scurry: { label: 'scurry', stride: 22, lift: 18, knee: 58, swing: 22, carry: 14, elbow: 80, pump: 14, lean: 3, sway: 1, wide: 12, out: 22 },
  // Only for managers: big fast steps, chest first, fists pumping.
  storm: { label: 'storm', stride: 34, lift: 34, knee: 62, swing: 44, elbow: 68, pump: 22, lean: 3, sway: 1, wide: 24, out: 24, beats: 8 },
  // Only for the wrapped: stiff legs, and arms out in front.
  shamble: { label: 'shamble', stride: 18, lift: 4, knee: 16, swing: 7, carry: 74, elbow: 12, pump: 0, lean: 1, sway: 2, wide: 8, out: 6, beats: 12 },
  waddle: { label: 'waddle', stride: 13, lift: 4, knee: 14, swing: 20, elbow: 10, pump: 0, sway: 2, wide: 44, out: 14 },
  // As if the arms won't go down.
  puff: { label: 'walk like a pillow', stride: 15, lift: 12, knee: 22, swing: 10, elbow: 6, pump: 0, sway: 1, wide: 40, out: 10, beats: 12 },
} as const satisfies Record<string, Gait>;
export type GaitName = keyof typeof GAITS;
