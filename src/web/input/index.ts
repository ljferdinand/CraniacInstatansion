/** Everything a night can be played with besides a mouse and keys: fingers on big buttons, and controllers. One copy for every look. */
import type { World } from '../../core/world.ts';
import type { Deck, Page, View } from '../view.ts';
import { ACTIONS, type Action, type Controls, STANDARD, assign, controls, mark } from './controls.ts';
import { classicDeck } from './classic.ts';
import { Buttons, type Extra } from './deck.ts';
import { Glass } from './glass.ts';
import { Pad } from './pad.ts';

export interface Around {
  page: Page;
  world(): World | null;
  view(): View | null;
  demo(): boolean;
  settings(): void;
  extras: Extra[];
  kept: unknown;
  keep(c: Controls): void;
}
const $ = <T extends HTMLElement = HTMLElement>(selector: string): T => document.querySelector<T>(selector)!;

export class Input {
  private c: Controls;
  private readonly around: Around;
  private readonly glass: Glass;
  private readonly buttons: Buttons;
  private readonly pad: Pad;
  /** Somebody has touched the screen. */
  private touched = matchMedia('(pointer: coarse)').matches;
  private layout = '';
  private told = 0;
  private readonly tip = document.createElement('p');

  constructor(around: Around) {
    this.around = around;
    this.c = controls(around.kept);
    const stage = $('#stage');
    this.glass = new Glass({
      world: () => around.world()!, open: () => around.page.open, press: () => around.page.press(),
      frame: () => {
        const view = around.view();
        const deck = view ? view.deck : classicDeck;
        return deck ? { rows: this.large ? deck.rows : 200, top: deck.top } : null;
      },
    });
    stage.append(this.glass.root);
    this.buttons = new Buttons(this.glass, around.extras, () => around.page.open, () => around.settings());
    stage.after(this.buttons.root);
    this.tip.id = 'tip';
    this.tip.hidden = true;
    document.body.append(this.tip);
    this.pad = new Pad({
      world: () => around.world(), open: () => around.page.open, controls: () => this.c, view: () => around.view(), settings: () => around.settings(),
      target: () => (this.flat ? this.glass.root : Array.from(stage.querySelectorAll<HTMLElement>('canvas')).find((e) => !e.closest('#cover') && e.style.visibility !== 'hidden' && e.getClientRects().length)!),
      draws: () => !this.flat && !around.view()?.turn,
      menu: () => Array.from(document.querySelectorAll<HTMLElement>('dialog[open]')).at(-1) ?? (!$('#cover').hidden ? $('#cover') : around.demo() ? $('#projector') : null),
      held: (yes) => this.hint(yes),
    }, this.glass);
    document.addEventListener('pointerdown', (e) => {
      if (!e.isTrusted) return;
      this.pad.rest();
      if (e.pointerType === 'touch') this.touched = true;
    }, true);
    document.addEventListener('pointermove', (e) => { if (e.isTrusted && e.pointerType === 'mouse' && Math.hypot(e.movementX, e.movementY) > 3) this.pad.rest(); }, true);
    document.addEventListener('keydown', (e) => { if (e.isTrusted) this.pad.rest(); }, true);
    this.choices();
  }

  /** Whether there are big buttons. Not in a demo, which nobody has to play. */
  get large(): boolean {
    return !this.around.demo() && (this.c.large === 'on' || (this.c.large === 'auto' && this.touched));
  }
  /** Whether fingers go to the glass. A view without buttons of its own kind deals with them by itself. */
  private get flat(): boolean {
    const view = this.around.view();
    return this.large && (!view || !!view.deck);
  }

  frame(now: number): void {
    const world = this.around.world();
    this.fit();
    if (!world) return;
    // Nobody's mouse is over the picture.
    if (this.flat && world.mouse.x >= 0) world.moveMouse(-99, -99);
    if (this.flat) this.buttons.draw(world);
    this.pad.frame(now);
    this.glass.draw(now);
    if (this.told && now > this.told) {
      this.told = 0;
      this.tip.hidden = true;
    }
  }

