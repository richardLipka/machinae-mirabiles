// The logic of the Eureka: six drums, one word each, set into a fixed hexameter, and spelled out letter by
// letter on wooden staves. Everything here is pure (no DOM), so the tests can check it.

import { SLOTS, FEET } from "./data/lexicon.js";

// The staves carry the alphabet as printed by Sharples (2023, §4) from the surviving machine: Æ follows A,
// Œ follows O, and there is no W. 27 letters, under a blank head.
export const ALPHABET = ["A", "Æ", ..."BCDEFGHIJKLMNO", "Œ", ..."PQRSTUVXYZ"];
export const BLANK = "";

// A word as the staves show it: capitals, æ and œ as one letter each.
export const letters = word => [...word.toUpperCase()];

// How many staves each place needs: as many as its longest word. Shorter words leave the rest blank.
export const STAVES = SLOTS.map(s => Math.max(...s.words.map(x => letters(x.w).length)));
export const STAVE_COUNT = STAVES.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- drums and verse numbers
export const SIZES = SLOTS.map(s => s.words.length);
export const TOTAL = SIZES.reduce((a, b) => a * b, 1);

export const wordAt = (slot, pos) => SLOTS[slot].words[pos];
export const verseWords = positions => positions.map((p, s) => wordAt(s, p).w);
export const verseText = positions => {
  const t = verseWords(positions).join(" ");
  return `${t[0].toUpperCase()}${t.slice(1)}.`;
};

// The drums read as a number in mixed radix (drum 1 the most significant): 1 … TOTAL. Clark held that every
// verse has its own figure in the kaleidoscope and every figure its verse; this number is that bond.
export function numberOf(positions) {
  return positions.reduce((n, p, s) => n * SIZES[s] + p, 0) + 1;
}
export function positionsOf(number) {
  let n = number - 1;
  const out = [];
  for (let s = SIZES.length - 1; s >= 0; s--) { out[s] = n % SIZES[s]; n = Math.floor(n / SIZES[s]); }
  return out;
}

// The drums of a verse given as words (e.g. one printed in 1845), accepting the printed variants of a drum
// word (`alt`); null if a word is not on its drum.
export function positionsFor(words) {
  const p = words.map((w, s) => findWord(s, w));
  return p.some(i => i < 0) ? null : p;
}
export function findWord(slot, w) {
  const v = w.toLowerCase();
  return SLOTS[slot].words.findIndex(x => x.w === v || x.alt?.includes(v));
}

// ---------------------------------------------------------------- staves
// For every stave, left to right: the letter it must show (or blank) and how far it drops to show it.
// At rest the stave is up and the window shows its blank head; it falls onto the wire of the word, one
// letter-space per letter of the alphabet (A = 1, Æ = 2, B = 3 … Z = 27). Sharples (2023): "The longer the
// wire, the shorter distance a stave has to fall, so the earlier the letter in the alphabet." The equal steps
// are our reconstruction.
export function staveTargets(positions) {
  const out = [];
  positions.forEach((p, s) => {
    const ls = letters(wordAt(s, p).w);
    for (let k = 0; k < STAVES[s]; k++) {
      const ch = ls[k] ?? BLANK;
      out.push({ slot: s, k, letter: ch, drop: ch ? ALPHABET.indexOf(ch) + 1 : 0 });
    }
  });
  return out;
}

// ---------------------------------------------------------------- scansion
// The syllables of the verse with their quantity (1 long, 0 short) as the places require, the feet they
// fall into and the caesura. Returns { syllables: [{text, long, word, foot}], feet: [...], caesura }.
export function scan(positions) {
  const syllables = [];
  positions.forEach((p, s) => {
    const w = wordAt(s, p);
    w.syl.forEach((t, i) => syllables.push({ text: t, long: SLOTS[s].foot[i] === 1, word: s }));
  });
  // fill the feet D D S S D S from the stream of quantities
  let i = 0;
  const feet = FEET.map((f, n) => {
    const len = f === "D" ? 3 : 2;
    const from = i;
    for (let j = 0; j < len; j++) syllables[i + j].foot = n;
    i += len;
    return { type: f, from, to: i };
  });
  // the main caesura: a word ends inside the third foot (after its first half, "penthemimeral")
  const third = feet[2];
  const caesura = syllables[third.from].word !== syllables[third.from + 1].word ? third.from + 1 : null;
  return { syllables, feet, caesura };
}

export const pattern = positions => scan(positions).syllables.map(x => (x.long ? "—" : "⏑")).join("");

// ---------------------------------------------------------------- repeats
// How soon does the machine repeat itself? Drawing uniformly from N verses, the expected number of draws
// until the first repeat is about √(πN/2) (the birthday problem); the chance of a repeat within k draws is
// 1 − ∏(1 − i/N).
export const expectedFirstRepeat = N => Math.sqrt(Math.PI * N / 2) + 2 / 3;
export function chanceOfRepeat(k, N) {
  let logNone = 0;
  for (let i = 1; i < k; i++) logNone += Math.log1p(-i / N);
  return 1 - Math.exp(logNone);
}
