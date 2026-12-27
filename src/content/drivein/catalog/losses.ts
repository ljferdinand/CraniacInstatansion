/**
 * Ways for a night to take a kid. The others play on, and can still win: whatever only that kid knew how to do, a friend remembers
 * (see `lostRoxy` and the like in givers.ts). With one kid left nobody can run the projector for whoever is in the film, so that's a ruined night.
 *
 * Every one is somewhere a kid goes on purpose, after thinking twice, with a warning to read beforehand. The worst of it is out of sight.
 */
import type { KidLoss } from '../../../generator/catalog.ts';
import type { Rule, Step } from '../../../format/types.ts';
import { KIDS, type Kid, ego, flag, kid, lost, narrator, on, says, when } from '../script.ts';
import { resume } from '../rules.ts';

/** How it goes for one kid: what's seen before they're gone, and what the others would have heard after. */
interface Scene {
  before: Step[];
  after: Step[];
}

function loss(
  about: Pick<KidLoss, 'id' | 'name' | 'withoutGiver'>, [verb, thing]: [string, string], sign: Rule, [room, x]: [string, number], thinksTwice: Step[], scene: (k: Kid) => Scene,
): KidLoss {
  const warned = `${about.id}Warned`;
  const warning = { verb: sign.verb, a: sign.a };
  return {
    ...about, sign: warning,
    rules: [
      sign,
      when([flag(warned, false)], on(verb, thing, { set: warned, to: true }, ...thinksTwice)),
      when([flag('alone')], on(verb, thing, ego("No. There's nobody left to come looking for me."))),
      ...KIDS.map((k) => when([kid(k)], on(verb, thing,
        ...scene(k).before,
        // The camera stays on the spot, and there's nobody in it.
        { cut: room, x },
        { hide: k },
        { tune: 'dread' },
        { wait: 60 },
        ...scene(k).after,
        { wait: 60 },
        { set: lost(k), to: true },
        { if: [flag('lostOne')], then: [{ set: 'alone', to: true }, { set: 'ruined', to: true }], else: [{ set: 'lostOne', to: true }] },
        { lost: 'ego', as: about.id },
        ...resume,
        narrator(`Whatever {${k}} was carrying is in your pockets now. Nobody handed it to you.`),
        { if: [flag('alone')], then: [ego("...Hello? Anybody? It's just me, isn't it.")], else: [ego(`...{${k}}? {${k}}! That isn't funny!`)] }))),
    ],
    dooms: [{ id: 'aloneDoom', name: 'Losing two kids', when: [flag('alone')], sign: warning }],
  };
}

export const losses: KidLoss[] = [
  loss({ id: 'longSlide', name: 'Down the slide', withoutGiver: 'slide' }, ['use', 'slide'],
    on('read', 'slide', narrator('"JOLLY JIM SAYS: ONE AT A TIME! WAIT FOR THE LAST ONE TO COME OUT!"'), ego('Under it somebody has kept a tally. Eleven went in. Seven came out.')),
    ['playground', 320],
    [ego("It's only nine feet long. ...Why can't I see the bottom from here? No. No, thank you.")],
    () => ({
      before: [ego('Nine feet. The hero always goes first.', "If there's a snack at the bottom, I'm keeping it.", "I don't trust these welds. I'll be quick.")],
      after: [
        narrator('*wheeeeeeeee*'),
        { wait: 90 },
        narrator('It is a nine-foot slide. It has been a minute.'),
        { wait: 60 },
        narrator('*wheeeeeeeee* That came from a lot farther down.'),
        { wait: 90 },
        narrator('Jolly Jim is still smiling. He has more teeth than he did.'),
      ],
    })),
  loss({ id: 'sayWhen', name: 'Somebody to push' }, ['use', 'swings'],
    on('read', 'swings', narrator('Scratched into the seat: "HE PUSHES UNTIL YOU SAY WHEN."'), ego('Who does?')),
    ['playground', 160],
    [narrator('*squeeeeak*'), ego("Whee! Okay, who's pushing? ...No, really. Who's pushing? I'm getting off.")],
    () => ({
      before: [narrator('*squeak* ...*squeak*'), ego("There's that push again. Higher! It's like flying!", 'Higher! I can see the snack bar!', "Nice, steady push. Whoever you are, you've done this before.")],
      after: [
        narrator('*squeak* ...*squeak* ...*squeak*'),
        narrator('Higher. Higher than the chains are long.'),
        { wait: 90 },
        narrator('The swing comes back down by itself. The seat is still warm.'),
        { wait: 60 },
        narrator('*squeak* Somebody goes on pushing it.'),
      ],
    })),
  loss({ id: 'otherSide', name: 'The other stall' }, ['open', 'otherStall'],
    on('read', 'otherStall', narrator('"NOPE." And under it, smaller: "I MEAN IT. IT GOES BACK FARTHER THAN THAT."'), ego('Than what?')),
    ['restroom', 160],
    [ego("It isn't even locked. ...There's a breeze coming out. I'm going to do what the sign says.")],
    () => ({
      before: [ego('One peek. The audience would never forgive me.', "I bet this is where they keep the GOOD paper.", "It's three walls and a door. ...So where's the back wall?")],
      after: [
        narrator('*creeeeak* ...*click*'),
        { wait: 60 },
        narrator('Footsteps, going away. The stall is four feet deep. They go on for a long time.'),
        { wait: 120 },
        says('stallMan', "...Hello? Is somebody in that one?"),
        { wait: 60 },
        narrator('For just a moment, the sign says "YEP."'),
      ],
    })),
  loss({ id: 'yourCall', name: 'A call for you' }, ['pickup', 'phone'],
    on('whatis', 'phone', ego('A pay phone. Somebody scratched into it: "IF IT ASKS FOR YOU, YOU ARE NOT HERE."')),
    ['gate', 160],
    [narrator('"Hello," says the phone. "Who is this, please?"'), ego("Nobody! Wrong number! ...I didn't dial anything. I'm hanging up.")],
    (k) => ({
      before: [
        narrator(`"Hello again," says the phone. "Is {${k}} there?"`),
        ego('Speaking! Who is calling?', "Yeah, that's me! Is this about a pizza?", "...Yes. That's me. How do you know my name?"),
        { wait: 60 },
        ego('Uh-huh. ...Uh-huh. ...Oh. What, right NOW?'),
      ],
      after: [
        narrator('The receiver swings at the end of its cord.'),
        { wait: 90 },
        narrator('"Thank you," it says. "Is there anybody else there?"'),
      ],
    })),
];
