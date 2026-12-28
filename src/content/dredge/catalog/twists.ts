/** Who is behind it all. A run has one of these in the cellar, giving orders. Lines are in the order badge, tape, dare. */
import type { Twist } from '../../../generator/catalog.ts';
import type { Rule } from '../../../format/types.ts';
import { ham, machine, chess } from '../sprites.ts';
import { voices } from '../voices.ts';
import { BOSS, ego, flag, narrator, on, pair, says, when } from '../script.ts';

const muted = flag('bossMuted');
const at = { room: 'cellar', ...BOSS };
const stand = { x: 152, y: 114, face: 'E' } as const;

/** What all of them do. `after` is what's left once it's quiet. */
const common = (after: string, wrong: string): Rule[] => [
  when([muted], on('whatis', '$boss', ego(after))),
  ...['push', 'pull', 'pickup', 'open', 'use', 'turnoff', 'turnon'].map((verb) => when([muted], on(verb, '$boss', ego("It's finally quiet. I'm not going to touch it.")))),
  ...['give', 'use'].map((verb) => when([muted], pair(verb, '*', '$boss', ego("It's finally quiet. I'm not going to touch it.")))),
  ...['give', 'use'].map((verb) => pair(verb, '*', '$boss', says('$boss', wrong), ego("It didn't mind that at all. It has to be something it HATES."))),
];

