/** Where the picture, the verbs and the belongings go when they are buttons for fingers. In the page's own points. */
export interface Plan {
  /** Verbs next to the picture, or under it with the belongings beside them or below. */
  kind: 'side' | 'beside' | 'below';
  /** Width of the picture. Its height follows. */
  room: number;
  verbs: { across: number; down: number; w: number; h: number };
  /** The strip with what's being carried. */
  strip: { w: number; h: number };
}
export const GAP = 6;
/** The least that fingers hit without looking: Apple asks for 44 points. */
export const FINGER = 44;
const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));

/** Whatever makes the picture largest while every button stays big enough. */
export function arrange(w: number, h: number, rows: number): Plan {
  const shape = 320 / rows;
  // Next to it: three to a row.
  const panel = clamp(w * 0.31, 3 * 72 + 2 * GAP, 380);
  const side = Math.min(w - panel - GAP, (h - 64 - GAP) * shape);
  // Under it: five to a row.
  const broad = w >= 700;
  const under = Math.min(w, (h - (broad ? 3 * 56 + 3 * GAP : 3 * 48 + 64 + 4 * GAP)) * shape);
  if (side > under) {
    const room = Math.floor(side);
    const rest = h - room / shape - GAP;
    const wide = Math.min(w - room - GAP, 380);
    return { kind: 'side', room, verbs: { across: 3, down: 5, w: Math.floor((wide - 2 * GAP) / 3), h: Math.floor(clamp((h - 4 * GAP) / 5, FINGER, 92)) }, strip: { w: room, h: Math.floor(clamp(rest, 64, 104)) } };
  }
  const room = Math.floor(Math.max(under, 160));
  const rest = h - room / shape - GAP;
  if (broad) {
    const tall = Math.floor(clamp((rest - 2 * GAP) / 3, FINGER, 92));
    const wide = Math.floor((Math.min(w, Math.max(room, 700)) - GAP) * 0.6);
    return { kind: 'beside', room, verbs: { across: 5, down: 3, w: Math.floor((wide - 4 * GAP) / 5), h: tall }, strip: { w: Math.min(w, Math.max(room, 700)) - GAP - wide, h: tall * 3 + 2 * GAP } };
  }
  const tall = Math.floor(clamp((rest - 3 * GAP - 64) / 3, FINGER, 84));
  return { kind: 'below', room, verbs: { across: 5, down: 3, w: Math.floor((w - 4 * GAP) / 5), h: tall }, strip: { w, h: Math.floor(clamp(rest - 3 * (tall + GAP), 64, 168)) } };
}
