/**
 * The Drive-In from the inside. It's the same night, with the same verbs and the same rules, seen by the kid being played, with a
 * flashlight, a monitor for the security cameras, and three intermission snacks that come closer when nobody looks.
 *
 * It's a secret: nothing in the game mentions it. Look at the windshield of the car five times in a row, and it looks back.
 */
import * as THREE from 'three';
import { actorRoom, isWon } from '../../core/logic.ts';
import type { World } from '../../core/world.ts';
import type { Actor, Game } from '../../format/types.ts';
import type { Page, View } from '../view.ts';
import { Hud } from './hud.ts';
import { painted } from './kit.ts';
import { Lens } from './lens.ts';
import { type Place, CAMERAS, build } from './places.ts';
import { Puppet } from './puppet.ts';
import { type Snack, snacks } from './snacks.ts';
import { DreadSound } from './sound.ts';
import { known, thing } from './things.ts';

const SCARES_KEY = 'craniac:scares';
const EYES = 1.36;
/** Seconds between a snack's chances to move, and how long they behave at first and after a fright. */
const TURN = 9;
const GRACE = 75;
const REST = 110;
const V = THREE.Vector3;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** The short way round from one angle to another. */
const turnTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

interface Lurker { snack: Snack; room: string; spot: number }

export class FirstPerson implements View {
  readonly sound: DreadSound;
  private readonly hud: Hud;
  private readonly gl: THREE.WebGLRenderer;
  private readonly lens = new Lens();
  private readonly scene = new THREE.Scene();
  private readonly eye = new THREE.PerspectiveCamera(54, 1.6, 0.05, 220);
  private readonly torch = new THREE.SpotLight(0xffefcf, 17, 26, 0.44, 0.65, 0.85);
  /** Enough of a glow around the kid to know a friend by. */
  private readonly halo = new THREE.PointLight(0xc9d2ff, 0, 5, 1.2);
  private readonly sky = new THREE.HemisphereLight(0xffffff, 0x000000, 0.4);
  private readonly fog = new THREE.FogExp2(0, 0.03);
  private readonly ray = new THREE.Raycaster();
  private readonly glassEye = new THREE.PerspectiveCamera(40, 1, 0.05, 40);
  private readonly glass = new THREE.WebGLRenderTarget(256, 256);

  private page: Page | null = null;
  private now: World | null = null;
  private game: Game | null = null;
  private places = new Map<string, Place>();
  private puppets = new Map<string, { costume: Actor['costume']; puppet: Puppet; at: THREE.Vector3; turn: number; room: string }>();
  private readonly pictures = new Map<string, string>();
  private place: Place | null = null;
  /** The place on screen and how it's looked at. A change is a cut. */
  private shot = '';

  private yaw = 0;
  private pitch = 0;
  private bob = 0;
  private readonly head = new V();
  /** Where the kid is turning to by themselves, until the player looks elsewhere. */
  private goal: string | null = null;
  private pointer: { x: number; y: number; hover: boolean } | null = null;
  private drag: { x: number; y: number; moved: boolean; id: number } | null = null;
  private readonly keys = new Set<string>();
  private aimed: string | null = null;
  private asked: unknown = null;

  private lit = true;
  private charge = 100;
  private feed: string | null = null;
  private scares: boolean;
  private lurkers: Lurker[] = [];
  private chance = GRACE;
  private behind = 0;
  private fright: { snack: Snack; age: number; quiet: boolean } | null = null;
  private gag: { who: string; text: string; left: number } | null = null;
  private over = 0;
  private noise = 0;
  private fear = 0;

  private last = 0;
  private time = 0;
  private size = '';
  private quality = 1;
  private slow = 0;
  private ready = false;