export const twists: Twist[] = [
  {
    id: 'ham', kind: 'boss', goals: ['muteHam'],
    actor: { id: 'ham', name: 'The Ham', color: 9, voice: voices.ham, traits: ['person'], at, stand, costume: ham },
    words: {
      name: 'the ham',
      order: 'More GUESTS, Verity. A table looks so EMPTY without guests.',
      always: 'They always stay long. Set the table. SET THE TABLE.',
      hello: 'Company! Lovely. Wipe your feet. Now SIT. Dinner is... any year now.',
      sit: 'SIT DOWN. Nobody leaves the table before the HAM.',
      seenBadge: "It's a ham. A TALKING ham. There is no badge for this.", seenTape: 'The voice of the whole house is a HAM. I need a bigger tape.', seenDare: 'A HAM? We were scared of a HAM? ...I am a LITTLE scared of the ham.',
      tube: 'Is somebody THERE? Have you been FED?',
      board: 'NO CONDIMENTS IN THE CELLAR. NO FRUIT. IT GETS UPSET.', fears: 'mustard, or apples',
      quiet: "It's only a ham. ...I bought it in 1957. It was on sale.",
      gripe: 'It wants the table set for eight. It has wanted that since 1957.',
      end: 'The Dredges had soup. Nobody made them.',
    },
    rules: [
      ...common('A cold ham. A quiet, ordinary ham. I may never eat lunch again.', 'What is THAT? Put it on the table. Everything goes on the TABLE.'),
      on('whatis', 'ham', ego("The ham. It's been on that plate since 1957, giving orders. It keeps looking around for {boss.fears}."), says('ham', 'I do not see a FORK in your hand.')),
      on('read', 'ham', narrator('A small flag on a toothpick: "HONEY GLAZED."'), says('ham', 'EYES on your own plate.')),
      on('open', 'ham', says('ham', 'I am not that kind of ham.')),
      ...['push', 'pull', 'pickup', 'use'].map((verb) => on(verb, 'ham', says('ham', 'NOT until everyone is SEATED.'))),
      ...['turnon', 'turnoff'].map((verb) => on(verb, 'ham', ego('If only. There are no buttons on a ham.'))),
    ],
  },
  {
    id: 'machine', kind: 'boss', goals: ['muteMachine'],
    actor: { id: 'machine', name: 'The Machine', color: 11, voice: voices.machine, traits: ['person'], at, stand, costume: machine },
    words: {
      name: 'the machine',
      order: 'INSERT GUEST. INSERT GUEST. INSERT GUEST.',
      always: 'ALL SALES ARE FINAL. MAKE ANOTHER SELECTION.',
      hello: 'WELCOME, VALUED GUESTS. PLEASE STAND ON THE CARPET. PLEASE KEEP STANDING THERE.',
      sit: 'NO REFUNDS. NO RETURNS. RETURN TO YOUR SLOT.',
      seenBadge: "It's a snack machine. It should not know my name.", seenTape: 'I know that hum! That is the hum! The house has been humming SNACKS!', seenDare: "It's a SNACK machine! Does anybody have a quarter?",
      tube: 'YOU ARE NUMBER... NINE. YOUR CALL IS IMPORTANT.',
      board: 'NEVER GIVE IT BAD MONEY. NEVER HANG A SIGN ON IT. IT BELIEVES SIGNS.', fears: 'fake money, or a sign with bad news on it',
      quiet: "It has stopped. ...It came with the house. We thought it was the landlord.",
      gripe: 'It takes exact change and gives inexact orders.',
      end: 'The machine gave everybody one free mint.',
    },
    rules: [
      ...common('A dark snack machine. One bag of pretzels is still hanging by a corner. Some things never change.', 'THAT IS NOT LEGAL TENDER. THAT IS NOT EVEN TENDER.'),
      on('whatis', 'machine', ego("A snack machine. It's been giving orders for thirty years. It's nervous about {boss.fears}."), says('machine', 'PLEASE MAKE A SELECTION. YOU HAVE BEEN SELECTED.')),
      on('read', 'machine', narrator('"B4: PRETZELS. B5: MINTS. B6: DO AS I SAY."'), says('machine', 'THANK YOU FOR READING.')),
      on('open', 'machine', says('machine', 'ONLY AUTHORIZED PERSONNEL MAY HAVE A SNACK.')),
      on('turnoff', 'machine', ego('The plug goes into the wall, and the wall is holding on to it.')),
      ...['push', 'pull', 'pickup', 'use', 'turnon'].map((verb) => on(verb, 'machine', says('machine', 'TILTING THE MACHINE WILL RESULT IN DINNER.'))),
    ],
  },
  {
    id: 'chess', kind: 'boss', goals: ['muteChess'],
    actor: { id: 'chess', name: 'The Chess Set', color: 15, voice: voices.chess, traits: ['person'], at, stand, costume: chess },
    words: {
      name: 'the chess set',
      order: 'We are short of pieces, Verity. Bring us three more.',
      always: 'They will stay until the end of the game. Nobody has seen the end of the game.',
      hello: 'Ah. New pieces. Stand on a square, please. Do not speak until moved.',
      sit: 'Illegal move. Back to your square.',
      seenBadge: "It's a chess set. I have a chess badge. I am giving it back.", seenTape: '*tick* *tick* *tick* That ticking. It was somebody THINKING.', seenDare: 'We have been pushed around by a BOARD GAME?',
      tube: 'Pawn to the hall. Pawn to the hall. PAWN TO THE HALL.',
      board: 'ONLY CHESS IN THE CELLAR. ANY OTHER GAME MAKES IT LOSE ITS PLACE.', fears: 'any other game',
      quiet: "Whose move is it? ...Nobody's. Well. Isn't that nice.",
      gripe: 'It has been thinking about one move since 1957.',
      end: 'The Dredges took up cards.',
    },
    rules: [
      ...common('Thirty-one chess pieces and one bad idea. Not a word out of any of them.', 'That is not a move. Try to keep up.'),
      on('whatis', 'chess', ego("A chess set, with a little screen. It moves by itself, and then everybody upstairs moves. It can't stand {boss.fears}."), says('chess', 'You are standing on a black square. Please do not.')),
      on('read', 'chess', narrator('"WHITE TO MOVE. 1957."'), says('chess', 'We are THINKING.')),
      on('open', 'chess', says('chess', 'We opened thirty years ago. With the queen. It was a mistake.')),
      on('pull', 'chess', says('chess', 'Hands behind your back, please.')),
      ...['push', 'pickup', 'use'].map((verb) => on(verb, 'chess', says('chess', 'It is NOT your turn.'))),
      ...['turnon', 'turnoff'].map((verb) => on(verb, 'chess', ego("There's a clock on it. It only has one side."))),
    ],
  },
];