  private fit(): void {
    const { body } = document;
    const view = this.around.view();
    const deck: Deck | undefined = view ? view.deck : classicDeck;
    const style = this.large ? getComputedStyle(body) : null;
    const [w, h] = style ? [body.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), window.innerHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)] : [0, 0];
    const layout = `${this.large} ${w} ${h} ${deck?.rows} ${deck?.top} ${this.c.side} ${window.devicePixelRatio}`;
    if (layout === this.layout) return;
    this.layout = layout;
    body.toggleAttribute('data-large', this.large);
    body.dataset.side = this.c.side;
    // What's under the game moves into the settings, and back.
    const footer = $('footer');
    if (this.large) $('#settings #carryOn').before(footer);
    else $('#settings').before(footer);
    if (!this.large) {
      delete body.dataset.plan;
      return;
    }
    if (deck) {
      body.style.setProperty('--rows', String(deck.rows));
      body.dataset.plan = this.buttons.fit(w, h, deck).kind;
    } else body.dataset.plan = w / h > 1.25 ? 'side' : 'below';
  }

  /** There's another World, or another look. */
  changed(): void {
    this.layout = '';
  }

  /** What to press, for whoever just picked up a controller. */
  private hint(yes: boolean): void {
    document.body.toggleAttribute('data-pad', yes);
    const hints = yes ? this.pad.hints() : [];
    $('#padHints').replaceChildren(...hints.map((h) => Object.assign(document.createElement('span'), { textContent: h })));
    this.tip.textContent = hints.join('   ');
    // Under the game they stay. Where there's no room for that, they go away again.
    this.tip.hidden = !yes || !this.large;
    this.told = this.tip.hidden ? 0 : performance.now() + 7000;
    this.relabel();
  }

  // ---- In the settings ----

  private set(to: Partial<Controls>): void {
    this.c = { ...this.c, ...to };
    this.around.keep(this.c);
    this.relabel();
  }
  private relabel(): void {
    const maker = this.c.maker === 'auto' ? this.pad.maker : this.c.maker;
    for (const b of Array.from(document.querySelectorAll<HTMLElement>('[data-action]'))) b.textContent = mark(maker, this.c.buttons[b.dataset.action as Action]);
  }
  private choices(): void {
    for (const e of Array.from(document.querySelectorAll<HTMLSelectElement | HTMLInputElement>('[data-control]'))) {
      const name = e.dataset.control as 'large' | 'side' | 'speed' | 'dead' | 'swap' | 'shake' | 'maker';
      const box = e instanceof HTMLInputElement && e.type === 'checkbox' ? e : null;
      if (box) box.checked = !!this.c[name];
      else e.value = String(this.c[name]);
      e.addEventListener('change', () => this.set({ [name]: box ? box.checked : e.type === 'range' ? Number(e.value) : e.value }));
    }
    $('#actions').replaceChildren(...(Object.keys(ACTIONS) as Action[]).map((a) => {
      const row = document.createElement('div');
      row.className = 'setting';
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.action = a;
      b.setAttribute('aria-label', `${ACTIONS[a]}: change the button`);
      b.addEventListener('click', () => {
        this.relabel();
        b.textContent = 'Press one...';
        this.pad.listen((button) => {
          // The D-pad and the sticks are spoken for.
          if (button < 10) this.set({ buttons: assign(this.c.buttons, a, button) });
          else this.relabel();
        });
      });
      row.append(Object.assign(document.createElement('span'), { textContent: ACTIONS[a] }), b);
      return row;
    }));
    $('#standard').addEventListener('click', () => this.set({ buttons: { ...STANDARD } }));
    $('#settings').addEventListener('close', () => { this.pad.listen(null); this.relabel(); });
    this.relabel();
  }
}
