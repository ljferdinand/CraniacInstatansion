/** Turns a game into ScummC source files. ScummC then compiles those into a game ScummVM can run. */
import type { Actor, Cond, Facing, FrameSet, Game, Image, Line, Rule, Step } from '../format/types.ts';
import {
  ACTOR_W, COLOR, INV_ARROW_X, INV_COLS, INV_COL_W, INV_SLOTS, INV_Y, KID_GAP, ROOM_H, ROOM_TOP, SENTENCE_Y, TALK_PER_CHAR, TICKS_PER_FRAME,
  VERB_COLS, VERB_COL_W, VERB_Y, WALK_SPEED, colorOf,
} from '../format/screen.ts';
import { ARROW_DOWN, ARROW_UP } from '../format/font.ts';
import { paginate } from '../format/text.ts';
import { Index, arrival } from '../core/logic.ts';
import { SYLLABLES, SYLLABLE_FRAMES, babble, renderSyllable, renderTune, tuneFrames } from '../core/synth.ts';
import { SCUMMVM_FRAME, soundFile } from './sound.ts';
import { DOOMED } from '../core/world.ts';
import { FIRST_COLOR, boxFile, costumeBmp, fontFile, roomBmp } from './bmp.ts';

const DIR: Record<Facing, string> = { N: 'NORTH', E: 'EAST', S: 'SOUTH', W: 'WEST' };
const ANGLE: Record<Facing, number> = { N: 0, E: 90, S: 180, W: 270 };
/** ScummC identifiers: a prefix per kind keeps game ids clear of its keywords. */
const v = (id: string) => `v_${id}`;
const f = (id: string) => `f_${id}`;
const r = (id: string) => `r_${id}`;
const rules = (id: string) => `rules_${id}`;

export interface Export {
  files: Map<string, string | Buffer>;
  /** Costume scripts to compile, without extension. */
  costumes: string[];
}

