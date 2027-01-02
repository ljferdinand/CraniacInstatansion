/**
 * What lies over the picture: it takes fingers in, and shows names, rings and whatever is being dragged.
 * A finger acts when it lifts. Until then it can slide to something else, or off everything to call it off.
 */
import { boxes, near, obvious, offer } from '../../core/reach.ts';
import type { World } from '../../core/world.ts';
import { ROOM_H, ROOM_TOP, SCREEN_W } from '../../format/screen.ts';

export interface Host {
  world(): World;
  open(): boolean;
  /** For a tap while it isn't open. */
  press(): void;
  /** How many rows of the classic screen show, and where the room starts among them. Nothing for a view that isn't a flat picture. */
  frame(): { rows: number; top: number } | null;
}

/** Holding still for this long names everything, in milliseconds. */
const HOLD = 450;
/** The longest between two taps that belong together. */
const TWICE = 350;
/** How far a finger may wander and still be still, in points. */
const STILL = 9;
/** How far off a fingertip may be: when a verb is waiting for something, and when a tap next to something means the floor. */
const [EAGER, EASY] = [26, 12];

export class Glass {
  readonly root = document.createElement('div');
  private readonly label = document.createElement('div');
  private readonly ring = document.createElement('div');
  private readonly names = document.createElement('div');
  private readonly ghost = document.createElement('div');
  private readonly host: Host;
  private down: { id: number; x: number; y: number; since: number; moved: boolean; named: boolean; touch: boolean; right: boolean } | null = null;
  private target: string | null = null;
  private last: { id: string; at: number; idle: boolean } | null = null;
  private carry: { item: string; verb: string; x: number; y: number } | null = null;
  /** Everything is named for as long as a button is held. */
  naming = false;
  private named = '';

