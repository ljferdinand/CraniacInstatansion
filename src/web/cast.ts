/** The cast sheet: every part to look at, and three kids to try them on. */
import { type Parts, costume, draw, newSeed, roll } from '../cast/cast.ts';
import { GAITS } from '../cast/gaits.ts';
import { skins } from '../cast/colors.ts';
import { hair } from '../cast/hair.ts';
import { heads } from '../cast/heads.ts';
import { names } from '../cast/names.ts';
import { outfits } from '../cast/outfits.ts';
import { everyOutfit, wardrobe, wardrobes } from '../cast/wardrobe.ts';
import { PALETTE, TICKS_PER_FRAME, colorOf } from '../format/screen.ts';
import type { Image } from '../format/types.ts';

/** A piece of a room from each scenario, as tall as the stage. */
declare const BACKDROPS: Record<string, Image>;
/** What each scenario is called. */
declare const TITLES: Record<string, string>;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = $<HTMLCanvasElement>('stage');
const SPOTS = [62, 120, 178];
const FEET = 122;

function paint(canvas: HTMLCanvasElement, img: Image, x: number, y: number, mirror = false): void {
  const context = canvas.getContext('2d')!;
  img.forEach((row, j) => [...row].forEach((code, i) => {
    if (code === '.') return;
    context.fillStyle = `rgb(${PALETTE[colorOf(code)].join()})`;
    context.fillRect(x + (mirror ? row.length - 1 - i : i), y + j, 1, 1);
  }));
}

let place = 'chiaroscuro';
let seed = 'K7Q2M';
let cast: Parts[] = roll(seed, 3, wardrobe(place));
let looks = cast.map(costume);
/** Whether the three are just as the seed rolled them. */
let mixed = false;
let chosen = 0;
let facing = 1;
let doing: 'stand' | 'walk' | 'talk' = 'walk';
const FACINGS = [['S', false], ['E', false], ['N', false], ['E', true]] as const;

const backdrop = document.createElement('canvas');
backdrop.width = stage.width;
backdrop.height = stage.height;
/** A stone hall at twilight, for a wardrobe whose scenario isn't in the game yet. */
function hall(): void {
  const context = backdrop.getContext('2d')!;
  const box = (color: number, x: number, y: number, w: number, h: number) => {
    context.fillStyle = `rgb(${PALETTE[color].join()})`;
    context.fillRect(x, y, w, h);
  };
  const [stone, seam, floor, star] = [11, 27, 12, 22];
  /** The sky, from the top down. */
  const sky = [16, 17, 6, 14, 28, 21];
  box(seam, 0, 0, 240, 132);
  for (let y = 0; y < 92; y += 8) for (let x = -(y % 16); x < 240; x += 16) box(stone, x + 1, y + 1, 14, 6);
  for (const x of [22, 96, 170]) {
    // Pointed windows, with the last of the light at the bottom.
    for (let y = 0; y < 66; y++) {
      const half = y < 24 ? Math.round(24 * Math.sqrt(1 - ((24 - y) / 24) ** 2)) : 24;
      box(seam, x + 24 - half - 2, y + 10, half * 2 + 4, 1);
      // Each color of the sky gives way to the next a line at a time.
      const at = (y / 66) * (sky.length - 1);
      if (half) box(sky[Math.floor(at) + (at % 1 > [0.75, 0.25][y % 2] ? 1 : 0)], x + 24 - half, y + 10, half * 2, 1);
    }
    for (const [i, j] of [[12, 26], [33, 12], [18, 9], [38, 24]]) box(star, x + i, 10 + j, 1, 1);
    box(seam, x + 23, 10, 2, 66);
  }
  for (let y = 92; y < 132; y += 10) for (let x = -(y % 20); x < 240; x += 40) box(floor, x + 1, y + 1, 38, 8);
}
function setting(): void {
  if (BACKDROPS[place]) paint(backdrop, BACKDROPS[place], 0, 0);
  else hall();
}
setting();

