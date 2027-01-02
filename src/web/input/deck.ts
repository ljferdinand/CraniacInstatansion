/** The verbs and belongings as real buttons, next to the picture. Each look paints them its own way. */
import { inventory } from '../../core/logic.ts';
import type { World } from '../../core/world.ts';
import type { Deck } from '../view.ts';
import type { Glass } from './glass.ts';
import { type Plan, arrange } from './layout.ts';

/** Buttons of the page that somebody needs in the middle of a night. */
export interface Extra {
  label: string;
  shown(): boolean;
  press(): void;
}
/** How far a finger goes up before what it holds comes along. */
const LIFT = 10;

export class Buttons {
  readonly root = document.createElement('div');
  private readonly verbs = document.createElement('div');
  private readonly strip = document.createElement('div');
  private readonly pockets = document.createElement('div');
  private readonly menu = document.createElement('button');
  private readonly after = document.createElement('div');
  private readonly glass: Glass;
  private readonly extras: { it: Extra; buttons: HTMLButtonElement[] }[];
  private readonly open: () => boolean;
  private skin: Deck | null = null;
  private world: World | null = null;
  private plan: Plan | null = null;
  private held: string | null = null;
  private carried = '';
  private readonly drawn = new WeakMap<HTMLElement, string>();
  /** Only as many as are on screen at once, in every state they can be in. */
  private readonly kept = new Map<string, HTMLCanvasElement>();

