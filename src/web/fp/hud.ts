/** Everything written on the glass: the verbs, the pockets, who is talking, and the monitor. */
import type { World } from '../../core/world.ts';
import { inventory } from '../../core/logic.ts';
import creepster from '@fontsource/creepster/files/creepster-latin-400-normal.woff2';
import elite from '@fontsource/special-elite/files/special-elite-latin-400-normal.woff2';
import { PALETTE } from '../../format/screen.ts';
import { CAMERAS } from './places.ts';

export const FONTS = `
@font-face { font-family: Creepster; src: url(${creepster}); }
@font-face { font-family: "Special Elite"; src: url(${elite}); }`;

const CSS = `
#stage[data-view=windshield] { max-width: 1500px; width: min(100%, calc((100vh - 90px) * 1.6)); }
.fp { position: absolute; inset: 0; z-index: 0; overflow: hidden; background: #000; color: #efe6cf; font: 17px/1.25 "Special Elite", monospace; user-select: none; -webkit-user-select: none; container-type: inline-size; }
.fp > canvas { position: absolute; inset: 0; width: 100%; height: 100%; aspect-ratio: auto; image-rendering: auto; cursor: crosshair; }
.fp button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; text-align: left; }
.fp-low { position: absolute; inset: auto 0 0; padding: 46px 2.2% 1.4%; background: linear-gradient(transparent, #000b 45%, #000d); pointer-events: none; transition: opacity .3s; }
.fp-low > * { pointer-events: auto; }
.fp-said { min-height: 1.35em; text-align: center; font-size: 1.12em; color: #ffd98a; text-shadow: 0 2px 3px #000; pointer-events: none; }
.fp-rows { display: flex; gap: 3%; align-items: end; justify-content: space-between; pointer-events: none; }
.fp-rows > * { pointer-events: auto; }
.fp-verbs { display: grid; grid-template-columns: repeat(5, auto); gap: 5px 6px; }
.fp-verbs button { padding: 5px 9px 2px; background: #d9c9a0; color: #231a10; box-shadow: 0 1px 3px #000; min-width: 4.6em; transform: rotate(var(--lean)); }
.fp-verbs button:hover, .fp-verbs button:focus-visible { background: #fff3cf; }
.fp-verbs button[aria-pressed=true] { background: #b3221c; color: #fff; }
.fp-verbs button[data-gone] { visibility: hidden; }
.fp-pockets { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; max-width: 48%; max-height: 150px; overflow: auto; }
.fp-pockets button { width: 92px; text-align: center; font-size: 11px; line-height: 1.1; overflow-wrap: anywhere; padding: 2px 0 4px; letter-spacing: -.02em; background: #0008; border: 1px solid #efe6cf33; }
.fp-pockets button:hover, .fp-pockets button:focus-visible, .fp-pockets button[data-on] { border-color: #ffd98a; background: #3a2c14cc; }
.fp-pockets img { display: block; width: 56px; height: 56px; margin: 0 auto; }
.fp-talk { position: absolute; inset: 3% 25% auto; text-align: center; font-size: 1.4em; line-height: 1.3; text-shadow: 0 0 6px #000, 0 2px 3px #000; pointer-events: none; }
.fp-talk b { display: block; font: 0.78em/1.2 Creepster, Impact; letter-spacing: .12em; }
.fp-talk span { background: #0007; box-decoration-break: clone; -webkit-box-decoration-break: clone; padding: 2px 10px; }
.fp-corner { position: absolute; font-size: .95em; text-shadow: 0 1px 2px #000; }
.fp-clock { right: 2%; top: 3%; font: 1.7em Creepster, Impact; letter-spacing: .06em; pointer-events: none; }
#stage:has(#gear) .fp-clock { right: calc(2% + 52px); }
.fp-power { left: 2%; top: 3%; pointer-events: none; }
.fp-tools { left: 50%; bottom: 1.4%; transform: translateX(-50%); display: flex; flex-direction: column; gap: 5px; }
.fp-tools button, .fp-more button { padding: 5px 12px 2px; background: #000a; border: 1px solid #efe6cf66; text-align: center; white-space: nowrap; }
.fp-tools button:hover, .fp-tools button:focus-visible, .fp-more button:hover, .fp-more button:focus-visible { background: #efe6cf; color: #14100c; }
.fp-more { left: 2%; top: calc(3% + 1.6em); display: flex; gap: 6px; font-size: .82em; opacity: .55; }
.fp-more:hover, .fp-more:focus-within { opacity: 1; }
.fp-map { position: absolute; right: 2.5%; bottom: 13%; width: min(37%, 440px); aspect-ratio: 1.5; border: 2px solid #b8ffd066; background: #04140c99; color: #c8ffdc; }
.fp-map button { position: absolute; transform: translate(-50%, -50%); padding: 5px 8px 2px; border: 1px solid #b8ffd088; background: #0a2416; font-size: 12px; line-height: 1.1; text-align: center; }
.fp-map button:hover, .fp-map button:focus-visible { background: #1d5a38; }
.fp-map button[aria-pressed=true] { background: #b8ffd0; color: #04140c; }
.fp-map i { display: block; min-height: 1em; font-style: normal; color: #ffd98a; }
.fp-map button[aria-pressed=true] i { color: #7a1c10; }
.fp-who { position: absolute; left: 2.5%; bottom: 13%; display: grid; gap: 6px; }
.fp-who button { padding: 6px 12px 3px; background: #0a2416; border: 1px solid #b8ffd088; color: #c8ffdc; }
.fp-who button:hover, .fp-who button:focus-visible { background: #1d5a38; }
.fp-who button:disabled { opacity: .55; cursor: default; }
.fp-cam { left: 2.5%; top: 3%; color: #d8ffe6; pointer-events: none; font-size: 1.15em; }
.fp-six { position: absolute; inset: 0; display: grid; place-items: center; font: 17cqw/1 Creepster, Impact; color: #fff3cf; background: #000c; pointer-events: none; animation: fp-in 1.6s; }
@keyframes fp-in { from { opacity: 0; } }
.fp [hidden] { display: none; }
@media (max-width: 1000px) { .fp { font-size: 14px; } .fp-pockets button { width: 66px; } .fp-pockets img { width: 40px; height: 40px; } .fp-verbs button { min-width: 0; padding: 5px 6px 2px; } }
@media (max-width: 900px) {
  #stage[data-view=windshield] { aspect-ratio: auto; height: calc(min(78vw, 60vh) + 236px); }
  .fp { font-size: 14px; }
  .fp > canvas, .fp-six { inset: 0 0 236px; height: calc(100% - 236px); }
  .fp-low { background: #120d08; height: 236px; box-sizing: border-box; padding: 6px 8px; }
  .fp-rows { display: block; }
  .fp-verbs { grid-template-columns: repeat(5, 1fr); }
  .fp-verbs button { padding: 7px 1px 4px; min-width: 0; text-align: center; font-size: 12.5px; }
  .fp-pockets { max-width: none; margin-top: 8px; flex-wrap: nowrap; justify-content: flex-start; }
  .fp-pockets button { flex: 0 0 62px; }
  .fp-talk { inset: 13% 3% auto; font-size: 1.05em; }
  .fp-tools { bottom: 242px; flex-direction: row; }
  .fp-map { bottom: 6px; right: 6px; width: 62%; height: 222px; aspect-ratio: auto; }
  .fp-map button { font-size: 10.5px; padding: 5px 3px 2px; max-width: 58px; }
  .fp-who { bottom: 12px; left: 6px; }
}
[data-large] #stage[data-view=windshield] { width: 100%; height: 100%; max-width: none; aspect-ratio: auto; }
[data-large] .fp { --low: 312px; font-size: 15px; }
[data-large] :is(.fp-verbs, .fp-tools, .fp-more, .fp-who, .fp-map) button { min-height: 44px; min-width: 44px; }
[data-large] .fp-low { background: #120d08; box-sizing: border-box; padding: 6px 0; height: var(--low); display: flex; flex-direction: column; }
[data-large] .fp-rows { display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 8px; flex: 1; min-height: 0; }
[data-large] .fp-verbs { grid-template-columns: repeat(5, 1fr); }
[data-large] .fp-verbs button { text-align: center; padding: 4px 1px 2px; font-size: 13.5px; }
[data-large] .fp-pockets { max-width: none; max-height: none; margin: 0; flex: 1; min-height: 76px; flex-wrap: nowrap; justify-content: flex-start; overflow: auto hidden; touch-action: pan-x; }
[data-large] .fp-pockets button { flex: 0 0 76px; }
[data-large] .fp-clock { right: 2%; }
[data-large] .fp-menu { display: block; }
[data-large] .fp > canvas, [data-large] .fp-six { inset: 0 0 var(--low); height: calc(100% - var(--low)); }
[data-large] .fp-tools { bottom: calc(var(--low) + 6px); flex-direction: row; }
[data-large] .fp-map { width: 62%; height: calc(var(--low) - 16px); bottom: 6px; aspect-ratio: auto; }
[data-plan=side] .fp { --side: clamp(228px, 32vw, 380px); }
[data-plan=side] .fp-low { inset: 0 0 0 auto; width: var(--side); height: 100%; }
[data-plan=side] .fp-verbs { grid-template-columns: repeat(3, 1fr); }
[data-plan=side] .fp > canvas, [data-plan=side] .fp-six { inset: 0 var(--side) 0 0; width: calc(100% - var(--side)); height: 100%; }
[data-plan=side] .fp-tools { bottom: 8px; left: calc((100% - var(--side)) / 2); }
[data-plan=side] .fp-talk { inset: 14% calc(var(--side) + 3%) auto 3%; font-size: 1.1em; }
[data-large] #stage[data-view=windshield]:has(#gear) .fp-clock { right: 2%; }
[data-large][data-plan=side] #stage[data-view=windshield]:has(#gear) .fp-clock { right: calc(var(--side) + 2%); }
[data-plan=side] .fp-map { width: calc(var(--side) - 12px); height: 60%; }
[data-plan=side] .fp-who { bottom: 8px; left: 8px; }
.fp-menu { display: none; }`;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, name = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (name) e.className = name;
  if (text) e.textContent = text;
  return e;
};