/** With `tell`, the game says so when it can no longer be won. Going back a step isn't possible there, but ScummVM has its own saves. */
export function exportScumm(game: Game, tell = true): Export {
  const { endings = [], clocks = [], dooms = [] } = game;
  const ix = new Index(game);
  const files = new Map<string, string | Buffer>();
  const all = [...ix.actors.keys(), ...ix.objects.keys()];
  const kids = ix.kids().map((k) => k.id);

  /** An actor or object as code sees it anywhere outside its own room. */
  const thing = (id: string) => (ix.actors.has(id) ? `a_${id}` : `${r(ix.object(id).room)}::o_${id}`);
  const str = (s: string) => `"${s.replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('%', '%%').replaceAll('\n', '\\n')}"`;

  // ---- Rules become if-chains, first match wins, one script per verb ----

  const matches = (arg: string, pattern: string | undefined): string[] => {
    if (pattern === undefined) return [`${arg} == 0`];
    if (pattern === '*') return [`${arg} != 0`];
    const ids = pattern.startsWith('#') ? all.filter((id) => ix.traits(id).includes(pattern.slice(1))) : [pattern];
    return [`(${ids.map((id) => `${arg} == ${thing(id)}`).join(' || ')})`];
  };
  const cond = (c: Cond): string => {
    if ('flag' in c) return `${f(c.flag)} == ${c.is ? 1 : 0}`;
    if ('state' in c) return `getObjectState(${thing(c.state)}) == ${c.is}`;
    if ('kid' in c) return `VAR_EGO ${c.is ? '==' : '!='} ${thing(c.kid)}`;
    if ('actor' in c) return `getActorRoom(${thing(c.actor)}) ${c.is ? '==' : '!='} ${r(c.in)}`;
    return `getObjectOwner(${thing(c.has)}) ${c.is ? '==' : '!='} VAR_EGO`;
  };
  /** ScummC's && works on whole expressions, so chain conditions as nested ifs. */
  const guarded = (tests: string[], body: string[]): string[] =>
    tests.reduceRight<string[]>((inner, t) => [`if(${t}) {`, ...inner.map((l) => `    ${l}`), '}'], body);

  const talkers = game.actors.filter((a) => a.voice);
  /**
   * Starts a page's syllables. ScummC numbers have 16 bits, so breaths go in as two sets of 14 flags: a page
   * of speech is at most 80 letters, or 27 syllables.
   */
  const chatter = (who: string, page: string): string[] => {
    if (who === 'narrator' || (who !== 'ego' && !ix.actor(who).voice)) return [];
    const sounds = babble(page);
    const flags = (from: number) => sounds.slice(from, from + 14).reduce<number>((all, x, i) => all + (x === null ? 2 ** i : 0), 0);
    return [`babble(${who === 'ego' ? 'VAR_EGO' : thing(who)}, ${sounds.length}, ${page.length}, ${flags(0)}, ${flags(14)});`];
  };
  const say = (who: string, line: string): string[] => {
    const speaker = who === 'ego' ? 'VAR_EGO' : who === 'narrator' ? '255' : thing(who);
    return paginate(line).flatMap((page) => {
      const sounds = chatter(who, page);
      return [...sounds, `actorSay(${speaker}, ${str(page)});`, 'waitForMessage();', ...(sounds.length ? ['stopScript(babble);'] : [])];
    });
  };
  const speech = (who: string, line: Line): string[] =>
    typeof line === 'string' ? say(who, line) : kids.flatMap((k) => guarded([`VAR_EGO == ${thing(k)}`], say(who, line[k])));

  const step = (s: Step): string[] => {
    if ('say' in s) return speech(s.say, s.line);
    if ('set' in s) return [`${f(s.set)} = ${s.to ? 1 : 0};`];
    if ('state' in s) return [`setObjectState(${thing(s.state)}, ${s.to});`];
    if ('take' in s) return [`pickupObject(${thing(s.take)}, ${r(ix.object(s.take).room)});`, `setObjectState(${thing(s.take)}, 0);`, 'showInventory(1);'];
    if ('lose' in s) {
      // It may never have been picked up, so it has to leave its room as well.
      const o = thing(s.lose);
      return [`setObjectOwner(${o}, 0);`, `setObjectState(${o}, 0);`, `setObjectClass(${o}, [ 0x80 + ClassUntouchable ]);`, 'showInventory(0);'];
    }
    if ('handOver' in s) return ['setObjectOwner(a, b);', 'showInventory(0);'];
    if ('goto' in s) {
      return [
        ...kids.flatMap((k) => guarded([`VAR_EGO == ${thing(k)}`], [`putActorAt(VAR_EGO, ${arrival(ix, k, s.at).x}, ${s.at.y}, ${r(s.goto)});`])),
        'cameraFollowActor(VAR_EGO);',
        'setCurrentActor(VAR_EGO);', `setActorDirection(${ANGLE[s.at.face]});`, 'breakScript();',
      ];
    }
    if ('walk' in s) {
      const who = s.walk === 'ego' ? 'VAR_EGO' : thing(s.walk);
      return [`walkActorTo(${who}, ${s.to.x}, ${s.to.y});`, `waitForActor(${who});`];
    }
    if ('face' in s) return [`setCurrentActor(${s.face === 'ego' ? 'VAR_EGO' : thing(s.face)});`, `setActorDirection(${ANGLE[s.to]});`];
    if ('hide' in s) return [`putActorAt(${thing(s.hide)}, 0, 0, 0);`];
    if ('place' in s) {
      return [
        `putActorAt(${thing(s.place)}, ${s.at.x}, ${s.at.y}, ${r(s.room)});`,
        `setCurrentActor(${thing(s.place)});`, `setActorDirection(${ANGLE[s.at.face]});`,
      ];
    }
    if ('cut' in s) return [`startRoom(${r(s.cut)});`, `setCameraAt(${s.x});`, 'breakScript();'];
    if ('back' in s) return ['cameraFollowActor(VAR_EGO);', 'breakScript();'];
    if ('wait' in s) return [`delay(${s.wait});`];
    if ('hush' in s) return ['hushed = 1;'];
    if ('drop' in s) return [`setCurrentVerb(${v(s.drop)});`, 'setVerbOff();', 'redrawVerb();'];
    if ('end' in s) return [`ended = ${endings.find((e) => e.id === s.as)?.good ?? true ? 1 : 2};`, 'while(1) {', ...say('narrator', s.end).map((l) => `    ${l}`), '}'];
    const n = depth++;
    branches = Math.max(branches, depth);
    const code = [
      `taken${n} = 0;`,
      ...guarded(s.if.map(cond), [`taken${n} = 1;`]),
      `if(taken${n}) {`, ...s.then.flatMap(step).map((l) => `    ${l}`), '}',
      ...(s.else ? [`unless(taken${n}) {`, ...s.else.flatMap(step).map((l) => `    ${l}`), '}'] : []),
    ];
    depth--;
    return code;
  };
  /** How many ifs deep the current step is, and the deepest any step in this script goes. Each level needs a variable. */
  let depth = 0;
  let branches = 0;
  const script = (head: string, body: () => string[]): string => {
    branches = 0;
    const lines = body();
    const locals = Array.from({ length: branches }, (_, i) => `int taken${i};`);
    return `    script ${head} {\n${[...locals, ...lines].map((l) => `        ${l}`).join('\n')}\n    }\n`;
  };
  const rule = (x: Rule): string[] => guarded([...matches('a', x.a), ...matches('b', x.b), ...(x.when ?? []).map(cond)], [...x.do.flatMap(step), 'return;']);
  const active = game.verbs.filter((x) => x.id !== 'newkid');

  // ---- Rooms ----

  const rooms = game.rooms.map((room) => {
    files.set(`${room.id}.bmp`, roomBmp(room.image));
    files.set(`${room.id}.box`, boxFile(room.walk));
    const objects = room.objects.map((o) => {
      const states = (o.images ?? []).map((img, i) => {
        files.set(`${o.id}_${i + 1}.bmp`, roomBmp(img));
        return `            { ${o.stand.x - o.x}, ${o.stand.y - o.y}, "${o.id}_${i + 1}.bmp" }`;
      });
      return `    object o_${o.id} {
        name = ${str(o.name)};
        x = ${o.x};
        y = ${o.y};
        w = ${o.w};
        h = ${o.h};
        dir = ${DIR[o.stand.face]};
${o.offstage || o.scenery ? '        class = { ClassUntouchable };\n' : ''}${states.length ? `        states = {\n${states.join(',\n')}\n        };\n        state = ${o.state ?? 0};\n` : ''}${
  o.within ? `        parent = o_${o.within.object};\n        parent_state = ${o.within.state};\n` : ''}    }`;
    });
    return `room ${r(room.id)} {
    image = "${room.id}.bmp";
    boxd = "${room.id}.box";
    trans = 0;

${room.objects.map((o) => `    object o_${o.id};`).join('\n')}

${objects.join('\n\n') || '    // ScummC has no word for a room with nothing in it.\n    script nothing() { breakScript(); }'}
}`;
  });

  // ---- Characters ----

  const costumes = game.actors.map((a) => {
    files.set(`${a.id}.scost`, costume(a, files));
    return a.id;
  });
  const setupActor = (a: Actor) => `        setCurrentActor(a_${a.id});
        initActor();
        setActorCostume(c_${a.id});
        setActorName(${str(a.name)});
        setActorWalkSpeed(${WALK_SPEED.x}, ${WALK_SPEED.y});
        setActorTalkColor(${FIRST_COLOR + a.color});
        setActorWidth(${ACTOR_W});
        setActorAnimSpeed(1);
${a.kid ? '' : '        setActorIgnoreBoxes();\n'}        putActorAt(a_${a.id}, ${a.at.x}, ${a.at.y}, ${r(a.at.room)});
        setActorDirection(${ANGLE[a.at.face]});`;

  // ---- Sound ----

  const tunes = game.tunes ?? [];
  // ScummVM won't start a sound that is still playing, so a tune is two halves that take turns.
  for (const t of tunes) renderTune(t, 2, SCUMMVM_FRAME).samples.forEach((half, i) => files.set(`${t.id}_${i}.soun`, soundFile(half)));
  for (const a of talkers) {
    for (let i = 0; i < SYLLABLES; i++) files.set(`${a.id}_${i}.soun`, soundFile(renderSyllable(a.voice!, i)));
  }
  const jukebox = tunes.length ? `
    // Plays the tune of the room on screen. Each half starts while the last notes of the one before ring on.
    script jukebox() {
        int tune, playing, half, left, length;

        while(1) {
            tune = 0;
            switch(VAR_ROOM) {
${game.rooms.filter((x) => x.tune).map((x) => `            case ${r(x.id)}:\n                tune = t_${x.tune}_0;\n                break;`).join('\n')}
            }
${game.finale ? `            if(ended == 1) tune = t_${game.finale}_0;\n` : ''}            if(hushed) tune = 0;
            if(tune != playing) {
                if(playing) {
                    stopSound(playing);
                    stopSound(playing + 1);
                }
                playing = tune;
                half = 1;
                left = 0;
                switch(tune) {
${tunes.map((t) => `                case t_${t.id}_0:\n                    length = ${tuneFrames(t) / 2};\n                    break;`).join('\n')}
                }
            }
            if(playing) {
                // A loaded game comes back silent, so start again.
                unless(isSoundRunning(playing + half)) left = 0;
                if(left <= 0) {
                    half = 1 - half;
                    startSound(playing + half);
                    left = length;
                }
                left--;
            }
            breakScript();
        }
    }
` : '';
  const chatterbox = talkers.length ? `
    // The sound of somebody talking. Each bit of the two rests is a breath.
    script babble(int who, int count, int seed, int rests, int moreRests) {
        int k, which, wait;

        while(k < count) {
            if(k == 14) rests = moreRests;
            unless(rests & 1) {
                which = (seed + (k * (k + 1)) / 2) & ${SYLLABLES - 1};
                switch(who) {
${talkers.map((a) => `                case ${thing(a.id)}:\n                    startSound(s_${a.id}_0 + which);\n                    break;`).join('\n')}
                }
            }
            rests = rests / 2;
            k++;
            wait = ${SYLLABLE_FRAMES};
            while(wait) {
                breakScript();
                wait--;
            }
        }
    }
` : '';

  // ---- Where to stand for each thing ----

  const spots = all.flatMap((id) => {
    const t = ix.thing(id);
    if ('kid' in t && t.kid) {
      return [
        `case ${thing(id)}:`, `    y = getObjectY(${thing(id)});`,
        `    if(getObjectX(VAR_EGO) <= getObjectX(${thing(id)})) {`, `        x = getObjectX(${thing(id)}) - ${KID_GAP};`, '        face = 90;', '    }',
        '    else {', `        x = getObjectX(${thing(id)}) + ${KID_GAP};`, '        face = 270;', '    }', '    break;',
      ];
    }
    const at = t.stand!;
    return [`case ${thing(id)}:`, `    x = ${at.x};`, `    y = ${at.y};`, `    face = ${ANGLE[at.face]};`, '    break;'];
  });

  const prompts = active.filter((x) => x.prep).flatMap((x) => {
    const ids = all.filter((id) => ix.traits(id).some((t) => x.promptOn?.includes(t)));
    return ids.length ? guarded([`vrb == ${v(x.id)}`, `(${ids.map((id) => `obj == ${thing(id)}`).join(' || ')})`], [`prepo[0] = ${str(x.prep!)};`, 'wantsSecond = 1;']) : [];
  });
  const lines = (list: string[], depth: number) => list.map((l) => ' '.repeat(depth * 4) + l).join('\n');

  files.set('font.char', fontFile());
  files.set('game.scc', `// ${game.title}. Generated by Craniac Instansion; edit the game, not this file.
#include <scummVars6.s>

${game.verbs.map((x) => `verb ${v(x.id)};`).join('\n')}
verb SentenceLine;
${Array.from({ length: INV_SLOTS }, (_, i) => `verb slot${i} @ ${100 + i};`).join('\n')}
verb arrowUp @ ${100 + INV_SLOTS};
verb arrowDown @ ${101 + INV_SLOTS};

${game.actors.map((a) => `actor a_${a.id};`).join('\n')}

${game.flags.map((x) => `bit ${f(x)};`).join('\n')}
bit locked, wantsSecond, hushed, doomed;
int ended;
${clocks.map((c) => `int clock_${c.id};\nbit was_${c.id}, is_${c.id};`).join('\n')}
int verbNow, firstThing, secondThing, invTop, invMax;
${Array.from({ length: INV_SLOTS }, (_, i) => `int inv${i};`).join('\n')}
char *prepo;

${game.rooms.map((room) => `room ${r(room.id)} {\n${room.objects.map((o) => `    object o_${o.id};`).join('\n')}\n}`).join('\n')}

${rooms.join('\n\n')}

room Main {
    chset letters @ 1 = "font.char";
${game.actors.map((a) => `    cost c_${a.id} = "${a.id}.cost";`).join('\n')}
${tunes.flatMap((t) => [0, 1].map((i) => `    sound t_${t.id}_${i} = "${t.id}_${i}.soun";`)).join('\n')}
${talkers.flatMap((a) => Array.from({ length: SYLLABLES }, (_, i) => `    sound s_${a.id}_${i} = "${a.id}_${i}.soun";`)).join('\n')}
${chatterbox}${jukebox}
    script showInventory(int obj) {
        invMax = ((getInventoryCount(VAR_EGO) + ${INV_COLS - 1}) / ${INV_COLS}) * ${INV_COLS} - ${INV_SLOTS};
        if(invMax < 0) invMax = 0;
        // Something new: scroll to it.
        if(obj) invTop = invMax;
        if(invTop > invMax) invTop = invMax;
${Array.from({ length: INV_SLOTS }, (_, i) => `        inv${i} = findInventory(VAR_EGO, invTop + ${i + 1});\n        setCurrentVerb(slot${i});\n        redrawVerb();`).join('\n')}
        setCurrentVerb(arrowUp);
        if(invTop > 0) setVerbOn();
        unless(invTop > 0) setVerbOff();
        redrawVerb();
        setCurrentVerb(arrowDown);
        if(invTop < invMax) setVerbOn();
        unless(invTop < invMax) setVerbOff();
        redrawVerb();
    }

    script selectVerb(int vrb) {
        verbNow = vrb;
        firstThing = 0;
        secondThing = 0;
        wantsSecond = 0;
        prepo = 0;
        setCurrentVerb(SentenceLine);
        redrawVerb();
    }

    script lock() {
        locked = 1;
        cursorOff();
        userPutOff();
    }

    script unlock() {
        locked = 0;
        selectVerb(${v('walk')});
        cursorOn();
        userPutOn();
    }

${active.map((x) => script(`${rules(x.id)}(int a, int b)`, () => game.rules.filter((y) => y.verb === x.id).flatMap(rule))).join('\n')}
${clocks.length ? script('checkClocks()', () => clocks.flatMap((c) =>
    [`is_${c.id} = 0;`, ...guarded([`clock_${c.id} < ${c.beats.length}`, ...c.when.map(cond)], [`is_${c.id} = 1;`])])) : ''}
${clocks.map((c) => script(`beats_${c.id}()`, () => [`clock_${c.id}++;`, ...c.beats.flatMap((b, i) => (b.length ? guarded([`clock_${c.id} == ${i + 1}`], [...b.flatMap(step), 'return;']) : []))])).join('\n')}
${dooms.length ? script('checkDoom()', () => ['if(doomed) return;', ...dooms.flatMap((d) => guarded(d.when.map(cond), ['doomed = 1;'])),
    ...(tell ? guarded(['doomed'], say('narrator', DOOMED)) : [])]) : ''}
    // Walk over, then do what the rules say.
    script perform(int vrb, int a, int b) {
        int target, x, y, face;

        target = 0;
        if(a <= 0xF || getObjectOwner(a) == 0xF) target = a;
        if(b) if(b <= 0xF || getObjectOwner(b) == 0xF) target = b;
${game.verbs.filter((x) => x.far).map((x) => `        if(vrb == ${v(x.id)}) target = 0;`).join('\n')}
        if(target) {
            switch(target) {
${lines(spots, 3)}
            }
            walkActorTo(VAR_EGO, x, y);
            waitForActor(VAR_EGO);
            setCurrentActor(VAR_EGO);
            setActorDirection(face);
        }
        lock();
${clocks.length ? '        checkClocks();\n        while(isScriptRunning(checkClocks)) breakScript();\n' : ''}${clocks.map((c) => `        was_${c.id} = is_${c.id};\n`).join('')}        switch(vrb) {
${active.map((x) => `        case ${v(x.id)}:\n            ${rules(x.id)}(a, b);\n            while(isScriptRunning(${rules(x.id)})) breakScript();\n            break;`).join('\n')}
        }
${clocks.length ? '        checkClocks();\n        while(isScriptRunning(checkClocks)) breakScript();\n' : ''}${clocks.map((c) => `        if(was_${c.id}) if(is_${c.id}) {
            beats_${c.id}();
            while(isScriptRunning(beats_${c.id})) breakScript();
        }
`).join('')}${dooms.length ? '        checkDoom();\n        while(isScriptRunning(checkDoom)) breakScript();\n' : ''}        unlock();
    }

    script thingUnderMouse() {
        int obj;

        if(VAR_MOUSE_Y >= ${INV_Y}) {
            obj = getVerbAt(VAR_MOUSE_X, VAR_MOUSE_Y);
            switch(obj) {
${Array.from({ length: INV_SLOTS }, (_, i) => `            case slot${i}:\n                return inv${i};`).join('\n')}
            }
            return 0;
        }
        if(VAR_MOUSE_Y < ${ROOM_TOP} || VAR_MOUSE_Y >= ${ROOM_TOP + ROOM_H}) return 0;
        obj = getActorAt(VAR_VIRT_MOUSE_X, VAR_VIRT_MOUSE_Y);
        unless(obj) obj = getObjectAt(VAR_VIRT_MOUSE_X, VAR_VIRT_MOUSE_Y);
        return obj;
    }

    // Keep the sentence line in step with the pointer.
    script hover() {
        int obj;

        if(locked || isScriptRunning(perform)) return;
        thingUnderMouse();
        obj = VAR_RETURN;
        if(wantsSecond) {
            if(obj == firstThing) obj = 0;
            if(obj == secondThing) return;
            secondThing = obj;
        }
        else {
            if(obj == firstThing) return;
            firstThing = obj;
        }
        setCurrentVerb(SentenceLine);
        redrawVerb();
    }

    script watchMouse() {
        while(1) {
            hover();
            breakScript();
        }
    }

    script nextKid() {
        setObjectClass(VAR_EGO, [ ClassUntouchable ]);
        switch(VAR_EGO) {
${kids.map((k, i) => `        case ${thing(k)}:\n            VAR_EGO = ${thing(kids[(i + 1) % kids.length])};\n            break;`).join('\n')}
        }
        setObjectClass(VAR_EGO, [ 0x80 + ClassUntouchable ]);
        invTop = 0;
        cameraFollowActor(VAR_EGO);
        showInventory(0);
        selectVerb(${v('walk')});
    }

    script pick(int vrb, int obj) {
        if(wantsSecond) {
            if(obj == firstThing) return;
            secondThing = obj;
        }
        else {
            firstThing = obj;
${lines(prompts, 3)}
        }
        setCurrentVerb(SentenceLine);
        redrawVerb();
        if(wantsSecond) unless(secondThing) return;
        doSentence(vrb, firstThing, 0, secondThing);
    }

    script input(int area, int cmd, int button) {
        int obj;

        if(locked || area == 4) return;
        if(area == 1) if(cmd == arrowUp || cmd == arrowDown) {
            if(cmd == arrowUp) invTop -= ${INV_COLS};
            if(cmd == arrowDown) invTop += ${INV_COLS};
            showInventory(0);
            return;
        }
        if(area == 1 && cmd < slot0) {
            if(cmd == ${v('newkid')}) {
                stopSentence();
                nextKid();
            }
            else if(cmd != SentenceLine) selectVerb(cmd);
            return;
        }
        if(button == 2) selectVerb(${v('whatis')});
        stopSentence();
        hover();
        thingUnderMouse();
        obj = VAR_RETURN;
        if(obj) {
            pick(verbNow, obj);
            return;
        }
        if(area != 2) return;
        selectVerb(${v('walk')});
        walkActorTo(VAR_EGO, VAR_VIRT_MOUSE_X, VAR_VIRT_MOUSE_Y);
    }

    script setupVerbs() {
        setCurrentVerb(SentenceLine);
        initVerb();
        setVerbName("%v{verbNow} %n{firstThing} %s{prepo} %n{secondThing}");
        setVerbXY(0, ${SENTENCE_Y});
        setVerbColor(${FIRST_COLOR + COLOR.sentence});
        setVerbOn();
${game.verbs.map((x, i) => `        setCurrentVerb(${v(x.id)});
        initVerb();
        setVerbName(${str(x.name)});
        setVerbXY(${(i % VERB_COLS) * VERB_COL_W}, ${VERB_Y + Math.floor(i / VERB_COLS) * 8});
        setVerbColor(${FIRST_COLOR + COLOR.verb});
        setVerbHiColor(${FIRST_COLOR + COLOR.hot});
        setVerbKey('${x.key}');
        setVerbOn();
        redrawVerb();`).join('\n')}
${Array.from({ length: INV_SLOTS }, (_, i) => `        setCurrentVerb(slot${i});
        initVerb();
        setVerbName("%n{inv${i}}");
        setVerbXY(${(i % INV_COLS) * INV_COL_W}, ${INV_Y + Math.floor(i / INV_COLS) * 8});
        setVerbColor(${FIRST_COLOR + COLOR.inventory});
        setVerbOn();`).join('\n')}
${[['arrowUp', ARROW_UP, 0], ['arrowDown', ARROW_DOWN, 8]].map(([name, glyph, y]) => `        setCurrentVerb(${name});
        initVerb();
        setVerbName("${glyph}");
        setVerbXY(${INV_ARROW_X}, ${INV_Y + Number(y)});
        setVerbColor(${FIRST_COLOR + COLOR.verb});`).join('\n')}
    }

    script setupActors() {
${game.actors.map(setupActor).join('\n')}
    }

${script('opening()', () => game.start.do.flatMap(step))}
    script main(int bootParam) {
        VAR_TIMER_NEXT = ${TICKS_PER_FRAME};
        VAR_TALKSTOP_KEY = '.';
        VAR_VERB_SCRIPT = input;
        VAR_SENTENCE_SCRIPT = perform;
        VAR_INVENTORY_SCRIPT = showInventory;

        loadRoom(Main);
        lockRoom(Main);
        setScreen(${ROOM_TOP}, ${ROOM_TOP + ROOM_H});
        initCharset(letters);
        printBegin();
        printAt(0, 0);
        printLeft();
        printClipped(330);
        printColor(${FIRST_COLOR + COLOR.narrator});
        printEnd();
        VAR_CHARINC = ${TALK_PER_CHAR};

${tunes.length ? '        jukebox();\n' : ''}        lock();
        verbNow = ${v('walk')};
        setupActors();
        VAR_EGO = ${thing(game.start.kid)};
        setObjectClass(VAR_EGO, [ 0x80 + ClassUntouchable ]);
        cameraFollowActor(VAR_EGO);
        setupVerbs();
        watchMouse();
        selectVerb(${v('walk')});
        opening();
        while(isScriptRunning(opening)) breakScript();
        unlock();
    }
}
`);
  return { files, costumes };
}

