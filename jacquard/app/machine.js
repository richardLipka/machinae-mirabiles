// The clock of the loom: one pick is six phases (weave.js PHASES). Pure functions over a plain state object,
//   { deck, card, phase, u, side, woven, ended }
// so that the mechanism can be tested without a page. `era` is an entry of data/eras.js, `tie` a harness tie.
import { PHASES, shed, straightTie, pointTie } from "./weave.js";

export const HOOKS = 8;
/** The two harness ties offered: Barlow's repeated tie (8 hooks × 4) and his point harness (p. 164). */
export const TIES = { straight: straightTie(HOOKS, 4), point: pointTie(HOOKS, 2) };

/** The hooks a card lifts: its holes on Vaucanson and Jacquard, its solid places on Bouchon and Falcon. */
export const liftOf = (card, era) => (era.holeLifts ? card.slice() : card.map(b => 1 - b));

export const newState = deck => ({ deck, card: 0, phase: 0, u: 0, side: 0, woven: [], ended: false });

/**
 * Where the moving parts are in the current phase at progress u ∈ [0, 1]:
 *   face  how far the medium is pressed into the needles (0 … 12)
 *   g     the griffe's lift (0 … −G; drawn downwards for Bouchon's and Falcon's comb)
 *   open  whether the selected ends are up
 *   rot   the prism's or cylinder's turn in degrees
 */
export function kinematics(s, G = 58) {
  const ph = PHASES[s.phase], u = s.u;
  const face = ph === "press" ? 12 * u : ph === "lift" ? 12 : ph === "pick" ? 12 * (1 - u) : 0;
  const g = ph === "lift" ? -G * u : ph === "pick" ? -G : ph === "lower" ? -G * (1 - u) : 0;
  return { ph, u, face, g, card: s.deck[s.card], open: ["lift", "pick", "lower", "beat"].includes(ph), rot: ph === "turn" ? 90 * u : 0 };
}

/**
 * Finish the current phase. The beat-up adds the row to the cloth, the pick sends the shuttle across, and the
 * turn brings the next card — or, on a finite medium (Bouchon's band), stops at its end. Returns the phase
 * that was finished.
 */
export function advance(s, era, tie) {
  const ph = PHASES[s.phase];
  if (s.ended) return null;
  if (ph === "beat") s.woven.push({ bits: shed(liftOf(s.deck[s.card], era), tie), card: s.card });
  if (ph === "pick") s.side ^= 1;
  if (ph === "turn") {
    if (s.card + 1 >= s.deck.length && !era.endless) { s.ended = true; s.u = 1; return ph; }
    s.card = (s.card + 1) % s.deck.length;
  }
  s.phase = (s.phase + 1) % PHASES.length;
  s.u = 0;
  return ph;
}

/** One whole pick, from the current phase to the next "press". */
export function pick(s, era, tie) {
  if (s.ended) return;
  do advance(s, era, tie); while (s.phase !== 0 && !s.ended);
  s.u = 0;
}

/**
 * The lower catch: turn the prism back one card and take out the last pick, as the weaver does to find a lost
 * pick (ICS 1909, pp. 16–19). The cloth loses its last row only if it was woven from the card now restored.
 */
export function back(s) {
  s.ended = false;
  s.card = (s.card - 1 + s.deck.length) % s.deck.length;
  s.phase = 0; s.u = 0;
  if (s.woven.length && s.woven[s.woven.length - 1].card === s.card) { s.woven.pop(); s.side ^= 1; }
}

/** Restart from the first card, keeping the cloth (rewinding Bouchon's band). */
export function rewind(s) { s.ended = false; s.card = 0; s.phase = 0; s.u = 0; }