  constructor(glass: Glass, extras: Extra[], open: () => boolean, settings: () => void) {
    [this.glass, this.open] = [glass, open];
    this.root.id = 'deck';
    this.verbs.className = 'verbs';
    this.verbs.setAttribute('role', 'group');
    this.verbs.setAttribute('aria-label', 'Verbs');
    this.strip.className = 'strip';
    this.pockets.className = 'pockets';
    this.pockets.setAttribute('role', 'group');
    this.after.className = 'after';
    this.menu.type = 'button';
    this.menu.className = 'menu';
    this.menu.textContent = 'Menu';
    this.menu.addEventListener('click', () => { this.menu.blur(); settings(); });
    this.extras = extras.map((it) => ({ it, buttons: [0, 1].map(() => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = it.label;
      b.addEventListener('click', () => { b.blur(); it.press(); });
      return b;
    }) }));
    // While a night goes on they're next to the menu, and once it's over they take the place of the verbs.
    this.after.append(...this.extras.map((e) => e.buttons[0]));
    this.strip.append(this.pockets, ...this.extras.map((e) => e.buttons[1]), this.menu);
    this.root.append(this.verbs, this.after, this.strip);
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) this.verbs.addEventListener(end, () => { this.held = null; });
  }

  /** Lays everything out in this much space, and says how wide the picture becomes. */
  fit(w: number, h: number, skin: Deck): Plan {
    this.skin = skin;
    const p = (this.plan = arrange(w, h, skin.rows));
    const set = (name: string, v: number) => document.body.style.setProperty(name, `${v}px`);
    set('--room', p.room); set('--key-w', p.verbs.w); set('--key-h', p.verbs.h); set('--strip-w', p.strip.w); set('--strip-h', p.strip.h);
    // Two rows, when there's room for them.
    set('--tile', p.strip.h >= 130 ? Math.floor((p.strip.h - 6) / 2) : p.strip.h);
    this.verbs.style.gridTemplateColumns = `repeat(${p.verbs.across}, var(--key-w))`;
    return p;
  }

  draw(world: World): void {
    const { skin, plan } = this;
    if (!skin || !plan) return;
    const all = world.ix.game.verbs;
    if (world !== this.world) {
      this.world = world;
      this.carried = '-';
      this.kept.clear();
      this.verbs.replaceChildren(...all.map((v) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.verb = v.id;
        b.setAttribute('aria-label', v.name);
        b.addEventListener('pointerdown', () => { this.held = v.id; });
        b.addEventListener('click', () => {
          b.blur();
          if (!this.open()) return;
          if (this.world!.locked) return this.world!.skip();
          this.skin?.click?.();
          // A second tap takes it back, unless it's one that is done at once.
          this.world!.chooseVerb(this.world!.verb === v.id && v.id !== 'newkid' ? 'walk' : v.id);
        });
        return b;
      }));
    }
    const over = !!world.state.ended;
    this.root.toggleAttribute('data-over', over);
    this.root.toggleAttribute('data-busy', world.locked && !over);
    const names = all.map((v) => v.name);
    const px = window.devicePixelRatio || 1;
    const [w, h] = [Math.round(plan.verbs.w * px), Math.round(plan.verbs.h * px)];
    all.forEach((v, i) => {
      const b = this.verbs.children[i] as HTMLElement;
      b.toggleAttribute('data-gone', world.state.dropped.includes(v.id));
      const on = !world.locked && world.verb === v.id && v.id !== 'walk';
      b.setAttribute('aria-pressed', String(on));
      const down = this.held === v.id;
      this.paint(b, `${v.name} ${on} ${down} ${w} ${h} ${skin.rows}`, () => skin.key(v.name, names, on ? 'lit' : 'key', down, w, h));
    });

    const mine = inventory(world.state, world.state.ego);
    const key = `${world.state.ego} ${mine.join()} ${skin.rows}`;
    if (key !== this.carried) {
      const more = this.carried.split(' ')[0] === world.state.ego && this.pockets.childElementCount < mine.length;
      this.carried = key;
      const { name } = world.ix.actor(world.state.ego);
      this.pockets.setAttribute('aria-label', `What ${name} is carrying`);
      this.pockets.replaceChildren(...mine.map((id) => this.item(id)));
      if (!mine.length) {
        const p = document.createElement('p');
        p.textContent = `${name} isn't carrying anything.`;
        this.pockets.append(p);
      }
      // Something new goes where it can be seen.
      this.pockets.scrollLeft = more ? 9999 : 0;
    }
    for (const b of Array.from(this.pockets.children) as HTMLElement[]) {
      const { id } = b.dataset;
      if (!id) continue;
      const look = world.first === id && world.wantsSecond ? 2 : world.first === id || world.second === id ? 1 : 0;
      b.dataset.look = String(look);
      const { thing } = skin;
      if (thing) this.paint(b, `${id} ${look}`, () => thing(id, world.ix.object(id).name, look));
    }
    for (const { it, buttons } of this.extras) for (const [i, b] of buttons.entries()) b.hidden = !it.shown() || over !== (i === 0);
  }

  private paint(b: HTMLElement, key: string, make: () => HTMLCanvasElement): void {
    if (this.drawn.get(b) === key) return;
    this.drawn.set(b, key);
    let from = this.kept.get(key);
    if (!from) {
      if (this.kept.size > 120) this.kept.clear();
      this.kept.set(key, (from = make()));
    }
    const to = b.querySelector('canvas') ?? b.insertBefore(document.createElement('canvas'), b.firstChild);
    [to.width, to.height] = [from.width, from.height];
    to.getContext('2d')!.drawImage(from, 0, 0);
  }

  private item(id: string): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.id = id;
    const label = document.createElement('span');
    label.textContent = this.world!.ix.object(id).name;
    label.hidden = !!this.skin?.named;
    b.append(label);
    let from: { x: number; y: number; id: number } | null = null;
    b.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
    b.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return;
      if (this.glass.holding) return this.glass.drag(e.clientX, e.clientY);
      const [dx, dy] = [e.clientX - from.x, e.clientY - from.y];
      // Sideways scrolls them. Any other way picks it up.
      if (Math.hypot(dx, dy) < LIFT || (Math.abs(dx) > Math.abs(dy) && e.pointerType === 'touch')) return;
      if (!this.open() || this.world!.locked) return;
      b.setPointerCapture(e.pointerId);
      this.glass.lift(id, b.querySelector('canvas'), label.textContent!);
      this.glass.drag(e.clientX, e.clientY);
    });
    let dropped = false;
    b.addEventListener('pointerup', () => {
      from = null;
      dropped = this.glass.holding;
      if (dropped) this.glass.drop();
    });
    b.addEventListener('pointercancel', () => { from = null; this.glass.letGo(); });
    b.addEventListener('click', () => {
      b.blur();
      if (dropped) return void (dropped = false);
      if (!this.open()) return;
      const world = this.world!;
      if (world.locked) return world.skip();
      this.skin?.click?.();
      // Nobody walks to what's in their own pocket, so that means a look at it.
      if (world.verb === 'walk') world.chooseVerb('whatis');
      world.pick(id);
    });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    return b;
  }
}