  constructor(host: Host) {
    this.host = host;
    this.root.id = 'glass';
    this.label.className = 'label';
    this.ring.className = 'ring';
    this.names.className = 'names';
    this.ghost.className = 'ghost';
    this.label.hidden = this.ring.hidden = this.ghost.hidden = true;
    this.root.append(this.names, this.ring, this.label);
    document.body.append(this.ghost);
    this.root.addEventListener('pointerdown', (e) => this.press(e));
    this.root.addEventListener('pointermove', (e) => this.move(e));
    this.root.addEventListener('pointerup', (e) => this.release(e));
    this.root.addEventListener('pointercancel', () => this.cancel());
    this.root.addEventListener('pointerleave', () => { if (!this.down) this.aim(null); });
    this.root.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ---- From the page to the room and back ----

  /** A point on the page, as the classic screen counts. */
  private spot(x: number, y: number): { x: number; y: number; unit: number } | null {
    const f = this.host.frame();
    const box = this.root.getBoundingClientRect();
    if (!f || !box.width) return null;
    const unit = box.width / SCREEN_W;
    return { x: (x - box.left) / unit, y: (y - box.top) / unit - f.top + ROOM_TOP, unit };
  }
  /** And from there to the page. */
  where(x: number, y: number): { x: number; y: number } | null {
    const f = this.host.frame();
    const box = this.root.getBoundingClientRect();
    if (!f) return null;
    const unit = box.width / SCREEN_W;
    return { x: box.left + x * unit, y: box.top + (y - ROOM_TOP + f.top) * unit };
  }
  /** What's at a point on the page, give or take so many points. */
  find(x: number, y: number, reach: number): string | null {
    const at = this.spot(x, y);
    if (!at || at.x < 0 || at.x >= SCREEN_W || at.y < ROOM_TOP || at.y >= ROOM_TOP + ROOM_H) return null;
    return near(this.host.world(), at.x, at.y, reach / at.unit);
  }

  /** Where something shows on the page. */
  box(id: string): { left: number; top: number; right: number; bottom: number } | null {
    const b = boxes(this.host.world()).find((x) => x.id === id);
    const [from, to] = b ? [this.where(b.x, b.y), this.where(b.x + b.w, b.y + b.h)] : [];
    return from && to ? { left: from.x, top: from.y, right: to.x, bottom: to.y } : null;
  }

  private aim(id: string | null): void {
    this.target = id;
    this.host.world().aim(id);
  }
  private get reach(): number {
    const w = this.host.world();
    return w.verb !== 'walk' || w.wantsSecond ? EAGER : EASY;
  }

  // ---- One finger on the picture ----

  private press(e: PointerEvent): void {
    e.preventDefault();
    if (this.down || this.carry) return;
    // A controller's pointer isn't one that can be held on to.
    if (e.isTrusted) this.root.setPointerCapture(e.pointerId);
    this.down = { id: e.pointerId, x: e.clientX, y: e.clientY, since: performance.now(), moved: false, named: false, touch: e.pointerType === 'touch', right: e.button === 2 };
    if (this.host.open() && !this.host.world().locked) this.aim(this.find(e.clientX, e.clientY, this.down.touch ? this.reach : 0));
  }
  private move(e: PointerEvent): void {
    if (!this.host.open() || this.host.world().locked) return;
    const d = this.down;
    if (!d) {
      if (e.pointerType !== 'touch') this.aim(this.find(e.clientX, e.clientY, 0));
      return;
    }
    if (e.pointerId !== d.id) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < STILL) return;
    d.moved = true;
    [d.x, d.y] = [e.clientX, e.clientY];
    this.aim(this.find(d.x, d.y, d.touch ? this.reach : 0));
  }
  private release(e: PointerEvent): void {
    const d = this.down;
    if (!d || e.pointerId !== d.id) return;
    this.down = null;
    const world = this.host.world();
    if (!this.host.open()) return this.host.press();
    if (world.locked) return world.skip();
    const { target } = this;
    if (d.touch) this.target = null;
    // Looking around isn't asking for anything.
    if (d.named && !d.moved) return void this.aim(null);
    const now = performance.now();
    if (target) {
      const again = this.last?.id === target && now - this.last.at < TWICE && this.last.idle && world.verb === 'walk';
      this.last = { id: target, at: now, idle: world.verb === 'walk' && !again };
      if (d.right) world.chooseVerb('whatis');
      // Whoever taps a way out twice is only in a hurry.
      else if (again) {
        if (!world.ix.actors.has(target) && world.ix.traits(target).includes('way')) return;
        world.chooseVerb(obvious(world, target));
      }
      return world.pick(target);
    }
    this.last = null;
    const at = this.spot(e.clientX, e.clientY);
    if (!at) return;
    // Slid off everything: never mind.
    if (d.moved && d.touch && (world.verb !== 'walk' || at.x < 0 || at.x >= SCREEN_W || at.y < ROOM_TOP || at.y >= ROOM_TOP + ROOM_H)) return void world.aim(null);
    if (at.y >= ROOM_TOP && at.y < ROOM_TOP + ROOM_H) world.walk({ x: Math.round(at.x) + world.scroll, y: Math.round(at.y) - ROOM_TOP });
  }
  private cancel(): void {
    this.down = null;
    this.aim(null);
  }

  // ---- Something out of a pocket ----

  get holding(): boolean { return !!this.carry; }
  lift(item: string, picture: HTMLCanvasElement | null, name: string): void {
    const world = this.host.world();
    this.carry = { item, verb: world.verb, x: 0, y: 0 };
    world.chooseVerb('walk');
    const c = picture && document.createElement('canvas');
    if (c) {
      [c.width, c.height] = [picture.width, picture.height];
      c.getContext('2d')!.drawImage(picture, 0, 0);
    }
    this.ghost.replaceChildren(c || name);
    this.ghost.hidden = false;
    navigator.vibrate?.(8);
  }
  drag(x: number, y: number): void {
    if (!this.carry) return;
    Object.assign(this.carry, { x, y });
    this.ghost.style.transform = `translate(${x}px, ${y}px)`;
    const world = this.host.world();
    if (world.locked) return this.letGo();
    const other = document.elementFromPoint(x, y)?.closest<HTMLElement>('#deck [data-id]')?.dataset.id;
    const onto = other && other !== this.carry.item ? other : this.find(x, y, EAGER);
    const meant = offer(world, this.carry.item, onto, this.carry.verb);
    if (!meant) {
      // It isn't for using with things. Say so by not offering it.
      if (world.verb !== 'walk') world.chooseVerb('walk');
      return this.aim(null);
    }
    if (world.verb !== meant.verb || !world.wantsSecond) {
      world.chooseVerb(meant.verb);
      world.pick(meant.a);
    }
    this.aim(onto);
  }
  drop(): void {
    const { target } = this;
    const world = this.host.world();
    this.carry = null;
    this.ghost.hidden = true;
    this.target = null;
    if (world.locked || !this.host.open()) return;
    if (target && world.wantsSecond) world.pick(target);
    else world.chooseVerb('walk');
  }
  letGo(): void {
    if (!this.carry) return;
    this.target = null;
    this.drop();
  }