let frame = 0;
function show(): void {
  const context = stage.getContext('2d')!;
  context.drawImage(backdrop, 0, 0);
  cast.forEach((_, i) => {
    const [side, mirror] = FACINGS[facing];
    const set = looks[i][side]!;
    // They take turns to talk, so it reads as a conversation.
    const speaking = doing === 'talk' && Math.floor(frame / 24) % 3 === i && (frame >> 1) % 2;
    const img = doing === 'walk' ? set.walk[(frame >> 1) % set.walk.length] : speaking ? set.talk : set.stand;
    if (i === chosen) {
      context.fillStyle = '#f0e2aa';
      context.fillRect(SPOTS[i] - 10, FEET + 3, 20, 2);
    }
    paint(stage, img, SPOTS[i] - img[0].length / 2, FEET - img.length, mirror);
  });
}

const KINDS = { head: heads, skin: skins, hair, outfit: everyOutfit, name: names } as const;
type Kind = keyof typeof KINDS;
const kinds = Object.keys(KINDS) as Kind[];

function refresh(): void {
  const who = cast.map((p) => p.name);
  $('who').textContent = `${who[0]}, ${who[1]} and ${who[2]}. ${mixed ? 'Mixed by hand.' : `Cast ${seed}.`}`;
  $('gait').textContent = `${who[chosen]} wears ${cast[chosen].outfit.label}. Kids in that ${GAITS[cast[chosen].outfit.gait].label}.`;
  Array.from($('kids').children).forEach((b, i) => {
    b.textContent = who[i];
    b.setAttribute('aria-pressed', String(i === chosen));
  });
  for (const kind of kinds) {
    Array.from($(kind).children).forEach((b, i) => {
      b.setAttribute('aria-pressed', String(KINDS[kind][i] === cast[chosen][kind]));
      if (kind === 'outfit') (b as HTMLElement).hidden = !wardrobe(place).includes(everyOutfit[i]);
    });
  }
  Array.from($('places').children).forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.place === place)));
  Array.from($('moves').children).forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.does === doing)));
  show();
}

function button(into: string, label: string, act: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.append(label);
  b.addEventListener('click', () => {
    act();
    refresh();
  });
  $(into).append(b);
  return b;
}

for (const id of Object.keys(wardrobes)) {
  button('places', TITLES[id] ?? id[0].toUpperCase() + id.slice(1), () => {
    place = id;
    setting();
    // The same three kids, in what they'd wear there.
    roll(seed, 3, wardrobe(place)).forEach(({ outfit }, i) => (cast[i] = { ...cast[i], outfit }));
    looks = cast.map(costume);
  }).dataset.place = id;
}
for (let i = 0; i < 3; i++) button('kids', '', () => (chosen = i));
for (const [does, label] of [['stand', 'Stand'], ['walk', 'Walk'], ['talk', 'Talk']] as const) {
  button('moves', label, () => (doing = does)).dataset.does = does;
}
button('moves', 'Turn around', () => (facing = (facing + 1) % 4)).removeAttribute('aria-pressed');
$('roll').addEventListener('click', () => {
  seed = newSeed();
  cast = roll(seed, 3, wardrobe(place));
  looks = cast.map(costume);
  mixed = false;
  refresh();
});
stage.addEventListener('click', (e) => {
  const box = stage.getBoundingClientRect();
  const x = ((e.clientX - box.left) / box.width) * stage.width;
  chosen = SPOTS.reduce((best, s, i) => (Math.abs(s - x) < Math.abs(SPOTS[best] - x) ? i : best), 0);
  refresh();
});

/** Each part is shown on somebody plain, so it's the part you notice. */
const plain = { head: heads[1], skin: skins[3], hair: hair.find((c) => c.id === 'buzz')!, outfit: outfits[4] };
for (const kind of kinds) {
  KINDS[kind].forEach((part) => {
    const label = typeof part === 'string' ? part : part.label.replace(/^an? /, '');
    const b = button(kind, label[0].toUpperCase() + label.slice(1), () => {
      cast[chosen] = { ...cast[chosen], [kind]: part };
      looks[chosen] = costume(cast[chosen]);
      mixed = true;
    });
    if (kind === 'name') return;
    const canvas = document.createElement('canvas');
    const img = draw({ ...plain, [kind]: part }, 'front');
    const rows = kind === 'outfit' ? 52 : kind === 'hair' ? 28 : 18;
    canvas.width = 28;
    canvas.height = rows;
    paint(canvas, img, (canvas.width - img[0].length) / 2, 0);
    b.prepend(canvas);
  });
}

refresh();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => {
    frame++;
    show();
  }, (1000 / 60) * TICKS_PER_FRAME);
}
