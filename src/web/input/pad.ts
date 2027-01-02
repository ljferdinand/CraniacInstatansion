/**
 * A game controller. It moves a pointer of its own over whatever is on the page, so every look understands it, and adds the shortcuts a
 * pointer doesn't have: from thing to thing, verbs and belongings under the triggers, and a way through the menus and the letters.
 */
import { DOOMED, type World } from '../../core/world.ts';
import { inventory } from '../../core/logic.ts';
import { type Way, toward } from '../../core/reach.ts';
import { ROOM_TOP } from '../../format/screen.ts';
import type { View } from '../view.ts';
import { type Action, type Controls, type Maker, makerOf, mark, stick } from './controls.ts';
import type { Glass } from './glass.ts';

export interface Host {
  world(): World | null;
  open(): boolean;
  controls(): Controls;
  /** What takes the pointer now: the glass over the picture, or a view that deals with a mouse by itself. */
  target(): HTMLElement;
  /** Whether that draws a pointer of its own. */
  draws(): boolean;
  view(): View | null;
  /** What the menus are in: a dialog, the curtain, or the buttons of a demo. Nothing while the night goes on. */
  menu(): HTMLElement | null;
  settings(): void;
  /** Somebody picked up the controller, or put it down. */
  held(yes: boolean): void;
}

const DPAD: Record<Way, number> = { up: 12, down: 13, left: 14, right: 15 };
const WAYS = Object.keys(DPAD) as Way[];
/** Milliseconds until a direction that's held counts again, the first time and after that. */
const [PATIENT, QUICK] = [380, 110];
/** Points a second for each step of the speed setting, for a page 1,000 wide. */
const PACE = 130;

export class Pad {
  readonly cursor = document.createElement('div');
  private readonly wheel = document.createElement('div');
  private readonly host: Host;
  private readonly glass: Glass;
  private was: boolean[] = [];
  private now: boolean[] = [];
  private axes = [0, 0, 0, 0];
  private at = { x: -1, y: -1 };
  /** What the directions chose, until the stick moves again. */
  private chosen: string | null = null;
  private settled = '';
  private repeat: { way: Way; next: number } | null = null;
  private held: { kind: 'verbs' | 'pockets'; on: number } | null = null;
  private asked: ((button: number) => void) | null = null;
  private last = 0;
  private told: unknown = null;
  private ended = false;
  private letters: HTMLDialogElement | null = null;
  maker: Maker = 'xbox';
  active = false;

  constructor(host: Host, glass: Glass) {
    [this.host, this.glass] = [host, glass];
    this.cursor.id = 'cursor';
    this.cursor.hidden = true;
    this.wheel.id = 'wheel';
    this.wheel.hidden = true;
    document.body.append(this.cursor);
    addEventListener('gamepaddisconnected', () => {
      if (!this.active || this.pads().length) return;
      this.rest();
      // Batteries run out. The night waits.
      if (host.open()) host.settings();
    });
  }

  private pads(): Gamepad[] {
    // A page inside another one may not be allowed to ask.
    try { return Array.from(navigator.getGamepads?.() ?? []).filter((p): p is Gamepad => !!p?.connected); } catch { return []; }
  }
  /** Somebody uses something else now. */
  rest(): void {
    if (!this.active) return;
    this.active = false;
    this.cursor.hidden = true;
    this.glass.naming = false;
    this.shut();
    this.host.held(false);
  }
  /** The next button that's pressed goes here instead. */
  listen(heard: ((button: number) => void) | null): void { this.asked = heard; }

