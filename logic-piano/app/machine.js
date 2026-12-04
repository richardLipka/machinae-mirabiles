// The mechanism of Jevons's logical machine as he describes it (Phil. Trans. 160, 1870, §§32–51, plates
// XXXII–XXXIV). Each of the 16 combinations is a pair of rods slung over two bars; the pair stands in one
// of four positions (§39):
//   1  neutral: the letters show through the slits of the doors, the letter pins face the letter levers
//   2  thrown by a subject key: outside the sphere of the premise (Pure Logic: "excluded")
//   3  thrown the other way by a predicate key: in the subject but not (yet) in the predicate
//   4  half an inch beyond 3: contradicted for good, only Finis brings it back
// Only position 1 shows letters. Each key is a lever that catches pins on the rods; the pins are set so
// that a lever reaches only rods standing in certain positions. The table of key actions follows §§37–49.

import { COMBINATIONS, TERMS } from "./logic.js";

// The keyboard from left to right (Phil. Trans. plate XXXIII fig. 4; Principles of Science 1874 p. 125):
// the subject letters are mirrored, so that A of both sides stands next to the copula.
const LETTERS = TERMS.flatMap(T => [T, T.toLowerCase()]); // A a B b C c D d
export const KEYS = [
  { id: "finis", op: "finis" },
  { id: "s-or", op: "or", side: "S" },
  ...[...LETTERS].reverse().map(l => ({ id: `s-${l}`, letter: l, side: "S" })),
  { id: "copula", op: "copula" },
  ...LETTERS.map(l => ({ id: `p-${l}`, letter: l, side: "P" })),
  { id: "p-or", op: "or", side: "P" },
  { id: "stop", op: "stop" },
];
export const KEY = Object.fromEntries(KEYS.map(k => [k.id, k]));

const has = (combo, letter) => {
  const k = TERMS.indexOf(letter.toUpperCase());
  return combo.bits[k] === (letter === letter.toUpperCase());
};

// Pins (§35, plate XXXII fig. 1): letter pins are placed negatively — a rod carries a pin in the row of
// every letter its combination lacks, so the lever of key X catches exactly the rods without X.
export const pins = combo => LETTERS.filter(l => !has(combo, l));

export const neutral = () => COMBINATIONS.map(() => 1);

// What one key does to the positions. Returns the new positions and the list of moves [i, from, to].
export function press(pos, keyId) {
  const key = KEY[keyId];
  if (!key) throw new Error(`no key ${keyId}`);
  const rule = (p, i) => {
    const c = COMBINATIONS[i];
    if (key.letter) {
      // a letter lever reaches only rods in position 1 (their letter pins face it)
      if (p !== 1 || has(c, key.letter)) return p;
      return key.side === "S" ? 2 : 3;
    }
    switch (key.op) {
      case "copula": return p === 3 ? 1 : p;                                  // §40, fig. 9
      case "stop": return p === 2 ? 1 : p === 3 ? 4 : p;                       // §41, fig. 7 (pins α, β)
      case "or": return key.side === "P"
        ? (p === 3 ? 1 : p === 1 ? 2 : p)                                      // §48, fig. 10
        : (p === 2 ? 1 : p === 1 ? 3 : p);                                     // §49, fig. 12
      case "finis": return 1;                                                  // §45, figs. 8, 13
    }
    return p;
  };
  const moves = [];
  const next = pos.map((p, i) => {
    const q = rule(p, i);
    if (q !== p) moves.push([i, p, q]);
    return q;
  });
  return { pos: next, moves };
}

export const pressAll = (keys, pos = neutral()) => keys.reduce((p, k) => press(p, k).pos, pos);
export const visible = pos => pos.map(p => p === 1);

// --- from a proposition in Jevons's notation to the keys a user plays -----------------------------
// The machine reads a proposition one way: "subject is predicate" (S ⊆ P). An equation that does not
// already qualify its subject, such as A = B, has to be played twice, as it stands and converted
// (§50; Principles 1877 p. 111). For A = AB the converse B… is not needed: AB ⊆ A always holds.
const sideKeys = (side, s) => side.flatMap((conj, j) => [
  ...(j ? [`${s}-or`] : []),
  ...conj.map(({ k, pos }) => `${s}-${pos ? TERMS[k] : TERMS[k].toLowerCase()}`),
]);
export const keysFor = prop => [...sideKeys(prop.lhs, "s"), "copula", ...sideKeys(prop.rhs, "p"), "stop"];

const conjHolds = (combo, conj) => conj.every(({ k, pos }) => combo.bits[k] === pos);
const sideHolds = (combo, side) => side.some(c => conjHolds(combo, c));
// Does "rhs ⊆ lhs" hold for every combination, i.e. is the converse empty of content?
export const converseNeeded = prop =>
  COMBINATIONS.some(c => sideHolds(c, prop.rhs) && !sideHolds(c, prop.lhs));
export const converse = prop => ({ lhs: prop.rhs, rhs: prop.lhs, text: prop.text });

// The full sequence for an equation: as it stands, then converted when the converse says something.
// A one-way premise ("A is B") is played once.
export const keysForEquation = prop =>
  !prop.oneWay && converseNeeded(prop) ? [...keysFor(prop), ...keysFor(converse(prop))] : keysFor(prop);

// A query (§42): press the subject keys of a term; what is left in position 1 is the term's description.
// Full Stop afterwards brings the rods of position 2 back.
export const queryKeys = conj => conj.map(({ k, pos }) => `s-${pos ? TERMS[k] : TERMS[k].toLowerCase()}`);
