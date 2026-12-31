/** Ending rooms for Chiaroscuro: The Living Light. Each is 320 by 136. */
import { Canvas } from '../../canvas.ts';
import type { Image } from '../../../format/types.ts';
import { PALETTE, colorCode, colorOf } from '../../../format/screen.ts';
import { AMBER, BLACK, CREAM, CYAN, DARK, DUSK, INK, LIGHT, MID, MIDNIGHT, NAVY, PALE, PURPLE, SILVER, WHITE, sky } from '../../palette.ts';
import { stainedRose } from './stone.ts';

export const dark = new Canvas(160, 136, BLACK).toImage();
export const white = new Canvas(160, 136, WHITE).toImage();

/** The overlook when the latch on the cinder bowl breaks (paleAsh). Its color goes first, and then it comes down as ash. */
const overlookBase = () => {
  const c = sky(new Canvas(160, 136, BLACK), 96);
  c.ramp(0, 96, 160, 40, [NAVY, INK, BLACK]);
  for (let x = 0; x < 160; x += 0.5) {
    const y = 96 - Math.round(18 * Math.exp(-(((x - 104) / 24) ** 2)));
    c.rect(x, y, 0.5, 96 - y, BLACK);
  }
  c.rect(100, 68, 8, 22, BLACK).rect(103, 56, 2, 14, BLACK);
  return c;
};
export const overlook = overlookBase().toImage();
const GRAYS = [BLACK, INK, DARK, MID, LIGHT, SILVER].map(colorCode);
/** The same picture with some of its color gone, and some of it already fallen. Whole pixels at a time, so it looks like something burnt. */
const ash = (image: Image, faded: number, fallen: number): Image => image.map((row, y) => [...row].map((code, x) => {
  const chance = (((x * 7919) ^ (y * 104729) ^ ((x * y) << 3)) >>> 0) % 97 / 97;
  if (chance < fallen * 1.6 - (y / image.length) * 0.6) return (((x * 374761 + y * 668265 + x * x * 31 + y * y * 17) >>> 3) % 211) / 211 < 0.05 * Math.min(1, 2.2 - fallen * 2) ? GRAYS[4] : GRAYS[0];
  if (chance >= faded) return code;
  const [r, g, b] = PALETTE[colorOf(code)];
  return GRAYS[Math.min(5, Math.round((r * 0.3 + g * 0.6 + b * 0.1) / 36))];
}).join(''));
export const ashen = [[0.5, 0], [1, 0], [1, 0.35], [1, 0.7], [1, 1]].map(([faded, fallen]) => ash(overlook, faded, fallen));

/** Inside the stained-glass rose window (glassReflected). */
const glassBase = new Canvas(160, 136, MIDNIGHT);
stainedRose(glassBase, 80, 68, 56, 62);
export const stainedGlass = glassBase.toImage();

/** Drifting out over the silver sea (belfryToll). */
const sea = sky(new Canvas(160, 136, BLACK), 70);
sea.ramp(0, 70, 160, 66, [NAVY, 25, CYAN, PALE, WHITE]);
for (let y = 78; y < 130; y += 8) sea.rect(0, y, 160, 1, SILVER);
export const silverSea = sea.toImage();

/** Taking the Keeper's robe (keeperOath). */
const hall = new Canvas(160, 136, BLACK);
hall.ramp(0, 0, 160, 100, [BLACK, NAVY, DUSK]);
hall.rect(68, 60, 24, 40, INK).oval(80, 56, 10, 4, AMBER).oval(80, 54, 4, 6, CREAM).pool(80, 56, 28, 36, 1);
export const lecternHall = hall.toImage();

/** Velvet moth shimmer (mothFeast). */
const mothScene = new Canvas(160, 136, BLACK);
mothScene.blend([null, MIDNIGHT, PURPLE, AMBER], (x, y) => {
  const d = Math.hypot((x - 80) / 48, (y - 68) / 36);
  return d > 1 ? null : (1 - d) * 0.7;
});
export const mothGlow = mothScene.toImage();

/** Hollow choir hall (choirVerse). */
const choirScene = new Canvas(160, 136, NAVY);
for (const [cx, cy] of [[42, 62], [80, 50], [118, 62]] as const) {
  choirScene.oval(cx, cy, 9, 18, PALE).oval(cx, cy, 6, 12, WHITE).rect(cx - 3, cy - 3, 2, 4, NAVY).rect(cx + 1, cy - 3, 2, 4, NAVY);
}
export const choirHall = choirScene.toImage();

/** Dark glass eclipse (eclipseWait). */
const ecScene = new Canvas(160, 136, BLACK);
ecScene.oval(80, 68, 30, 52, SILVER).oval(80, 68, 26, 46, BLACK).pool(80, 68, 42, 60, 1);
export const eclipseGlass = ecScene.toImage();
