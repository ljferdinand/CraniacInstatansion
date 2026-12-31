/** The Cloister: 480 by 136. Open courtyard beneath the abbey tower. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BLUE, BRICK, CREAM, CYAN, DUSK, INK, LIGHT, MID, MIDNIGHT, MOSS, NAVY, PALE, PINE, PURPLE, SILVER, WHITE, WOOD, YELLOW, sky } from '../../palette.ts';
import { arch, candle, chime, parchment, pillar } from './stone.ts';

/** The courtyard under a moon that won't set, or with morning on its way, or here. */
function courtyard(morning: 0 | 1 | 2): Canvas {
  const c = morning ? new Canvas(240, 136, BLACK).ramp(0, 0, 240, 100, morning === 1 ? [NAVY, MIDNIGHT, BLUE, PURPLE, BRICK] : [BLUE, PURPLE, BRICK, AMBER, CREAM, YELLOW]) : sky(new Canvas(240, 136, BLACK), 100);
  if (morning) {
    // The sun comes up on the other side of the courtyard, behind the fountain.
    if (morning === 2) c.pool(122, 74, 60, 60, 1).oval(122, 70, 12, 24, YELLOW).oval(122, 70, 10, 20, CREAM).oval(122, 70, 7, 14, WHITE);
  } else {
    // Moon and pale clouds, over the courtyard walls
    c.ramp(0, 42, 240, 58, [NAVY, MIDNIGHT, NAVY]);
    c.oval(32, 24, 7, 14, CREAM).pool(32, 24, 18, 30, 1).oval(30, 20, 1.5, 3, SILVER);
  }
  for (let x = 8; x < 240; x += 28) pillar(c, x, 24, 76);
  // Mossy courtyard floor and stone path
  c.ramp(0, 100, 240, 36, [INK, NAVY, MIDNIGHT, BLACK]).grain(0, 100, 240, 36, 7, 1);
  for (let x = 0; x < 240; x += 14) c.rect(x, 99, 10, 2, x % 28 ? PINE : MOSS);
  // Way home (far left path)
  parchment(c, 4, 82, 16, 10).text(6, 84, 'OUT', BLACK).rect(11, 92, 2, 14, WOOD);
  // Sundial (left-mid, prism's spot)
  c.rect(48, 72, 12, 28, BLACK).ramp(49, 73, 10, 26, [SILVER, MID, INK]).oval(54, 72, 8, 4, LIGHT).oval(54, 71, 6, 3, CREAM).line(54, 71, 58, 62, AMBER);
  // Bell-post (lure for Keeper)
  c.rect(86, 46, 3, 56, BLACK).rect(86.5, 47, 2, 54, WOOD).rect(82, 46, 11, 2, SILVER);
  chime(c, 84, 48, 12); chime(c, 89, 48, 14);
  // Dry fountain (center)
  c.oval(122, 92, 18, 8, BLACK).oval(122, 90, 16, 6, MID).oval(122, 88, 13, 4, INK);
  c.rect(119, 64, 6, 24, SILVER).oval(122, 64, 8, 3, LIGHT).speck(122, 63, CYAN);
  // Main door to Nave (center-right)
  arch(c, 152, 28, 28, 72, [WOOD, DUSK]);
  candle(c, 147, 64, 10); candle(c, 184, 64, 10);
  // Garden gate (right)
  arch(c, 194, 42, 20, 58, [PINE, BLACK]);
  for (let x = 197; x < 211; x += 4) c.rect(x, 48, 0.5, 52, PALE);
  // Belfry stair (far right)
  arch(c, 218, 20, 18, 80, [MIDNIGHT, BLACK]);
  for (let y = 80; y < 100; y += 5) c.rect(220, y, 14, 2, MID);
  c.text(219, 14, 'UP', AMBER);
  c.pool(122, 86, 28, 14, 1);
  return morning === 2 ? c.shade(0, 100, 240, 36, 2) : c;
}

export const image = courtyard(0).toImage();
/** As much of it as the camera sees from the left. */
export const parts = { daybreak: ([1, 2] as const).map((n) => courtyard(n).cut(0, 0, 160, 136).toImage()) };