  // ---- Every frame ----

  draw(now: number): void {
    const world = this.host.world();
    const f = this.host.frame();
    const d = this.down;
    const open = this.host.open() && !world.locked && !!f;
    if (!open && this.carry) this.letGo();
    if (d && open && !d.moved && !d.right && !d.named && now - d.since > HOLD) {
      d.named = true;
      navigator.vibrate?.(8);
    }
    this.every(open && (this.naming || !!d?.named), world);

    // The name goes above the finger, where the hand doesn't cover it.
    const finger = this.carry ?? (d?.touch ? d : null);
    const id = open && finger ? this.target : null;
    const box = id ? boxes(world).find((b) => b.id === id) : null;
    this.label.hidden = !id || (!!d?.named && !d.moved);
    this.ring.hidden = !box || (!!d?.named && !d.moved);
    if (!finger || !id) return;
    const page = this.root.getBoundingClientRect();
    const name = world.ix.thing(id).name;
    if (this.label.textContent !== name) this.label.textContent = name;
    const half = this.label.offsetWidth / 2;
    const x = Math.max(half + 2, Math.min(page.width - half - 2, finger.x - page.left));
    const y = finger.y - page.top - 54 - this.label.offsetHeight;
    // Against the top of the picture there's no room above, so it moves over.
    this.label.style.transform = y >= 2 ? `translate(${x - half}px, ${y}px)` : `translate(${finger.x - page.left > page.width / 2 ? Math.max(2, finger.x - page.left - 60 - half * 2) : Math.min(page.width - half * 2 - 2, finger.x - page.left + 60)}px, 2px)`;
    if (box) this.around(this.ring, box);
  }

  private around(e: HTMLElement, b: { x: number; y: number; w: number; h: number }): void {
    const page = this.root.getBoundingClientRect();
    const at = this.where(b.x, b.y)!;
    const unit = page.width / SCREEN_W;
    Object.assign(e.style, { left: `${at.x - page.left}px`, top: `${at.y - page.top}px`, width: `${b.w * unit}px`, height: `${b.h * unit}px` });
  }

  /** A ring and a name on everything there is. */
  private every(on: boolean, world: World): void {
    const all = on ? boxes(world) : [];
    const key = all.map((b) => `${b.id} ${b.x}`).join();
    if (key === this.named) return;
    this.named = key;
    this.names.replaceChildren(...all.flatMap((b) => {
      const [ring, tag] = [document.createElement('i'), document.createElement('b')];
      this.around(ring, b);
      tag.textContent = world.ix.thing(b.id).name;
      return [ring, tag];
    }));
    // Each name goes on its thing, or as near to it as the others leave room for.
    const page = this.root.getBoundingClientRect();
    const taken: { x: number; y: number; w: number; h: number }[] = [];
    const tags = Array.from(this.names.querySelectorAll('b')).map((tag, i) => ({ tag, b: all[i], w: tag.offsetWidth, h: tag.offsetHeight }));
    for (const { tag, b, w, h } of tags.sort((p, q) => p.b.w * p.b.h - q.b.w * q.b.h)) {
      const at = this.where(b.at.x, b.at.y)!;
      const [cx, cy] = [Math.max(2, Math.min(page.width - w - 2, at.x - page.left - w / 2)), at.y - page.top - h / 2];
      const tries = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6].flatMap((n) => [0, -0.5, 0.5].map((m) => ({ x: cx + m * w, y: cy + n * (h + 1), w, h })));
      const free = tries.find((t) => t.x >= 0 && t.x + w <= page.width && t.y >= 0 && t.y + h <= page.height && !taken.some((o) => t.x < o.x + o.w && o.x < t.x + w && t.y < o.y + o.h && o.y < t.y + h)) ?? { x: cx, y: cy, w, h };
      taken.push(free);
      tag.style.transform = `translate(${free.x}px, ${free.y}px)`;
    }
  }
}