  constructor(game: Game) {
    this.sound = new DreadSound(game);
    this.hud = new Hud({
      verb: (id) => { if (this.open) this.now!.chooseVerb(id); else this.page?.press(); },
      aim: (id) => { if (this.open) this.now!.aim((this.aimed = id)); },
      pick: (id) => { if (this.open) this.now!.pick(id); },
      light: () => this.toggleLight(),
      monitor: () => this.toggleMonitor(),
      camera: (id) => { this.feed = id; this.sound.make('switch'); },
      become: (kid) => this.become(kid),
      leave: () => this.page?.leave(),
      settings: () => this.page?.settings(),
      scares: () => { this.scares = !this.scares; try { localStorage.setItem(SCARES_KEY, String(this.scares)); } catch { /* Not remembered, then. */ } },
      picture: (id) => this.picture(id),
    });
    let kept: string | null = null;
    try { kept = localStorage.getItem(SCARES_KEY); } catch { /* No storage. */ }
    this.scares = kept ? kept === 'true' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.gl = new THREE.WebGLRenderer({ canvas: this.hud.canvas, antialias: false, powerPreference: 'high-performance' });
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.gl.toneMapping = THREE.NoToneMapping;
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene.fog = this.fog;
    this.torch.castShadow = true;
    this.torch.shadow.mapSize.set(1024, 1024);
    this.torch.shadow.bias = -0.0006;
    this.torch.shadow.normalBias = 0.02;
    this.torch.map = beamShape();
    this.scene.add(this.torch, this.torch.target, this.sky, this.halo);
    // Mirrors swap left and right.
    this.glass.texture.wrapS = THREE.RepeatWrapping;
    this.glass.texture.repeat.x = -1;
    this.glass.texture.offset.x = 1;
    const { canvas } = this.hud;
    canvas.addEventListener('pointerdown', (e) => this.press(e));
    canvas.addEventListener('pointermove', (e) => this.move(e));
    canvas.addEventListener('pointerup', (e) => this.release(e));
    canvas.addEventListener('pointercancel', () => { this.drag = null; });
    canvas.addEventListener('pointerleave', () => { if (!this.drag) this.pointer = null; this.point(null); });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ---- What the page asks of a view ----

  show(stage: HTMLElement, world: World, page: Page): void {
    this.page = page;
    stage.insertBefore(this.hud.root, stage.querySelector('#cover'));
    document.addEventListener('keydown', this.keydown);
    document.addEventListener('keyup', this.keyup);
    this.shot = '';
    this.noise = 1.4;
    this.last = performance.now();
    // Signs are painted once, so their lettering has to be there first.
    if (!this.ready) {
      void Promise.all(['Creepster', 'Special Elite'].map((f) => document.fonts.load(`20px "${f}"`))).catch(() => {}).then(() => { this.ready = true; });
    }
    this.world(world);
  }

  world(world: World): void {
    this.now = world;
    this.goal = this.aimed = null;
    this.asked = null;
    this.feed = null;
    this.over = 0;
    this.gag = this.fright = null;
    this.hud.morning(false);
    if (world.ix.game !== this.game) {
      this.game = world.ix.game;
      for (const p of this.places.values()) scrap(p.group);
      this.places.clear();
      if (this.place) this.scene.remove(this.place.group);
      this.place = null;
      this.shot = '';
    } else for (const p of this.places.values()) p.reset();
    this.charge = 100;
    this.settle();
    const { at, turn } = this.facing(world);
    this.head.copy(at);
    this.yaw = turn;
    this.pitch = 0;
  }

  hide(): void {
    this.hud.root.remove();
    document.removeEventListener('keydown', this.keydown);
    document.removeEventListener('keyup', this.keyup);
    this.keys.clear();
    this.sound.leave();
    this.page = null;
  }

  private get open(): boolean {
    return !!this.page?.open && !this.feed && !(this.fright && !this.fright.quiet);
  }

  /** From a controller's stick. It counts until the next picture. */
  turn(x: number, y: number): void { this.push = { x, y }; }
  private push = { x: 0, y: 0 };
  /** What's next to the thing being looked at, as they stand in the room. */
  glance(way: -1 | 1): string | null {
    const w = this.now;
    if (!w || !this.open || w.locked || !this.place) return null;
    const row = [...w.ix.game.actors.map((a) => a.id), ...w.room.objects.map((o) => o.id)].filter((id) => w.inReach(id)).flatMap((id) => {
      const at = this.whereIs(id, this.place!);
      return at ? [{ id, x: at.x }] : [];
    }).sort((a, b) => a.x - b.x || (a.id < b.id ? -1 : 1));
    if (!row.length) return null;
    const on = row.findIndex((r) => r.id === this.aimed);
    const ahead = row.findIndex((r) => r.x > this.head.x);
    const next = on >= 0 ? on + way : way > 0 ? (ahead < 0 ? row.length - 1 : ahead) : (ahead < 0 ? row.length : ahead) - 1;
    const { id } = row[(next + row.length) % row.length];
    this.pointer = null;
    this.goal = id;
    this.point(id);
    return id;
  }

  // ---- Looking around ----

  /** Where the kid being played stands, and which way the room is. */
  private facing(world: World): { at: THREE.Vector3; turn: number } {
    const p = this.at(world.ego.room);
    return { at: new V(p.x(world.ego.x), EYES, p.back + (world.ego.y - 110) * 0.03), turn: 0 };
  }

  private at(room: string): Place {
    let p = this.places.get(room);
    if (!p) this.places.set(room, (p = build(this.now!.ix.room(room), (id) => this.now!.ix.room(id))));
    return p;
  }

  private locate(e: PointerEvent): { x: number; y: number } {
    const box = this.hud.canvas.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * 2 - 1, y: 1 - ((e.clientY - box.top) / box.height) * 2 };
  }
  private press(e: PointerEvent): void {
    e.preventDefault();
    // A controller's pointer isn't one that can be held on to.
    if (e.isTrusted) this.hud.canvas.setPointerCapture(e.pointerId);
    this.pointer = { ...this.locate(e), hover: e.pointerType === 'mouse' };
    this.drag = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
  }
  private move(e: PointerEvent): void {
    const was = this.pointer;
    this.pointer = { ...this.locate(e), hover: e.pointerType === 'mouse' };
    const d = this.drag;
    if (!d || !was) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return;
    d.moved = true;
    this.goal = null;
    this.yaw += (this.pointer.x - was.x) * 0.75;
    this.pitch = clamp(this.pitch - (this.pointer.y - was.y) * 0.45, -0.75, 0.8);
  }
  private release(e: PointerEvent): void {
    const d = this.drag;
    this.drag = null;
    if (!d || d.moved || !this.now) return;
    this.pointer = { ...this.locate(e), hover: e.pointerType === 'mouse' };
    if (!this.page?.open) return this.page?.press();
    if (this.feed || !this.open) return;
    // While somebody is talking a click hurries them along.
    if (this.now.locked) return this.now.skip();
    this.point(this.under());
    if (e.button === 2) this.now.chooseVerb('whatis');
    if (this.aimed) return this.now.pick(this.aimed);
    const to = this.ground();
    if (to !== null) this.now.walk({ x: to, y: 114 });
  }