export interface Asks {
  verb(id: string): void;
  aim(id: string | null): void;
  pick(id: string): void;
  light(): void;
  monitor(): void;
  camera(id: string): void;
  become(kid: string): void;
  leave(): void;
  settings(): void;
  scares(): void;
  /** A picture of something to carry. */
  picture(id: string): string;
}

const HOURS = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM'];
/** Commands in an hour. */
const HOUR = 14;

export class Hud {
  readonly root = el('div', 'fp');
  readonly canvas = el('canvas');
  private readonly low = el('div', 'fp-low');
  private readonly said = el('div', 'fp-said');
  private readonly verbs = el('div', 'fp-verbs');
  private readonly pockets = el('div', 'fp-pockets');
  private readonly talk = el('div', 'fp-talk');
  private readonly speaker = el('b');
  private readonly line = el('span');
  private readonly clock = el('div', 'fp-corner fp-clock');
  private readonly power = el('div', 'fp-corner fp-power');
  private readonly tools = el('div', 'fp-corner fp-tools');
  private readonly torch = el('button');
  private readonly tablet = el('button');
  private readonly more = el('div', 'fp-corner fp-more');
  private readonly jumps = el('button');
  private readonly map = el('div', 'fp-map');
  private readonly who = el('div', 'fp-who');
  private readonly cam = el('div', 'fp-corner fp-cam');
  private readonly six = el('div', 'fp-six', '6 AM');
  private readonly asks: Asks;
  private had = '';
  private drew: World | null = null;

