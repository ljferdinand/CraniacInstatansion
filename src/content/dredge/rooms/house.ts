/** What the rooms of the house on Dredge Hill have in common. x counts double-wide pixels, as everywhere in room art. */
import { Canvas } from '../../canvas.ts';
import { AMBER, BLACK, BROWN, CREAM, MAROON, UMBER, WOOD } from '../../palette.ts';

/** A papered wall over dark panels, and a wooden floor. */
export function room(w: number, paper: number[], motif: number, { floor = 100, panels = 72 } = {}): Canvas {
  const c = new Canvas(w, 136, BLACK);
  c.ramp(0, 0, w, floor, paper);
  // A stripe, and a small flower that is probably a flower.
  for (let x = 0; x < w; x += 8) c.shade(x, 6, 2, panels - 6, -1);
  for (let y = 12, r = 0; y < panels - 6; y += 12, r++) for (let x = r % 2 ? 5 : 9; x < w; x += 8) c.rect(x - 0.5, y, 1.5, 1, motif).rect(x, y - 1, 0.5, 3, motif).speck(x, y, AMBER);
  c.rect(0, 0, w, 5, BLACK).ramp(0, 1, w, 3, [WOOD, UMBER]);
  c.rect(0, panels, w, floor - panels, UMBER).rect(0, panels, w, 1, BLACK).rect(0, panels + 1, w, 2, WOOD).rect(0, panels + 3, w, 1, BLACK);
  for (let x = 2; x < w; x += 14) c.rect(x, panels + 7, 11, floor - panels - 12, BROWN).bevel(x, panels + 7, 11, floor - panels - 12).shade(x + 1, panels + 9, 9, floor - panels - 16, -1);
  c.rect(0, floor - 3, w, 3, WOOD).rect(0, floor - 1, w, 1, BLACK);
  return boards(c, floor);
}

export function boards(c: Canvas, floor: number, colors = [UMBER, BROWN, WOOD, BROWN]): Canvas {
  c.ramp(0, floor, c.w, 136 - floor, colors);
  for (let y = floor, r = 0; y < 136; y += 6 + r, r++) {
    c.rect(0, y, c.w, 1, BLACK).shade(0, y + 1, c.w, 1, 1);
    for (let x = (r * 23) % 34; x < c.w; x += 34) c.rect(x, y, 0.5, 6 + r, BLACK);
  }
  return c.grain(0, floor, c.w, 136 - floor, 19).shade(0, floor, c.w, 3, -1);
}

/** A paneled door in its frame: 20 wide and 72 high, standing on the given row. */
export function door(c: Canvas, x: number, base = 104, [dark, light] = [UMBER, WOOD], label = ''): Canvas {
  const y = base - 72;
  c.rect(x, y, 20, 72, BLACK).rect(x + 0.5, y + 1, 19, 71, light).rect(x + 2, y + 4, 16, 68, BLACK).rect(x + 2.5, y + 5, 15, 67, dark).bevel(x + 2.5, y + 5, 15, 67);
  for (const [dy, h] of [[10, 22], [38, 26]]) for (const dx of [4.5, 11]) c.rect(x + dx, y + dy, 5, h, BLACK).rect(x + dx + 0.5, y + dy + 1, 4.5, h - 1, light).bevel(x + dx + 0.5, y + dy + 1, 4.5, h - 1).shade(x + dx + 1.5, y + dy + 4, 2.5, h - 8, -1);
  c.rect(x + 15.5, y + 35, 1.5, 3, AMBER).speck(x + 15.5, y + 35, CREAM);
  if (label) c.text(x + 10 - label.length * 2, y - 7, label, AMBER);
  return c.shade(x, base, 20, 3, -1);
}

/** A rug with a border, seen at a slant. */
export function rug(c: Canvas, x: number, y: number, w: number, h: number, color = MAROON, edge = AMBER): Canvas {
  for (let j = 0; j < h; j++) c.rect(x + (h - j) * 0.4, y + j, w - (h - j) * 0.8, 1, j < 1 || j === h - 1 ? BLACK : j === 2 || j === h - 3 ? edge : color);
  for (let i = 8; i < w - 8; i += 9) c.oval(x + i, y + (h >> 1), 2, 2, edge).oval(x + i, y + (h >> 1), 1, 1, color);
  return c;
}

/** Light from a lamp that is doing its best. */
export const glow = (c: Canvas, x: number, y: number, rx = 18, ry = 30): Canvas => c.pool(x, y, rx, ry, 1);

export const paper = (c: Canvas, x: number, y: number, w: number, h: number): Canvas =>
  c.rect(x, y, w, h, BLACK).rect(x + 0.5, y + 1, w - 1, h - 2, CREAM).shade(x + 0.5, y + h - 2, w - 1, 1, -1);