/** A costume script: one body limb, plus a talking limb laid over it. */
function costume(a: Actor, files: Map<string, string | Buffer>): string {
  const height = a.costume.S.stand.length;
  const pictures: string[] = [];
  const codes = [...new Set(Object.values(a.costume).flatMap((set) => [set.stand, set.talk, ...set.walk]).flat().join('').replaceAll('.', ''))];
  const add = (name: string, img: Image) => {
    files.set(`${a.id}_${name}.bmp`, costumeBmp(img, codes));
    pictures.push(`picture ${name} = { path = "${a.id}_${name}.bmp", position = { ${-img[0].length / 2}, ${-height} } };`);
  };
  const frames = (dir: string, set: FrameSet) => {
    add(`stand${dir}`, set.stand);
    add(`talk${dir}`, set.talk);
    set.walk.forEach((img, i) => add(`walk${dir}${i}`, img));
  };
  const views: [string, string][] = [['S', 'S'], ['N', a.costume.N ? 'N' : 'S'], ['E', a.costume.E ? 'E' : 'S'], ['W', a.costume.E ? 'E' : 'S']];
  frames('S', a.costume.S);
  if (a.costume.N) frames('N', a.costume.N);
  if (a.costume.E) frames('E', a.costume.E);
  const count = (dir: string) => a.costume[dir as 'S' | 'N' | 'E']!.walk.length;
  const anim = (name: string, limbs: (from: string) => string) =>
    `anim ${name} = {\n${views.map(([to, from]) => `    ${to} = { ${limbs(from)} };`).join('\n')}\n};`;
  return `palette(${Array.from({ length: 32 }, (_, i) => (i && codes[i - 1] ? FIRST_COLOR + colorOf(codes[i - 1]) : 0)).join(',')});
flags = FLIP;

${pictures.join('\n')}

limb talking;
limb body;

${anim('walk', (d) => `body(${Array.from({ length: count(d) }, (_, i) => `walk${d}${i}, walk${d}${i}`).join(', ')}), talking(HIDE)`)}
${anim('stand', (d) => `body(stand${d}), talking(SHOW)`)}
${anim('init', (d) => `body(stand${d})`)}
${anim('talkStart', (d) => `talking(stand${d}, stand${d}, talk${d}, talk${d})`)}
${anim('talkStop', () => 'talking()')}
`;
}