  constructor(asks: Asks) {
    this.asks = asks;
    const style = el('style');
    style.textContent = FONTS + CSS;
    this.canvas.setAttribute('aria-label', 'The Drive-In, seen from inside it');
    this.talk.setAttribute('aria-live', 'polite');
    this.talk.append(this.speaker, this.line);
    const rows = el('div', 'fp-rows');
    rows.append(this.verbs, this.pockets);
    this.low.append(this.said, rows);
    this.torch.addEventListener('click', () => { asks.light(); this.torch.blur(); });
    this.tablet.addEventListener('click', () => { asks.monitor(); this.tablet.blur(); });
    this.tools.append(this.torch, this.tablet);
    const out = el('button', '', 'Climb back out');
    out.title = 'Back to how it looked before. Your night carries on';
    out.addEventListener('click', () => asks.leave());
    this.jumps.title = 'Whether anything is allowed to jump at you';
    this.jumps.addEventListener('click', () => { asks.scares(); this.jumps.blur(); });
    const menu = el('button', 'fp-menu', 'Menu');
    menu.addEventListener('click', () => { asks.settings(); menu.blur(); });
    this.more.append(menu, out, this.jumps);
    for (const [id, x, y] of CAMERAS) {
      const b = el('button', '', '');
      b.dataset.cam = id;
      b.style.left = `${x}%`;
      b.style.top = `${y}%`;
      b.addEventListener('click', () => { asks.camera(id); b.blur(); });
      this.map.append(b);
    }
    this.root.append(style, this.canvas, this.low, this.talk, this.clock, this.power, this.more, this.cam, this.map, this.who, this.tools, this.six);
  }

  /** Verbs, and names on the map, for a World that has just come along. */
  meet(world: World): void {
    this.drew = world;
    this.had = '-';
    this.verbs.replaceChildren(...world.ix.game.verbs.map((v, i) => {
      const b = el('button', '', v.name);
      b.dataset.verb = v.id;
      b.title = `Key: ${v.key.toUpperCase()}`;
      b.style.setProperty('--lean', `${((i * 7) % 5) * 0.5 - 1}deg`);
      b.addEventListener('click', () => { this.asks.verb(v.id); b.blur(); });
      return b;
    }));
  }