  private down(n: number): boolean { return !!this.now[n]; }
  private hit(n: number): boolean { return !!this.now[n] && !this.was[n]; }
  private does(a: Action): boolean { return this.hit(this.host.controls().buttons[a]); }
  private holds(a: Action): boolean { return this.down(this.host.controls().buttons[a]); }
  private shake(strong: number, ms: number, pad: Gamepad): void {
    if (!this.host.controls().shake) return;
    const { vibrationActuator } = pad as Gamepad & { vibrationActuator?: { playEffect(type: string, how: object): Promise<unknown> } };
    void vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: Math.min(1, strong + 0.2) })?.catch(() => {});
  }

  frame(now: number): void {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const pads = this.pads();
    if (!pads.length) return;
    // Whichever one is being used.
    const busy = (p: Gamepad) => p.buttons.some((b) => b.pressed) || p.axes.slice(0, 4).some((a) => Math.abs(a) > 0.5);
    const pad = pads.find(busy) ?? pads.find((p) => p.index === this.index) ?? pads[0];
    this.index = pad.index;
    this.was = this.now;
    this.now = pad.buttons.map((b) => b.pressed || b.value > 0.4);
    const { dead, swap, maker } = this.host.controls();
    const [l, r] = [stick(pad.axes[0] ?? 0, pad.axes[1] ?? 0, dead), stick(pad.axes[2] ?? 0, pad.axes[3] ?? 0, dead)];
    this.axes = swap ? [r.x, r.y, l.x, l.y] : [l.x, l.y, r.x, r.y];
    if (!this.active) {
      if (!busy(pad)) return;
      this.active = true;
      this.maker = maker === 'auto' ? makerOf(pad.id) : maker;
      this.host.held(true);
    }
    const name = maker === 'auto' ? makerOf(pad.id) : maker;
    if (name !== this.maker) {
      this.maker = name;
      this.host.held(true);
    }
    if (this.asked) {
      const button = this.now.findIndex((on, i) => on && !this.was[i]);
      if (button < 0) return;
      const heard = this.asked;
      this.asked = null;
      return heard(button);
    }
    const menu = this.letters ?? this.host.menu();
    if (menu) {
      this.shut();
      this.cursor.hidden = true;
      this.glass.naming = false;
      return this.browse(menu, now);
    }
    const world = this.host.world();
    if (!world) return;
    this.feel(world, pad);
    this.play(world, now, dt, pad);
  }
  private index = 0;

  /** A nudge when something goes wrong, and when it's all over. */
  private feel(world: World, pad: Gamepad): void {
    if (world.speech !== this.told) {
      this.told = world.speech;
      if (world.speech?.text.replaceAll('\n', ' ') === DOOMED) this.shake(0.5, 250, pad);
    }
    if (!!world.state.ended !== this.ended) {
      this.ended = !!world.state.ended;
      if (this.ended) this.shake(0.9, 600, pad);
    }
  }

  /** A direction, as often as it should count: from the D-pad, and if asked from the stick too. */
  private way(now: number, sticks: boolean): Way | null {
    const [x, y] = this.axes;
    let way = WAYS.find((w) => this.down(DPAD[w])) ?? null;
    if (!way && sticks && Math.hypot(x, y) > 0.35) way = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
    if (!way) {
      this.repeat = null;
      return null;
    }
    if (this.repeat?.way === way && now < this.repeat.next) return null;
    this.repeat = { way, next: now + (this.repeat?.way === way ? QUICK : PATIENT) };
    return way;
  }

  // ---- While the night goes on ----

  private play(world: World, now: number, dt: number, pad: Gamepad): void {
    const { host } = this;
    if (this.does('menu')) return host.settings();
    const open = host.open() && !world.locked;
    this.glass.naming = open && this.holds('names');

    const want = open && this.holds('verbs') ? 'verbs' : open && this.holds('pockets') ? 'pockets' : null;
    if (want !== (this.held?.kind ?? null)) {
      // Letting go chooses.
      if (this.held && open && !want) this.take(world);
      this.shut();
      if (want) this.show(want, world);
    }
    if (this.held) return this.choose(world, now);

    const stage = document.querySelector<HTMLElement>('#stage')!.getBoundingClientRect();
    if (this.at.x < 0) this.at = { x: stage.left + stage.width / 2, y: stage.top + stage.height * 0.4 };
    const view = host.view();
    if (view?.turn) {
      view.turn(this.axes[2], this.axes[3]);
      if (this.hit(10)) this.key('l');
      if (this.hit(11)) this.key('m');
    }
    const [x, y] = [this.axes[0] + (view?.turn ? 0 : this.axes[2]), this.axes[1] + (view?.turn ? 0 : this.axes[3])];
    const away = Math.hypot(x, y) > 0;
    const way = open ? this.way(now, false) : null;
    if (way) {
      this.chosen = null;
      if (view?.glance) {
        if (way === 'left' || way === 'right') this.chosen = view.glance(way === 'left' ? -1 : 1);
      } else this.jump(world, way);
    } else if (away) {
      this.chosen = null;
      // Slower over something, so that it's easy to stop on.
      const slow = world.first || world.second ? 0.5 : 1;
      const pace = host.controls().speed * PACE * (Math.max(stage.width, 320) / 1000) * slow * dt;
      const all = [stage, ...Array.from(document.querySelectorAll('#deck > *')).map((e) => e.getBoundingClientRect())].filter((b) => b.width);
      const edge = (k: 'left' | 'top' | 'right' | 'bottom', pick: (...n: number[]) => number) => pick(...all.map((b) => b[k]));
      this.at = { x: clamp(this.at.x + x * pace, edge('left', Math.min) + 1, edge('right', Math.max) - 1), y: clamp(this.at.y + y * pace, edge('top', Math.min) + 1, edge('bottom', Math.max) - 1) };
    } else if (open && !this.chosen && !view?.turn) this.settle(world, dt);
    const under = this.under();
    if (!this.chosen || !view?.glance) this.send('pointermove', under);

    const on = world.locked ? '' : (world.wantsSecond ? world.second : world.first) ?? '';
    if (on !== this.settled) {
      if (on && away) this.shake(0.05, 14, pad);
      this.settled = on;
    }
    this.cursor.hidden = host.draws() && under === host.target();
    this.cursor.style.transform = `translate(${this.at.x}px, ${this.at.y}px)`;
    this.cursor.toggleAttribute('data-on', !!on);
    this.cursor.toggleAttribute('data-busy', world.locked);

    if (this.does('act')) {
      if (world.locked) return world.skip();
      if (!host.open()) return;
      if (this.chosen && world.inReach(this.chosen)) return world.pick(this.chosen);
      if (under instanceof HTMLButtonElement) return under.click();
      this.send('pointerdown', under);
      this.send('pointerup', under);
      return;
    }
    if (this.does('cancel')) return world.locked ? world.skip() : world.chooseVerb('walk');
    if (!open) return;
    if (this.does('look')) {
      const id = this.chosen ?? world.second ?? (world.wantsSecond ? null : world.first);
      if (!id) return;
      world.chooseVerb('whatis');
      return world.pick(id);
    }
    if (this.does('newkid')) return world.chooseVerb('newkid');
    for (const [a, by] of [['before', -1], ['after', 1]] as const) if (this.does(a)) {
      const verbs = world.ix.game.verbs.filter((v) => v.id !== 'newkid' && !world.state.dropped.includes(v.id));
      world.chooseVerb(verbs[(verbs.findIndex((v) => v.id === world.verb) + by + verbs.length) % verbs.length].id);
    }
  }
  private key(key: string): void {
    for (const type of ['keydown', 'keyup']) document.dispatchEvent(new KeyboardEvent(type, { key }));
  }

  private jump(world: World, way: Way): void {
    const from = this.glass.where(0, ROOM_TOP);
    const unit = this.glass.root.getBoundingClientRect().width / 320;
    if (!from) return;
    const next = toward(world, { x: (this.at.x - from.x) / unit, y: (this.at.y - from.y) / unit + ROOM_TOP }, way);
    if (next) this.at = this.glass.where(next.at.x + 0.5, next.at.y + 0.5)!;
  }
  /** Comes to rest on whatever it stopped next to. */
  private settle(world: World, dt: number): void {
    if (this.under() !== this.host.target() || this.glass.find(this.at.x, this.at.y, 0)) return;
    const id = this.glass.find(this.at.x, this.at.y, 14);
    const box = id && world.verb !== 'walk' ? this.glass.box(id) : null;
    if (!box) return;
    const to = { x: clamp(this.at.x, box.left + 2, box.right - 2), y: clamp(this.at.y, box.top + 2, box.bottom - 2) };
    const part = Math.min(1, dt * 12);
    this.at = { x: this.at.x + (to.x - this.at.x) * part, y: this.at.y + (to.y - this.at.y) * part };
  }
  private under(): Element {
    const target = this.host.target();
    const found = document.elementFromPoint(this.at.x, this.at.y);
    return found?.closest('#stage button, #deck button') ?? target;
  }
  private send(type: string, to: Element): void {
    const how = { clientX: this.at.x, clientY: this.at.y, pointerId: 999, pointerType: 'mouse', bubbles: true, cancelable: true, button: 0, buttons: type === 'pointerdown' ? 1 : 0 };
    if (to !== this.over) {
      this.over?.dispatchEvent(new PointerEvent('pointerleave', { ...how, bubbles: false }));
      to.dispatchEvent(new PointerEvent('pointerenter', { ...how, bubbles: false }));
      this.over?.removeAttribute('data-under');
      if (to instanceof HTMLButtonElement) to.setAttribute('data-under', '');
      this.over = to;
    }
    if (!(to instanceof HTMLButtonElement)) to.dispatchEvent(new PointerEvent(type, how));
  }
  private over: Element | null = null;

  // ---- The verbs and belongings, while a trigger is held ----

  private show(kind: 'verbs' | 'pockets', world: World): void {
    const { ix, state } = world;
    const mine = inventory(state, state.ego);
    const all = kind === 'verbs' ? ix.game.verbs.map((v) => ({ id: v.id, name: v.name, gone: state.dropped.includes(v.id) })) : mine.map((id) => ({ id, name: ix.object(id).name, gone: false }));
    this.held = { kind, on: kind === 'verbs' ? Math.max(0, all.findIndex((v) => v.id === world.verb)) : 0 };
    this.wheel.dataset.kind = kind;
    this.wheel.replaceChildren(...all.map(({ id, name, gone }) => {
      const b = document.createElement('span');
      b.dataset.it = id;
      b.textContent = name;
      b.toggleAttribute('data-gone', gone);
      return b;
    }));
    if (!all.length) this.wheel.textContent = `${ix.actor(state.ego).name} isn't carrying anything.`;
    document.querySelector('#stage')!.append(this.wheel);
    this.wheel.hidden = false;
    this.light();
  }
  private light(): void {
    Array.from(this.wheel.children).forEach((c, i) => c.toggleAttribute('data-on', i === this.held?.on));
    this.wheel.children[this.held?.on ?? 0]?.scrollIntoView({ block: 'nearest' });
  }
  private choose(world: World, now: number): void {
    const way = this.way(now, true);
    const held = this.held!;
    const count = this.wheel.children.length;
    if (way && count) {
      const across = held.kind === 'verbs' ? 5 : 4;
      const to = held.on + { left: -1, right: 1, up: -across, down: across }[way];
      const row = Math.floor(held.on / across) === Math.floor(to / across);
      if (to >= 0 && to < count && (row || way === 'up' || way === 'down') && !this.wheel.children[to].hasAttribute('data-gone')) held.on = to;
      this.light();
    }
    // A thing can be looked at without using it.
    const id = (this.wheel.children[held.on] as HTMLElement | undefined)?.dataset.it;
    if (held.kind === 'pockets' && id && this.does('look')) {
      this.held = { kind: 'pockets', on: -1 };
      this.wheel.hidden = true;
      world.chooseVerb('whatis');
      world.pick(id);
    }
    if (this.does('cancel')) {
      held.on = -1;
      this.light();
    }
  }
  private take(world: World): void {
    const id = (this.wheel.children[this.held!.on] as HTMLElement | undefined)?.dataset.it;
    if (!id) return;
    if (this.held!.kind === 'verbs') return void (id === world.verb || world.chooseVerb(id));
    // With no verb chosen, it's most likely meant for using.
    if (world.verb === 'walk') {
      world.chooseVerb('use');
      if (!world.state.dropped.includes('use')) return world.pick(id);
    } else world.pick(id);
  }
  private shut(): void {
    this.held = null;
    this.wheel.hidden = true;
  }

  // ---- Menus: from button to button ----

  private browse(menu: HTMLElement, now: number): void {
    const all = Array.from(menu.querySelectorAll<HTMLElement>('button, select, input, summary, textarea')).filter((e) => !(e as HTMLButtonElement).disabled && e.getClientRects().length && (e as HTMLInputElement).type !== 'file');
    const on = all.includes(document.activeElement as HTMLElement) ? (document.activeElement as HTMLElement) : null;
    const focus = (e: HTMLElement | undefined) => {
      e?.focus({ focusVisible: true } as FocusOptions);
      e?.scrollIntoView({ block: 'nearest' });
    };
    if (this.does('cancel') || (this.does('menu') && !this.letters)) {
      if (this.letters) return this.spell(null);
      if (menu instanceof HTMLDialogElement) return menu.close();
      if (this.does('menu')) this.host.settings();
      return;
    }
    const way = this.way(now, true);
    if (way) {
      if (!on) return focus(all.find((e) => e.id === 'start') ?? all[0]);
      const by = way === 'left' || way === 'up' ? -1 : 1;
      if ((way === 'left' || way === 'right') && turn(on, by)) return;
      const a = on.getBoundingClientRect();
      const flat = way === 'left' || way === 'right';
      let best: { e: HTMLElement; cost: number } | null = null;
      for (const e of all) {
        if (e === on) continue;
        const b = e.getBoundingClientRect();
        const ahead = flat ? (by > 0 ? b.left - a.right : a.left - b.right) : by > 0 ? b.top - a.bottom : a.top - b.bottom;
        if (ahead < -6) continue;
        const aside = flat ? Math.max(0, b.top - a.bottom, a.top - b.bottom) * 4 + Math.abs(b.top + b.bottom - a.top - a.bottom) / 2 : Math.max(0, b.left - a.right, a.left - b.right) + Math.abs(b.left + b.right - a.left - a.right) / 20;
        if (!best || ahead * 2 + aside < best.cost) best = { e, cost: ahead * 2 + aside };
      }
      return focus(best?.e);
    }
    if (!this.does('act')) return;
    if (!on) return focus(all.find((e) => e.id === 'start') ?? all[0]);
    if (on instanceof HTMLInputElement && ['text', 'search'].includes(on.type)) return this.write(on);
    if (on instanceof HTMLSelectElement) return void turn(on, 1);
    on.click();
  }

  /** Letters to pick from, for whoever has no keyboard. */
  private write(into: HTMLInputElement): void {
    const d = document.createElement('dialog');
    d.id = 'letters';
    d.setAttribute('aria-label', 'Letters');
    const shown = document.createElement('output');
    shown.textContent = into.value || ' ';
    const keys = document.createElement('div');
    const put = (v: string) => { into.value = v.slice(0, into.maxLength > 0 ? into.maxLength : 80); shown.textContent = into.value || ' '; };
    const key = (label: string, press: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', press);
      keys.append(b);
    };
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') key(ch, () => put(into.value + ch));
    key('Space', () => put(`${into.value} `));
    key('Back', () => put(into.value.slice(0, -1)));
    key('Done', () => this.spell(into));
    d.append(shown, keys);
    d.addEventListener('close', () => { this.letters = null; d.remove(); into.focus(); });
    document.body.append(d);
    d.showModal();
    this.letters = d;
  }
  private spell(into: HTMLInputElement | null): void {
    this.letters?.close();
    if (!into) return;
    if (into.form) into.form.requestSubmit();
    else into.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  }

  /** What the buttons do, by what's printed on them. */
  hints(): string[] {
    const { buttons } = this.host.controls();
    const on = (a: Action) => mark(this.maker, buttons[a]);
    const looks = this.host.view()?.turn;
    return [
      `${on('act')}: do it`, `${on('cancel')}: cancel`, `${on('look')}: What is`, `${on('newkid')}: New kid`, `Hold ${on('verbs')}: verbs`, `Hold ${on('pockets')}: your things`,
      `${on('before')} and ${on('after')}: next verb`, looks ? `${mark(this.maker, 10)}: light. ${mark(this.maker, 11)}: cameras` : `Hold ${on('names')}: name everything`, `${on('menu')}: Settings`,
    ];
  }
}

const clamp = (v: number, low: number, high: number): number => Math.max(low, Math.min(high, v));
/** Moves a list or a slider on by one. */
function turn(e: HTMLElement, by: number): boolean {
  if (e instanceof HTMLSelectElement) {
    const n = e.options.length;
    e.selectedIndex = (e.selectedIndex + by + n) % n;
  } else if (e instanceof HTMLInputElement && e.type === 'range') {
    if (by > 0) e.stepUp();
    else e.stepDown();
    e.dispatchEvent(new Event('input', { bubbles: true }));
  } else return false;
  e.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}
