import type { Game } from '../format/types.ts';
import { PALETTE, SCREEN_H, SCREEN_W, TICKS_PER_FRAME } from '../format/screen.ts';
import { World } from '../core/world.ts';
import { render } from '../core/render.ts';

declare const GAME: Game;

const canvas = document.querySelector('canvas')!;
const context = canvas.getContext('2d')!;
const image = context.createImageData(SCREEN_W, SCREEN_H);
const buffer = new Uint8Array(SCREEN_W * SCREEN_H);

let world = new World(GAME);

function draw(): void {
  render(world, buffer);
  for (let i = 0; i < buffer.length; i++) {
    const [r, g, b] = PALETTE[buffer[i]];
    image.data.set([r, g, b, 255], i * 4);
  }
  context.putImageData(image, 0, 0);
}

const place = (e: PointerEvent) => {
  const box = canvas.getBoundingClientRect();
  return {
    x: Math.min(SCREEN_W - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * SCREEN_W))),
    y: Math.min(SCREEN_H - 1, Math.max(0, Math.floor(((e.clientY - box.top) / box.height) * SCREEN_H))),
  };
};

canvas.addEventListener('pointermove', (e) => {
  const { x, y } = place(e);
  world.moveMouse(x, y);
});
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  const { x, y } = place(e);
  // While somebody is talking a click hurries them along.
  if (world.locked) world.skip();
  else world.click(x, y, e.button === 2);
  draw();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '.') return world.skip();
  const verb = GAME.verbs.find((v) => v.key === e.key.toLowerCase());
  if (verb) world.chooseVerb(verb.id);
});
document.querySelector('button')!.addEventListener('click', (e) => {
  world = new World(GAME);
  (e.currentTarget as HTMLButtonElement).blur();
});

const frameTime = (1000 / 60) * TICKS_PER_FRAME;
let last = performance.now();
let owed = 0;
function loop(now: number): void {
  // After a hidden tab comes back, carry on from where it was instead of racing to catch up.
  owed += Math.min(now - last, 250);
  last = now;
  let moved = false;
  for (; owed >= frameTime; owed -= frameTime) {
    world.tick();
    moved = true;
  }
  if (moved) draw();
  requestAnimationFrame(loop);
}
draw();
requestAnimationFrame(loop);
