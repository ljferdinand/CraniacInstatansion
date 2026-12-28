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
  // The trailer, played backward.
  ylno: 'IH0 L N OW1', hserf: 'HH S ER1 F', gnipparw: 'N IH1 P AH0 R AW2', nac: 'N AE1 K', dnes: 'D N EH1 Z', mih: 'M IH1', kcab: 'K AE1 B',
  // Spelled one way and said two. This is the one we use more.
  read: 'R IY1 D', live: 'L IH1 V', use: 'Y UW1 Z', wind: 'W IH1 N D', record: 'R EH1 K ER0 D', lead: 'L IY1 D',
};

export const lexicon: Lexicon = { ...words, ...spelled };
