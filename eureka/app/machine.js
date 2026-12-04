// One working cycle of the Eureka, after the Illustrated London News, 19 July 1845, p. 37:
//   conception — the kaleidoscope forms its figure "at the precise time when the line of verse is conceived";
//   composition — "a cylinder in the interior of the machine performs the National Anthem" while the drums
//                 turn to their words and the staves drop, letter by letter;
//   pause      — "a short pause of silence"; the verse stays "a sufficient time for a copy of it to be taken";
//   decomposition — "an audible notice", then "Fly not yet" while "each Letter of the verse is then slowly and
//                 separately removed into its former alphabetical arrangement"; then the machine stops,
//                 unless the stop is withdrawn.
// "About one verse per minute": the durations below (in seconds of the machine) add up to sixty. How the minute
// is divided between the phases is our reconstruction.

import { SLOTS } from "./data/lexicon.js";
import { staveTargets } from "./verse.js";

export const PHASES = ["conception", "composition", "pause", "decomposition", "stop"];
export const DURATION = { conception: 3, composition: 30, pause: 12, decomposition: 15 };
export const CYCLE = DURATION.conception + DURATION.composition + DURATION.pause + DURATION.decomposition;

// The drums turn one after another at the start of the composition; then the staves fall left to right.
const DRUM_STEP = 0.6;

// Events of one cycle for the drum positions given: [{t, type, …}] sorted by time t (machine seconds).
// types: phase {phase}, drum {slot, pos}, drop {i, letter, drop}, verse, bell, lift {i}, end.
export function cycle(positions) {
  const ev = [];
  const T0 = DURATION.conception, T1 = T0 + DURATION.composition, T2 = T1 + DURATION.pause;
  ev.push({ t: 0, type: "phase", phase: "conception" });
  ev.push({ t: T0, type: "phase", phase: "composition" });
  positions.forEach((pos, slot) => ev.push({ t: T0 + slot * DRUM_STEP, type: "drum", slot, pos }));
  const staves = staveTargets(positions);
  const start = T0 + SLOTS.length * DRUM_STEP + 0.5, span = DURATION.composition - (start - T0) - 1;
  staves.forEach((s, i) => ev.push({ t: start + (i * span) / staves.length, type: "drop", i, letter: s.letter, drop: s.drop }));
  ev.push({ t: T1, type: "phase", phase: "pause" });
  ev.push({ t: T1, type: "verse" });
  ev.push({ t: T2, type: "bell" });
  ev.push({ t: T2, type: "phase", phase: "decomposition" });
  const lspan = DURATION.decomposition - 1.5;
  staves.forEach((s, i) => ev.push({ t: T2 + 1 + (i * lspan) / staves.length, type: "lift", i }));
  ev.push({ t: CYCLE, type: "phase", phase: "stop" });
  ev.push({ t: CYCLE, type: "end" });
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