  private readonly keydown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !this.page?.open) return;
    const key = e.key.toLowerCase();
    if (key.startsWith('arrow')) {
      e.preventDefault();
      this.keys.add(key);
    }
    if (e.repeat) return;
    if (key === 'l') this.toggleLight();
    if (key === 'm') this.toggleMonitor();
  };
  private readonly keyup = (e: KeyboardEvent) => { this.keys.delete(e.key.toLowerCase()); };

  private toggleLight(): void {
    this.lit = !this.lit;
    this.sound.make('switch');
  }
  private toggleMonitor(): void {
    if (!this.page?.open || !this.now) return;
    // It has to be put down before anything else can happen.
    if (!this.feed && (this.now.locked || this.now.elsewhere)) return;
    const here = this.now.ego.room;
    this.feed = this.feed ? null : CAMERAS.some((c) => c[0] === here) ? here : 'lot';
    this.now.aim(null);
    this.sound.make('monitor');
  }
  private become(kid: string): void {
    const w = this.now;
    if (!w || !this.page?.open || w.locked) return;
    for (let i = 0; i < 3 && w.state.ego !== kid; i++) w.chooseVerb('newkid');
    this.feed = null;
    this.sound.make('monitor');
  }

  /** Tells the World what's being pointed at. */
  private point(id: string | null): void {
    if (this.aimed === id) return;
    this.aimed = id;
    if (this.open) this.now?.aim(id);
  }

  private hits(): THREE.Intersection[] {
    if (!this.pointer || !this.place) return [];
    this.ray.setFromCamera(this.bent(this.pointer), this.eye);
    const seen = (o: THREE.Object3D | null): boolean => !o || (o.visible && seen(o.parent));
    const people = [...this.puppets.values()].filter((p) => p.puppet.group.parent).map((p) => p.puppet.group);
    return this.ray.intersectObjects([this.place.group, ...people], true).filter((h) => seen(h.object));
  }
  /** The lens bends the picture, so the pointer has to be bent the same way. */
  private bent({ x, y }: { x: number; y: number }): THREE.Vector2 {
    const w = WARP;
    const c = x / 2;
    return new THREE.Vector2(x * (1 - w * 0.12), y * (1 - w * 0.55 + w * 2.2 * c * c));
  }
  /** The thing under the pointer: whoever is nearest, or the smallest of the things about as near as the nearest. */
  private under(): string | null {
    const w = this.now!;
    const found: { id: string; far: number }[] = [];
    for (const h of this.hits()) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.id) o = o.parent;
      const id = o?.userData.id as string | undefined;
      if (id && w.inReach(id) && !found.some((f) => f.id === id)) found.push({ id, far: h.distance });
    }
    if (!found.length) return null;
    const nearest = found[0].far;
    const near = found.filter((f) => f.far < nearest + 1.1);
    const person = near.find((f) => w.ix.actors.has(f.id));
    if (person) return person.id;
    const area = (id: string) => { const o = w.ix.object(id); return o.w * o.h; };
    return near.sort((a, b) => area(a.id) - area(b.id))[0].id;
  }
  /** Where along the room the pointer is, in dots, for walking there. */
  private ground(): number | null {
    if (!this.pointer || !this.place) return null;
    this.ray.setFromCamera(this.bent(this.pointer), this.eye);
    const { origin, direction } = this.ray.ray;
    const reach = direction.y < -0.02 ? Math.min(12, -origin.y / direction.y) : 6;
    return this.place.dots(origin.x + direction.x * reach);
  }

  // ---- Every frame ----

  draw(world: World, stamp: number): void {
    const dt = clamp((stamp - this.last) / 1000, 0, 0.1);
    this.last = stamp;
    if (!this.ready || world !== this.now) return;
    this.time += dt;
    this.fit();
    this.adapt(dt);

    const playing = !!this.page?.open;
    if (this.feed && (world.doing || world.locked || !playing)) this.feed = null;
    const far = world.elsewhere || world.room.id !== world.ego.room || !STAGES.has(world.room.id);
    const room = this.feed ?? world.room.id;
    const canned = far || !!this.feed;
    const shot = `${room}/${canned}/${canned ? '' : world.state.ego}`;
    if (shot !== this.shot) this.cut(shot, room, canned, world);
    const place = this.place!;
    place.update(world, this.time);

    this.people(world, place, canned, dt);
    if (canned) this.watch(world, place);
    else this.stand(world, place, dt);
    this.lighting(place, canned, dt);
    this.lurk(world, place, canned, playing, dt);
    this.eyesOn(place);
    this.reflect(place, world);
    this.finish(world, dt);

    this.eye.updateMatrixWorld();
    if (!canned && playing && this.pointer?.hover && !this.drag) this.point(this.under());
    this.noise = Math.max(0, this.noise - dt * 2.6);
    this.fear += ((this.behind ? 0.7 : 0) - this.fear) * Math.min(1, dt * 1.5);
    this.sound.air(world.state.hush || place.mono ? 0.25 : 1);
    const seen = place.label && canned;
    this.lens.render(this.gl, this.scene, this.eye, {
      time: this.time % 100, warp: WARP, mono: place.mono, feed: seen ? 1 : 0, noise: clamp(this.noise, 0, 1), bleach: place.bleach, fear: this.fear, dim: 1,
    });
    this.hud.draw(world, {
      feed: this.feed, label: seen ? `CAM ${this.number(room)}  ${place.label}` : '', scares: this.scares, light: this.lit, battery: Math.round(this.charge),
      bare: !place.label || (!!this.fright && !this.fright.quiet && this.fright.age < 0.95), gag: this.gag,
    });
  }

  private number(room: string): string {
    const n = CAMERAS.findIndex((c) => c[0] === room);
    return n < 0 ? '??' : `0${n + 1}`;
  }

  private cut(shot: string, room: string, canned: boolean, world: World): void {
    const sameKid = this.shot && !canned && !this.shot.includes('/true/') && shot.split('/')[2] === this.shot.split('/')[2];
    this.shot = shot;
    if (this.place) this.scene.remove(this.place.group);
    this.place = this.at(room);
    this.scene.add(this.place.group);
    // Reel seven comes on without a flicker or a sound.
    if (!this.place.bleach && !world.state.hush) {
      if (this.noise < 0.5) this.noise = canned || !sameKid ? 0.75 : 0.4;
      this.sound.make('static', canned || !sameKid ? 1 : 0.4);
    }
    if (!canned) {
      const { at, turn } = this.facing(world);
      this.head.copy(at);
      this.yaw = turn;
      this.pitch = 0;
      this.goal = null;
    }
  }

  private stand(world: World, place: Place, dt: number): void {
    const { at } = this.facing(world);
    const walking = !!world.ego.leg;
    // Leaning in while doing something, without going through anybody.
    const busy = world.doing && !walking && this.goal;
    if (busy) at.z -= 0.45;
    const before = this.head.x;
    this.head.lerp(at, 1 - Math.exp(-dt * 7));
    const went = Math.abs(this.head.x - before);
    const step = Math.floor(this.bob / Math.PI);
    this.bob += went * 5.2;
    if (Math.floor(this.bob / Math.PI) !== step) this.sound.make('step', place.outside ? 1 : 0.7);

    // Something new is being done: look at it.
    if (world.doing !== this.asked) {
      this.asked = world.doing;
      if (world.doing) this.goal = world.doing.b && place.things.has(world.doing.b) ? world.doing.b : world.doing.a;
    }
    // In a demo nobody is steering, so look at whatever the pointer has found.
    if (!this.page?.open && world.first && !world.locked) this.goal = world.first;
    if (world.speech && world.speech.who !== 'narrator' && world.speech.who !== world.state.ego && !this.pointer?.hover) this.goal = world.speech.who;
    const target = this.goal ? this.whereIs(this.goal, place) : null;
    if (target) {
      const to = target.sub(this.head);
      const ease = 1 - Math.exp(-dt * 3.2);
      this.yaw += turnTo(this.yaw, Math.atan2(-to.x, -to.z)) * ease;
      this.pitch += (clamp(Math.atan2(to.y, Math.hypot(to.x, to.z)) - 0.12, -0.55, 0.5) - this.pitch) * ease;
    } else if (this.goal) this.goal = null;

    // The edges of the picture turn the head.
    const push = this.page?.open && this.pointer?.hover && !this.drag ? this.pointer : null;
    const side = push && Math.abs(push.x) > 0.62 && push.y > -0.45 ? Math.sign(push.x) * ((Math.abs(push.x) - 0.62) / 0.38) ** 1.5 : 0;
    const keys = (k: string) => (this.keys.has(k) ? 1 : 0);
    const turn = side * 2.3 + (keys('arrowright') - keys('arrowleft')) * 1.7 + this.push.x * 2.6;
    const tilt = keys('arrowup') - keys('arrowdown') - this.push.y * 1.4;
    this.push = { x: 0, y: 0 };
    if ((turn || tilt) && !world.doing) this.goal = null;
    if (!world.doing) this.yaw -= turn * dt;
    this.pitch = clamp(this.pitch + tilt * dt, -0.75, 0.8);

    const sway = Math.sin(this.time * 1.3) * 0.006;
    this.eye.position.set(this.head.x + Math.cos(this.yaw) * Math.sin(this.bob) * 0.018, EYES + Math.abs(Math.cos(this.bob)) * 0.035 + sway - 0.02, this.head.z);
    // The verbs cover the bottom of the picture, so what the kid turns to is kept above the middle.
    this.eye.rotation.set(this.pitch + 0.01 + sway * 0.6, this.yaw, Math.sin(this.bob) * 0.006, 'YXZ');
    this.zoom(busy ? 52 : 64, dt);
  }
  private zoom(fov: number, dt: number): void {
    this.eye.fov += (fov - this.eye.fov) * (1 - Math.exp(-dt * 4));
    this.eye.updateProjectionMatrix();
  }

  private whereIs(id: string, place: Place): THREE.Vector3 | null {
    const body = this.puppets.get(id);
    if (body && body.room === place.room.id && body.puppet.group.parent) return body.at.clone().add(new V(0, id === 'stallMan' ? 0.1 : id === 'pell' || id === 'crumb' || id === 'clerk' ? 0.6 : 1.1, 0));
    const o = place.things.get(id);
    if (!o) return null;
    // Groups are hung by their feet, so aim for the middle.
    const box = new THREE.Box3().setFromObject(o);
    return box.isEmpty() ? null : box.getCenter(new V());
  }

  /** From a camera under the roof, or wherever a scene needs to be seen from. */
  private watch(world: World, place: Place): void {
    const { from, to } = place.cctv ?? { from: [0, 2.6, 6], to: [0, 1, 0] };
    let [x, tx] = [from[0], to[0]];
    // A long place is seen from in front of whatever the scene is about.
    if (place.width > 500 && !this.feed) x = tx = place.x(world.scroll + 160);
    else if (place.width > 500) x = tx = Math.sin(this.time * 0.16) * place.width / 35 * 0.36;
    const drift = this.feed ? Math.sin(this.time * 0.25) * 0.5 : Math.sin(this.time * 0.4) * 0.05;
    this.eye.position.set(x, from[1], from[2]);
    this.eye.lookAt(tx + drift, to[1], to[2]);
    this.eye.fov = place.cctv && !STAGES.has(place.room.id) ? 48 : 58;
    this.eye.updateProjectionMatrix();
  }

  private body(a: Actor) {
    let p = this.puppets.get(a.id);
    if (p && p.costume !== a.costume) {
      p.puppet.group.removeFromParent();
      p.puppet.dispose();
      p = undefined;
    }
    if (!p) {
      p = { costume: a.costume, puppet: new Puppet(a.costume), at: new V(), turn: 0, room: '' };
      p.puppet.group.userData.id = a.id;
      this.puppets.set(a.id, p);
    }
    return p;
  }

  private people(world: World, place: Place, canned: boolean, dt: number): void {
    const here = world.ix.game.actors.filter((a) => actorRoom(world.ix, world.state, a.id) === place.room.id && (canned || a.id !== world.state.ego));
    const shown = new Set(here.map((a) => a.id));
    const taken: number[] = [];
    for (const a of here) {
      const b = world.bodies.get(a.id)!;
      const p = this.body(a);
      const { at: [x, y, z], scale } = place.stands(a.id, b.x, b.y);
      const to = new V(x, y, z);
      if (!canned && a.kid) {
        // Friends keep to the edges of the view, half a step ahead, so they're company and not a wall.
        let off = to.x - this.head.x;
        const side = Math.sign(off) || 1;
        if (Math.abs(off) < 1.5) off = side * 1.5;
        if (taken.some((t) => Math.abs(t - off) < 0.55)) off = taken.some((t) => Math.abs(t + off) < 0.55) ? off + side * 0.7 : -off;
        // And don't stand in walls.
        const half = (place.width / 35) / 2 - 0.35;
        if (Math.abs(this.head.x + off) > half) off = -off;
        taken.push(off);
        to.x = this.head.x + off;
        to.z = this.head.z - 1.25;
      }
      if (p.room !== place.room.id) p.at.copy(to);
      p.room = place.room.id;
      p.at.lerp(to, 1 - Math.exp(-dt * 11));
      p.puppet.group.position.copy(p.at);
      p.puppet.group.scale.setScalar(scale);
      const face = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[b.face];
      // In person they always turn to whoever is looking.
      const stare = Math.atan2(this.head.x - p.at.x, this.head.z - p.at.z);
      const seated = !a.costume.E;
      const turn = b.leg || (canned && !seated) ? face : canned ? 0 : seated && a.id !== 'mummy' ? clamp(stare, -0.7, 0.7) : stare;
      p.turn += turnTo(p.turn, turn) * (1 - Math.exp(-dt * 6));
      p.puppet.group.rotation.y = p.turn;
      p.puppet.act({ walking: !!b.leg, talking: world.speech?.who === a.id, time: this.time });
      if (p.puppet.group.parent !== this.scene) this.scene.add(p.puppet.group);
    }
    for (const e of place.extras?.(world) ?? []) {
      const p = this.body(world.ix.actor(e.id));
      shown.add(e.id);
      p.at.set(...e.at);
      p.room = '';
      p.puppet.group.position.copy(p.at);
      p.puppet.group.rotation.y = p.turn = e.turn;
      p.puppet.act({ walking: false, talking: false, time: this.time });
      if (p.puppet.group.parent !== this.scene) this.scene.add(p.puppet.group);
    }
    for (const [id, p] of this.puppets) if (!shown.has(id)) { p.puppet.group.removeFromParent(); p.room = ''; }
  }

  private lighting(place: Place, canned: boolean, dt: number): void {
    const [above, below, level] = place.sky;
    this.sky.color.set(above);
    this.sky.groundColor.set(below);
    this.sky.intensity = level * (canned ? 2.4 : 1);
    this.fog.color.set(place.fog[0]);
    this.fog.density = place.fog[1];
    this.scene.background = new THREE.Color(place.fog[0]);
    if (this.lit && !canned) this.charge -= dt / 6;
    // The batteries run out. It carries on anyway.
    const dying = this.charge < 0.4 && this.charge > -0.4;
    const flutter = dying ? (Math.sin(this.time * 40) > 0.6 ? 0.5 : 0) : this.behind ? (Math.sin(this.time * 23) + Math.sin(this.time * 37) > 1.2 ? 0.25 : 1) : 1;
    const { torch, eye } = this;
    this.halo.intensity = canned || place.mono ? 0 : 1.1;
    this.halo.position.copy(eye.position);
    torch.visible = canned || this.lit;
    if (canned) {
      const dark = !STAGES.has(place.room.id);
      torch.intensity = dark ? 0 : 30;
      torch.angle = 0.8;
      torch.position.copy(eye.position);
      torch.target.position.copy(eye.position).add(eye.getWorldDirection(new V()));
    } else {
      torch.intensity = 17 * flutter;
      torch.angle = 0.44;
      const p = this.pointer?.hover ? this.bent(this.pointer) : new THREE.Vector2(0, 0.05);
      const to = new V(p.x, p.y, 0.5).unproject(eye).sub(eye.position).normalize();
      const right = new V(1, 0, 0).applyQuaternion(eye.quaternion);
      torch.position.copy(eye.position).addScaledVector(right, 0.24).add(new V(0, -0.22, 0));
      const aim = eye.position.clone().addScaledVector(to, 6);
      torch.target.position.lerp(aim, 1 - Math.exp(-dt * 12));
    }
    torch.target.updateMatrixWorld();
  }

  private readonly spot = new V();
  /** Every eye in the place follows whoever is looking. */
  private eyesOn(place: Place): void {
    this.eye.getWorldPosition(this.spot);
    const follow = (o: THREE.Object3D) => { if (o.userData.eye) o.lookAt(this.spot); };
    place.group.traverseVisible(follow);
    for (const p of this.puppets.values()) if (p.puppet.group.parent) p.puppet.group.traverseVisible(follow);
  }

  private reflect(place: Place, world: World): void {
    const m = place.mirror;
    if (!m || (!this.shot.includes('/false/') && !m.to)) return;
    const cam = this.glassEye;
    cam.position.set(...m.from);
    const me = this.body(world.ix.actor(world.state.ego));
    const shape = (m.glass.geometry as THREE.PlaneGeometry).parameters;
    cam.aspect = shape.width / shape.height;
    cam.fov = m.fov;
    if (m.to) cam.lookAt(...m.to);
    else {
      me.puppet.group.position.set(this.head.x, 0, this.head.z - 0.4);
      me.puppet.group.rotation.y = Math.atan2(m.from[0] - this.head.x, m.from[2] - this.head.z);
      me.puppet.act({ walking: !!world.ego.leg, talking: world.speech?.who === world.state.ego, time: this.time });
      this.scene.add(me.puppet.group);
      cam.lookAt(this.head.x, EYES - 0.1, this.head.z);
    }
    cam.updateProjectionMatrix();
    const mat = m.glass.material as THREE.MeshBasicMaterial;
    m.glass.visible = false;
    this.gl.setRenderTarget(this.glass);
    this.gl.render(this.scene, cam);
    this.gl.setRenderTarget(null);
    m.glass.visible = true;
    if (mat.map !== this.glass.texture) { mat.map = this.glass.texture; mat.needsUpdate = true; }
    if (!m.to) me.puppet.group.removeFromParent();
  }

  // ---- The snacks ----

  /** Everybody back to somewhere far away. */
  private settle(): void {
    for (const l of this.lurkers) l.snack.group.removeFromParent();
    const rooms = CAMERAS.map((c) => c[0]).filter((id) => id !== 'tomb' && this.now!.ix.game.rooms.some((r) => r.id === id));
    const cast = this.lurkers.length ? this.lurkers.map((l) => l.snack) : snacks();
    this.lurkers = cast.map((snack) => ({ snack, room: rooms.splice(Math.floor(Math.random() * rooms.length), 1)[0] ?? 'lot', spot: 0 }));
    this.chance = GRACE;
    this.behind = 0;
  }

  private lurk(world: World, place: Place, canned: boolean, playing: boolean, dt: number): void {
    const calm = playing && !world.locked && !world.speech && !world.doing;
    const here = world.ego.room;
    const eye = this.eye.position;
    const look = this.eye.getWorldDirection(new V());
    for (const l of this.lurkers) {
      const at = this.at(l.room).spots[l.spot];
      const g = l.snack.group;
      if (this.fright?.snack === l.snack && !this.fright.quiet) continue;
      if (l.room !== place.room.id || !at || !STAGES.has(place.room.id) || (canned && !this.feed)) { g.removeFromParent(); continue; }
      if (g.parent !== this.scene) this.scene.add(g);
      g.position.set(...at);
      if (canned) {
        // Where the security camera can't miss them.
        const ahead = new V(look.x, 0, look.z).normalize();
        const far = 3.1 + l.spot * 0.55;
        g.position.set(eye.x + ahead.x * far + ahead.z * 1.25, 0, eye.z + ahead.z * far - ahead.x * 1.25);
      }
      // Right behind whoever it is.
      if (l.spot === 3 && !canned) g.position.set(this.head.x + 0.25, 0, Math.min(at[2] + 0.6, this.head.z + 1.75));
      g.rotation.set(0, Math.atan2(eye.x - g.position.x, eye.z - g.position.z), 0);
      l.snack.jaw.position.y = l.snack.jaw.userData.shut ??= l.snack.jaw.position.y;
    }
    // They only move when nobody is looking at them, and never during a conversation.
    if (calm) this.chance -= dt;
    if (calm && this.chance <= 0) {
      this.chance = TURN * (0.8 + Math.random() * 0.6);
      const sees = (l: Lurker) => l.snack.group.parent === this.scene && l.snack.group.position.clone().setY(1).sub(eye).normalize().dot(look) > 0.62;
      const free = this.lurkers.filter((l) => !sees(l));
      const l = free[Math.floor(Math.random() * free.length)];
      if (l && Math.random() < 0.7) {
        if (l.room === here && here !== 'tomb') {
          if (l.spot < 3) l.spot++;
          this.sound.make(l.spot === 3 ? 'knock' : 'step', 0.6);
        } else if (!this.lurkers.some((o) => o.room === here)) { l.room = here === 'tomb' ? l.room : here; l.spot = 0; } else {
          const rooms = CAMERAS.map((c) => c[0]).filter((id) => id !== 'tomb' && id !== here);
          l.room = rooms[Math.floor(Math.random() * rooms.length)];
          l.spot = Math.floor(Math.random() * 3);
        }
      }
    }
    const close = this.lurkers.find((l) => l.room === here && l.spot === 3);
    this.behind = close && !this.fright ? this.behind + (calm ? dt : 0.0001) : 0;
    if (close && calm && !this.feed && !this.fright && this.behind > 1.5) {
      const to = close.snack.group.position.clone().setY(1.2).sub(eye).normalize();
      if (to.dot(look) > 0.8) this.boo(close.snack);
      else if (this.behind > 45) {
        close.spot = 0;
        this.gag = { who: 'narrator', text: 'Somebody right behind you sighs, and gives up.', left: 4 };
      }
    }
    this.pounce(world, dt);
    if (this.gag && (this.gag.left -= dt) <= 0) this.gag = null;
  }

  private boo(snack: Snack): void {
    this.fright = { snack, age: 0, quiet: !this.scares };
    if (this.scares) this.sound.make('scare');
    else this.gag = { who: snack.name, text: pickOne(snack.lines), left: 4.5 };
  }

  private pounce(world: World, dt: number): void {
    const f = this.fright;
    if (!f) return;
    f.age += dt;
    const g = f.snack.group;
    if (!f.quiet && f.age < 0.95) {
      f.snack.jaw.userData.shut ??= f.snack.jaw.position.y;
      const look = this.eye.getWorldDirection(new V());
      const flat = new V(look.x, 0, look.z).normalize();
      const rush = Math.min(1, f.age / 0.2);
      const far = 2.1 - rush * 1.05 + Math.sin(f.age * 55) * 0.03;
      if (g.parent !== this.scene) this.scene.add(g);
      g.position.copy(this.eye.position).addScaledVector(flat, far);
      // They come in different heights, so go by the mouth.
      g.position.y = this.eye.position.y - f.snack.jaw.userData.shut - 0.34 + rush * 0.05;
      g.rotation.set(0.12 * rush, Math.atan2(-flat.x, -flat.z), Math.sin(f.age * 61) * 0.09);
      f.snack.jaw.position.y = f.snack.jaw.userData.shut - 0.13 * rush;
      // Lit from under the chin, like a story at camp.
      this.torch.visible = true;
      this.torch.intensity = 11;
      this.torch.angle = 0.9;
      this.torch.position.copy(this.eye.position).add(new V(0, -0.75, 0));
      this.torch.target.position.copy(g.position).setY(this.eye.position.y);
      this.torch.target.updateMatrixWorld();
      return;
    }
    if (!f.quiet && !this.gag && f.age < 1.1) {
      this.noise = 1.3;
      this.sound.make('static');
      g.removeFromParent();
      if (!world.state.ended) this.gag = { who: f.snack.name, text: pickOne(f.snack.lines), left: 4.5 };
    }
    if (f.age > (f.quiet ? 4.5 : 1.15)) {
      this.fright = null;
      const wait = this.over;
      this.settle();
      this.over = wait;
      this.chance = REST;
    }
  }

  /** Six in the morning, or something that couldn't wait that long. */
  private finish(world: World, dt: number): void {
    if (!world.state.ended) return;
    const before = this.over;
    this.over += dt;
    const passed = (t: number) => before < t && this.over >= t;
    if (isWon(world.ix, world.state)) {
      if (passed(4)) { this.hud.morning(true); this.sound.make('chime'); }
      if (passed(9)) this.hud.morning(false);
    } else if (passed(5.5) && this.scares && this.page?.open && world.state.ending !== 'reelSeven') this.boo(pickOne(this.lurkers).snack);
  }

  // ---- Fitting in ----

  private fit(): void {
    const { clientWidth: w, clientHeight: h } = this.hud.canvas;
    const scale = Math.min(1, 1440 / w / devicePixelRatio) * devicePixelRatio * this.quality;
    const key = `${w}x${h}x${scale}`;
    if (key === this.size || !w || !h) return;
    this.size = key;
    this.gl.setPixelRatio(scale);
    this.gl.setSize(w, h, false);
    this.lens.resize(Math.round(w * scale), Math.round(h * scale));
    this.eye.aspect = w / h;
    this.eye.updateProjectionMatrix();
  }
  /** Older machines get a softer picture rather than a slower one. */
  private adapt(dt: number): void {
    this.slow = dt > 0.036 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow < 45 || this.quality <= 0.4) return;
    this.slow = 0;
    this.quality *= 0.75;
    if (this.quality < 0.6) this.torch.castShadow = false;
  }

  /** A snapshot of something for the pockets. */
  private picture(id: string): string {
    const key = known(id) ? id : '?';
    let url = this.pictures.get(key);
    if (url) return url;
    const size = 112;
    const scene = new THREE.Scene();
    const lamp = new THREE.DirectionalLight(0xfff0d0, 3.2);
    lamp.position.set(-1, 2, 2.4);
    scene.add(thing(id), lamp, new THREE.HemisphereLight(0x9fb4e0, 0x5a3a20, 1.6));
    const cam = new THREE.PerspectiveCamera(26, 1, 0.05, 5);
    cam.position.set(0.14, 0.24, 0.68);
    cam.lookAt(0, 0.105, 0);
    const target = new THREE.WebGLRenderTarget(size, size, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    this.gl.setRenderTarget(target);
    this.gl.setClearColor(0, 0);
    this.gl.render(scene, cam);
    const data = new Uint8Array(size * size * 4);
    this.gl.readRenderTargetPixels(target, 0, 0, size, size, data);
    this.gl.setRenderTarget(null);
    target.dispose();
    const t = painted(size, size, (c) => {
      const out = c.createImageData(size, size);
      const curve = (v: number) => Math.round(255 * (v / 255) ** (1 / 2.2));
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const [from, to] = [((size - 1 - y) * size + x) * 4, (y * size + x) * 4];
        for (let k = 0; k < 3; k++) out.data[to + k] = curve(data[from + k]);
        out.data[to + 3] = data[from + 3];
      }
      c.putImageData(out, 0, 0);
    });
    url = (t.image as HTMLCanvasElement).toDataURL();
    t.dispose();
    this.pictures.set(key, url);
    return url;
  }

  /** For tests: what would be under the pointer if it pointed at the middle of a thing. */
  see(id: string): string | null {
    const at = this.place && this.whereIs(id, this.place);
    if (!at) return null;
    this.eye.updateMatrixWorld();
    const p = at.clone().project(this.eye);
    const seen = this.pointer;
    this.pointer = { x: p.x, y: p.y, hover: false };
    this.ray.setFromCamera(new THREE.Vector2(p.x, p.y), this.eye);
    const found = this.under();
    this.pointer = seen;
    return found;
  }
}

/** Places a kid can be in person. Anywhere else is only ever seen from outside. */
const STAGES = new Set(CAMERAS.map((c) => c[0]));
const WARP = 0.5;
const pickOne = <T>(from: T[]): T => from[Math.floor(Math.random() * from.length)];

/** The rings a cheap flashlight leaves on a wall. */
const beamShape = () => {
  const t = painted(256, 256, (c, w) => {
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    for (const [at, v] of [[0, 255], [0.18, 235], [0.3, 170], [0.36, 205], [0.5, 150], [0.78, 90], [0.93, 40], [1, 0]]) g.addColorStop(at, `rgb(${v},${v},${v})`);
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, w);
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  return t;
};

function scrap(group: THREE.Object3D): void {
  group.traverse((o) => { if (o instanceof THREE.Mesh) (o.geometry as THREE.BufferGeometry).dispose(); });
}
