/*!
words.json is taken from the CMU Pronouncing Dictionary, whose license follows.

Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions
are met:

1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.
   The contents of this file are deemed to be source code.

2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in
   the documentation and/or other materials provided with the
   distribution.

This work was supported in part by funding from the Defense Advanced
Research Projects Agency, the Office of Naval Research and the National
Science Foundation of the United States of America, and by member
companies of the Carnegie Mellon Sphinx Speech Consortium. We acknowledge
the contributions of many volunteers to the expansion and improvement of
this dictionary.

THIS SOFTWARE IS PROVIDED BY CARNEGIE MELLON UNIVERSITY ``AS IS'' AND
ANY EXPRESSED OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO,
THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE ARE DISCLAIMED.  IN NO EVENT SHALL CARNEGIE MELLON UNIVERSITY
NOR ITS EMPLOYEES BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/
/**
 * How to say every word in the game. `words.json` comes from the CMU Pronouncing Dictionary, by way of `npm run build:words`. What it doesn't have, or gets
 * wrong for us, is spelled out here in the same letters. A 1 marks the part of a word to lean on.
 */
import type { Lexicon } from '../core/phonetics.ts';
import words from './words.json' with { type: 'json' };

export const spelled: Lexicon = {
  a: 'AH0', and: 'AH0 N D', i: 'AY1', reel: 'R IY1 L', "there's": 'DH EH1 R Z', mummy: 'M AH1 M IY0', roxy: 'R AA1 K S IY0',
  aah: 'AA1', amps: 'AE1 M P S', boooooks: 'B UH1 UH1 K S', bzzzzzt: 'B Z Z Z T', confiscates: 'K AA1 N F AH0 S K EY2 T S', creaks: 'K R IY1 K S',
  curtsied: 'K ER1 T S IY0 D', dears: 'D IH1 R Z', dojo: 'D OW1 JH OW0', doorbells: 'D AO1 R B EH2 L Z', dumbwaiter: 'D AH1 M W EY2 T ER0',
  dunnn: 'D AH1 N N N', epaulets: 'EH2 P AH0 L EH1 T S', eyeholes: 'AY1 HH OW2 L Z', fizzes: 'F IH1 Z IH0 Z', gavels: 'G AE1 V AH0 L Z',
  hatpin: 'HH AE1 T P IH2 N', hnnnnngh: 'HH AH1 N N N NG', honked: 'HH AO1 NG K T', hummed: 'HH AH1 M D', knockers: 'N AA1 K ER0 Z',
  lodger: 'L AA1 JH ER0', loosey: 'L UW1 S IY0', metronome: 'M EH1 T R AH0 N OW2 M', mmf: 'M M F', mmmmmmf: 'M M M M F',
  pillowcase: 'P IH1 L OW0 K EY2 S', pillowcases: 'P IH1 L OW0 K EY2 S IH0 Z', pinches: 'P IH1 N CH IH0 Z',
  projectionist: 'P R AH0 JH EH1 K SH AH0 N IH0 S T', psst: 'P S S T', rustles: 'R AH1 S AH0 L Z', sandworm: 'S AE1 N D W ER2 M', shhh: 'SH SH SH',
  shushed: 'SH AH1 SH T', slipperiest: 'S L IH1 P ER0 IY0 IH0 S T', sloshes: 'S L AA1 SH IH0 Z', sprockets: 'S P R AA1 K IH0 T S',
  timberrrrr: 'T IH1 M B ER1 ER1 ER0', tracksuit: 'T R AE1 K S UW2 T', understudies: 'AH1 N D ER0 S T AH2 D IY0 Z', unhand: 'AH0 N HH AE1 N D',
  viewings: 'V Y UW1 IH0 NG Z', whee: 'W IY1', wheeeee: 'W IY1 IY1 IY1', wriggled: 'R IH1 G AH0 L D', wriggling: 'R IH1 G AH0 L IH0 NG',
  yuki: 'Y UW1 K IY0', zzz: 'Z Z Z', lupe: 'L UW1 P EY0', dr: 'D AA1 K T ER0',
  // Slack Harbor.
  fogged: 'F AO1 G D', glorp: 'G L AO1 R P', glowworm: 'G L OW1 W ER2 M', glowworms: 'G L OW1 W ER2 M Z', gumball: 'G AH1 M B AO2 L', "here'll": 'HH IH1 R AH0 L',
  hnngh: 'HH AH1 N NG', inkwell: 'IH1 NG K W EH2 L', limpet: 'L IH1 M P IH0 T', minty: 'M IH1 N T IY0', mislay: 'M IH0 S L EY1', "nobody'll": 'N OW1 B AA2 D IY0 L',
  ohhh: 'OW1 OW1', "one'll": 'W AH1 N AH0 L', oooo: 'UW1 UW1', periwinkle: 'P EH1 R IY0 W IH2 NG K AH0 L', porthole: 'P AO1 R T HH OW2 L', purl: 'P ER1 L', pym: 'P IH1 M', "pym's": 'P IH1 M Z',
  candlekeeper: 'K AE1 N D AH0 L K IY2 P ER0', "candlekeeper's": 'K AE1 N D AH0 L K IY2 P ER0 Z',
  "shan't": 'SH AE1 N T', shhhh: 'SH SH SH SH', shhhhhh: 'SH SH SH SH SH', skraw: 'S K R AO1', slops: 'S L AA1 P S', snorkels: 'S N AO1 R K AH0 L Z', somebodies: 'S AH1 M B AA2 D IY0 Z',
  speckles: 'S P EH1 K AH0 L Z', swishy: 'S W IH1 SH IY0', "thing'll": 'TH IH1 NG AH0 L', tidewell: 'T AY1 D W EH2 L', tidying: 'T AY1 D IY0 IH0 NG', tighty: 'T AY1 T IY0',
  tobogganing: 'T AH0 B AA1 G AH0 N IH0 NG', unposted: 'AH0 N P OW1 S T IH0 D', wheee: 'W IY1 IY1', woah: 'W OW1', wobbles: 'W AA1 B AH0 L Z',
  // The Abbey of Seven Panes.
  beeswax: 'B IY1 Z W AE2 K S', beveled: 'B EH1 V AH0 L D', camphor: 'K AE1 M F ER0', eyespots: 'AY1 S P AA2 T S', fa: 'F AA1', flinches: 'F L IH1 N CH IH0 Z', inked: 'IH1 NG K T',
  mends: 'M EH1 N D Z', milepost: 'M AY1 L P OW2 S T', quenched: 'K W EH1 N CH T', reliquary: 'R EH1 L AH0 K W EH2 R IY0', scriptorium: 'S K R IH0 P T AO1 R IY0 AH0 M', spooled: 'S P UW1 L D',
  teardrop: 'T IH1 R D R AA2 P', trembles: 'T R EH1 M B AH0 L Z', unclouded: 'AH0 N K L AW1 D IH0 D', unpick: 'AH0 N P IH1 K', unstrung: 'AH0 N S T R AH1 NG', vellum: 'V EH1 L AH0 M',
  weft: 'W EH1 F T', whorled: 'W ER1 L D',
  // Station Zero.
  aaaaaaaaaa: 'AA1 AA0', boooo: 'B UW1 UW0', drat: 'D R AE1 T', elev: 'IH0 L EH1 V', hairpin: 'HH EH1 R P IH2 N', hairpins: 'HH EH1 R P IH2 N Z', handwritings: 'HH AE1 N D R AY2 T IH0 NG Z',
  hankie: 'HH AE1 NG K IY0', kink: 'K IH1 NG K', kssht: 'K S SH T', merriment: 'M EH1 R IH0 M AH0 N T', mmm: 'M M M', "nana'd": 'N AE1 N AH0 D', plonk: 'P L AA1 NG K', scuse: 'S K Y UW1 Z',
  slippy: 'S L IH1 P IY0', snowsuit: 'S N OW1 S UW2 T', "somebody'll": 'S AH1 M B AA2 D IY0 AH0 L', southest: 'S AW1 TH AH0 S T', stretchy: 'S T R EH1 CH IY0', sulky: 'S AH1 L K IY0',
  summery: 'S AH1 M ER0 IY0', tink: 'T IH1 NG K', tinks: 'T IH1 NG K S', toasty: 'T OW1 S T IY0', tocka: 'T AA1 K AH0', whisking: 'W IH1 S K IH0 NG', zingiest: 'Z IH1 NG IY0 AH0 S T', zwip: 'Z W IH1 P',
  // Tender Machines.
  beanbags: 'B IY1 N B AE2 G Z', blinker: 'B L IH1 NG K ER0', booped: 'B UW1 P T', chalky: 'CH AO1 K IY0', crouches: 'K R AW1 CH IH0 Z', deviled: 'D EH1 V AH0 L D', dongle: 'D AO1 NG G AH0 L', dongles: 'D AO1 NG G AH0 L Z',
  doomy: 'D UW1 M IY0', fwip: 'F W IH1 P', geust: 'JH UW1 S T', hnnngh: 'HH AH1 N N NG', hoodie: 'HH UH1 D IY0', hoodies: 'HH UH1 D IY0 Z', hotdesk: 'HH AA1 T D EH2 S K', kickstand: 'K IH1 K S T AE2 N D',
  middles: 'M IH1 D AH0 L Z', mixtape: 'M IH1 K S T EY2 P', sliders: 'S L AY1 D ER0 Z', smoothie: 'S M UW1 DH IY0', spottable: 'S P AA1 T AH0 B AH0 L', tbd: 'T IY1 B IY1 D IY1',
  thumbprint: 'TH AH1 M P R IH2 N T', trapdoor: 'T R AE1 P D AO2 R', whiteboard: 'W AY1 T B AO2 R D',
  // The trailer, played backward.
  ylno: 'IH0 L N OW1', hserf: 'HH S ER1 F', gnipparw: 'N IH1 P AH0 R AW2', nac: 'N AE1 K', dnes: 'D N EH1 Z', mih: 'M IH1', kcab: 'K AE1 B',
  // From the script pass: how people really talk.
  "boatyard'd": 'B OW1 T Y AA2 R D AH0 D', bossing: 'B AO1 S IH0 NG', cheapskates: 'CH IY1 P S K EY2 T S', clonk: 'K L AA1 NG K', crackly: 'K R AE1 K L IY0', daybook: 'D EY1 B UH2 K',
  "else'll": 'EH1 L S AH0 L', ew: 'IY1 UW0', eww: 'IY1 UW0 UW0', fibbing: 'F IH1 B IH0 NG', filmstrip: 'F IH1 L M S T R IH2 P', fizzing: 'F IH1 Z IH0 NG', fizzy: 'F IH1 Z IY0', funnies: 'F AH1 N IY0 Z',
  goosebumps: 'G UW1 S B AH2 M P S', hellooo: 'HH AH0 L OW1 OW1', hmmmm: 'HH M M M M', hmph: 'HH M F', "hot'd": 'HH AA1 T AH0 D', "how've": 'HH AW1 AH0 V', knocker: 'N AA1 K ER0',
  "nothing'll": 'N AH1 TH IH0 NG AH0 L', shush: 'SH AH1 SH', "somebody'd": 'S AH1 M B AA2 D IY0 D', sorries: 'S AA1 R IY0 Z', squashes: 'S K W AA1 SH IH0 Z', squish: 'S K W IH1 SH', "this'd": 'DH IH1 S AH0 D',
  tingles: 'T IH1 NG G AH0 L Z', twanging: 'T W AE1 NG IH0 NG', untwist: 'AH0 N T W IH1 S T', "water'd": 'W AO1 T ER0 D', wedging: 'W EH1 JH IH0 NG', "wren'd": 'R EH1 N D', zingy: 'Z IH1 NG IY0', clipboards: 'K L IH1 P B AO2 R D Z', "diver'll": 'D AY1 V ER0 AH0 L', "dot'll": 'D AA1 T AH0 L',
  zs: 'Z IY1 Z', zzzz: 'Z Z Z Z',
  // Spelled one way and said two. This is the one we use more.
  read: 'R IY1 D', live: 'L IH1 V', use: 'Y UW1 Z', wind: 'W IH1 N D', record: 'R EH1 K ER0 D', lead: 'L IY1 D',
};

export const lexicon: Lexicon = { ...words, ...spelled };