  draw(world: World, now: { feed: string | null; label: string; scares: boolean; light: boolean; battery: number; bare: boolean; gag: { who: string; text: string } | null }): void {
    if (world !== this.drew) this.meet(world);
    const up = now.feed !== null;
    // The verbs stay for bad endings, which take them away one at a time.
    this.low.style.opacity = now.bare || up ? '0' : '1';
    this.low.style.visibility = now.bare || up ? 'hidden' : 'visible';
    set(this.said, world.locked && !world.doing ? '' : world.sentence().trim());
    for (const b of kids(this.verbs)) {
      const id = b.dataset.verb!;
      b.toggleAttribute('data-gone', world.state.dropped.includes(id));
      const on = String(world.verb === id);
      if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on);
    }
    const mine = inventory(world.state, world.state.ego);
    const key = mine.join();
    if (key !== this.had) {
      this.had = key;
      this.pockets.replaceChildren(...mine.map((id) => {
        const b = el('button', '', '');
        const img = el('img');
        img.alt = '';
        img.src = this.asks.picture(id);
        b.append(img, world.ix.thing(id).name);
        b.dataset.id = id;
        b.addEventListener('pointerenter', () => this.asks.aim(id));
        b.addEventListener('pointerleave', () => this.asks.aim(null));
        b.addEventListener('focus', () => this.asks.aim(id));
        b.addEventListener('click', () => this.asks.pick(id));
        return b;
      }));
    }
    for (const b of kids(this.pockets)) b.toggleAttribute('data-on', b.dataset.id === world.first || b.dataset.id === world.second);

    const s = world.speech ?? (now.gag && { who: now.gag.who, text: now.gag.text, color: 21 });
    this.talk.hidden = !s;
    if (s) {
      set(this.speaker, s.who === 'narrator' ? '' : world.ix.actors.get(s.who)?.name ?? s.who);
      set(this.line, s.text.replaceAll('\n', ' '));
      const [r, g, b] = PALETTE[s.color];
      // Some of the old colors are too dark to read over a night like this.
      const lift = (v: number) => Math.round(v + (255 - v) * 0.42);
      this.talk.style.color = `rgb(${lift(r)} ${lift(g)} ${lift(b)})`;
    }
    set(this.clock, HOURS[Math.min(HOURS.length - 1, Math.floor(world.did.length / HOUR))]);
    set(this.power, `Battery ${now.battery}%`);
    set(this.torch, `${now.light ? 'Light off' : 'Light on'} (L)`);
    set(this.tablet, `${up ? 'Put it down' : 'Cameras'} (M)`);
    set(this.jumps, `Jump scares: ${now.scares ? 'on' : 'off'}`);
    this.clock.hidden = now.bare;
    this.tools.hidden = now.bare || (!!now.label && !up);
    this.power.hidden = this.more.hidden = now.bare || !!now.label;
    this.cam.hidden = !now.label;
    set(this.cam, now.label);
    this.map.hidden = this.who.hidden = !up;
    if (up) this.monitor(world, now.feed!);
  }

  private monitor(world: World, on: string): void {
    const crew = world.ix.game.actors.filter((a) => a.kid);
    for (const b of kids(this.map)) {
      const id = b.dataset.cam!;
      const here = crew.filter((k) => !(k.id in world.state.lost) && world.bodies.get(k.id)?.room === id).map((k) => k.name).join(' ');
      const text = `${LABELS[id]}\n${here}`;
      if (b.dataset.text !== text) {
        b.dataset.text = text;
        b.replaceChildren(LABELS[id], el('i', '', here));
      }
      b.setAttribute('aria-pressed', String(id === on));
    }
    const key = crew.map((k) => `${k.id in world.state.lost}`).join() + world.state.ego;
    if (this.who.dataset.key === key) return;
    this.who.dataset.key = key;
    this.who.replaceChildren(...crew.map((k) => {
      const gone = k.id in world.state.lost;
      const b = el('button', '', gone ? `${k.name}: no signal` : k.id === world.state.ego ? `You are ${k.name}` : `Be ${k.name}`);
      b.disabled = gone || k.id === world.state.ego;
      b.addEventListener('click', () => this.asks.become(k.id));
      return b;
    }));
  }

  /** The end of a good night. */
  morning(yes: boolean): void {
    this.six.hidden = !yes;
  }
}
const kids = (e: HTMLElement) => Array.from(e.children) as HTMLElement[];
const set = (e: HTMLElement, text: string) => { if (e.textContent !== text) e.textContent = text; };

export const LABELS: Record<string, string> = {
  gate: 'GATE', booth: 'BOOTH', snackBar: 'SNACKS', restroom: 'WC', lot: 'LOT', playground: 'SWINGS', behind: 'BEHIND', tomb: 'REEL 3',
};
