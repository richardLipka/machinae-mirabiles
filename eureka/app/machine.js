// One working cycle of the Eureka. The order of the mechanism follows the conservator's description of the
// surviving machine (P. Jealous 1970, summarised by Sharples 2023, §4); what is heard and seen follows the
// Illustrated London News, 19 July 1845, p. 37:
//   composition — the resetting board moves down and "the 47 staves independently move slowly down, under
//                 gravity", each until it rests on its wire, so the letters run through the windows in
//                 alphabetical order; meanwhile "a cylinder in the interior of the machine performs the
//                 National Anthem";
//   pause       — "a short pause of silence"; the verse stays "a sufficient time for a copy of it to be taken";
//   decomposition — "an audible notice", then "Fly not yet" while "each Letter of the verse is then slowly and
//                 separately removed into its former alphabetical arrangement": the board rises and picks up
//                 the staves that fell furthest first;
//   conception  — "when all the staves are reset and in line, a 'drum kick' occurs": every drum is spun by a
//                 weight-driven pawl and stopped by a star wheel, so the next verse is fixed; the kaleidoscope
//                 forms its figure "at the precise time when the line of verse is conceived";
//   stop        — the machine stops after each cycle unless the stop is withdrawn. The weight lasts five
//                 cycles; then the machine must be wound with the key.
// "About one verse per minute": the durations below (in seconds of the machine) add up to sixty. How the
// minute is divided between the phases is our reconstruction.

import { SLOTS } from "./data/lexicon.js";
import { ALPHABET, staveTargets } from "./verse.js";

export const PHASES = ["composition", "pause", "decomposition", "conception", "stop"];
export const DURATION = { composition: 30, pause: 12, decomposition: 15, conception: 3 };
export const CYCLE = DURATION.composition + DURATION.pause + DURATION.decomposition + DURATION.conception;
export const CYCLES_PER_WINDING = 5;

const T1 = DURATION.composition, T2 = T1 + DURATION.pause, T3 = T2 + DURATION.decomposition;
const MAX = ALPHABET.length;                  // the furthest fall, in letter-spaces (Z)
const DOWN = [0.5, T1 - 1], UP = [T2 + 0.5, T3 - 0.5];
const KICK_STEP = 0.35;

// How far below its rest the resetting board is at time t (letter-spaces). Every stave hangs on the board
// until its wire stops it: its fall is min(board, drop).
export function boardAt(t) {
  const lin = (t0, t1) => Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  if (t <= T2) return MAX * lin(...DOWN);
  return MAX * (1 - lin(...UP));
}
export const fallAt = (t, drop) => Math.min(drop, boardAt(t));

// Events of one cycle that shows the verse `positions` and then kicks the drums to `next`:
// [{t, type, …}] sorted by machine time t.
// types: phase {phase}, land {i, letter, drop}, verse, bell, pick {i}, kick {slot, pos}, end.
export function cycle(positions, next) {
  const ev = [];
  const at = (t, type, x = {}) => ev.push({ t, type, ...x });
  const time = (d, [t0, t1], up) => t0 + (t1 - t0) * (up ? 1 - d / MAX : d / MAX);
  at(0, "phase", { phase: "composition" });
  staveTargets(positions).forEach((s, i) => {
    at(time(s.drop, DOWN, false), "land", { i, letter: s.letter, drop: s.drop });
    at(time(s.drop, UP, true), "pick", { i });
  });
  at(T1, "phase", { phase: "pause" });
  at(T1, "verse");
  at(T2, "bell");
  at(T2, "phase", { phase: "decomposition" });
  at(T3, "phase", { phase: "conception" });
  next.forEach((pos, slot) => at(T3 + 0.2 + slot * KICK_STEP, "kick", { slot, pos }));
  at(CYCLE, "phase", { phase: "stop" });
  at(CYCLE, "end");
  return ev.sort((a, b) => a.t - b.t);
}

// Chance (seeded) for the drums: the machine's own randomness was mechanical, a weight-driven pawl kicking each
// drum round to a stop (Sharples 2023); here a small PRNG stands in for it.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const randomPositions = (rand = Math.random) => SLOTS.map(s => Math.floor(rand() * s.words.length));
