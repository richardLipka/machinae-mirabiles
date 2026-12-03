// Cylindrus phonotacticus — Kircher's pinned cylinder (Musurgia universalis II, lib. IX, pp. 312–316).
// Another period device, not part of the ark: it plays back any four-voice score by pins on a turning
// cylinder that strike the 36 keys of an organ abacus. Pure functions, no DOM.
import { PPQ } from "./core.js";

// The 36 keys of the abacus (AD on p. 315), from the lowest: three chromatic octaves F … e''.
// Kircher labels the B-flat key "♯b" (here Bb) and B-natural "♮" (here B).
export const LOW = 41, HIGH = 76; // F2 … E5 (MIDI)
const PC = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
/** Helmholtz name: F … B (great octave), c … b (small), c' … b', c'' … */
export function helmholtz(midi) {
  const o = Math.floor(midi / 12) - 1, n = PC[midi % 12];
  return o <= 2 ? n : n.toLowerCase() + "'".repeat(o - 3);
}
export const CYL_KEYS = Array.from({ length: HIGH - LOW + 1 }, (_, k) => ({ k, midi: LOW + k, label: helmholtz(LOW + k) }));

// One tactus = semibreve in C, three semibreves in ¢3, three minims in C3 (see MENSURAE in core.js).
export const TACTUS_TICKS = { duple: 2 * PPQ, tripleMajor: 6 * PPQ, tripleMinor: 3 * PPQ };
// Kircher (p. 313): each tactus is divided into four printed parts, each to be halved in the mind — eight in all;
// a triple tactus is divided by three, so we use twelve.
export const SUBDIV = { duple: 8, tripleMajor: 12, tripleMinor: 12 };
// "the pin ends a little before the next note begins" — the gap, as a fraction of one subdivision
export const PIN_GAP = 0.25;

const SHIFTS = [0, -12, 12, -5, 7, 5, -7, -2, 2, -3, 3, -4, 4, -1, 1, -6, 6, -8, 8, -9, 9, -10, 10, -11, 11];

/** Best transposition (semitones) to fit the 36 keys: fewest notes outside, then the simplest shift. */
export function bestShift(midis) {
  let best = { shift: 0, out: Infinity };
  for (const s of SHIFTS) {
    const out = midis.filter(m => m + s < LOW || m + s > HIGH).length;
    if (out < best.out) best = { shift: s, out };
    if (out === 0) break;
  }
  return best.shift;
}

/**
 * Pin a score onto the cylinder.
 * score: { mensura, voices: { V: { notes: [{ midi, start, ticks, rest }] } } } — the ark's output (compose) or
 * Kircher's exemplum (exemplumScore). opts.shift: semitones or "auto".
 * Notes still outside the keys after the shift are moved by octaves onto the abacus and flagged.
 * Returns { sub, tactus, length, shift, pins: [{ voice, key, midi, at, len, folded }], folded }.
 * at/len are in subdivisions of a tactus; length counts tactus rows (+1 for the return to the start).
 */
export function pinScore(score, opts = {}) {
  const mensura = score.mensura ?? "duple";
  const sub = SUBDIV[mensura], T = TACTUS_TICKS[mensura];
  const all = Object.values(score.voices).flatMap(v => v.notes.filter(n => !n.rest));
  const shift = opts.shift === undefined || opts.shift === "auto" ? bestShift(all.map(n => n.midi)) : opts.shift;
  const pins = [];
  let folded = 0, end = 0;
  for (const [voice, { notes }] of Object.entries(score.voices)) for (const n of notes) {
    end = Math.max(end, n.start + n.ticks);
    if (n.rest) continue;
    let m = n.midi + shift, f = false;
    while (m < LOW) { m += 12; f = true; }
    while (m > HIGH) { m -= 12; f = true; }
    if (f) folded++;
    const at = (n.start / T) * sub, len = (n.ticks / T) * sub;
    pins.push({ voice, key: m - LOW, midi: m, at, len, folded: f });
  }
  pins.sort((a, b) => a.at - b.at || a.key - b.key);
  const tactus = Math.ceil(end / T - 1e-9);
  return { mensura, sub, tactus, length: tactus + 1, shift, pins, folded };
}

/** Chords sounding at each subdivision: which keys a pin holds down there (for drawing and for tests). */
export function keysAt(cyl, pos) {
  return [...new Set(cyl.pins.filter(p => p.at <= pos && pos < p.at + p.len).map(p => p.key))].sort((a, b) => a - b);
}

/** Onsets per tactus row: [[ [key, atInRow, len], ... ], ...] — the format of the plate transcription. */
export function rows(cyl) {
  const out = Array.from({ length: cyl.tactus }, () => []);
  for (const p of cyl.pins) {
    const r = Math.floor(p.at / cyl.sub + 1e-9);
    out[r]?.push([p.key, +(p.at - r * cyl.sub).toFixed(3), +p.len.toFixed(3)]);
  }
  return out;
}

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const VAL = { Sf: PPQ / 8, Fs: PPQ / 4, Sm: PPQ / 2, Mn: PPQ, Sb: 2 * PPQ, Br: 4 * PPQ, L: 8 * PPQ };
/** "F#4" → MIDI (C4 = 60). */
export const midiOfName = s => {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
  if (!m) throw new Error(`bad pitch ${s}`);
  return 12 * (+m[3] + 1) + STEP[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
};
/** Note values as in the tables: Sb, Mn, …; a trailing D dots the value. */
export const ticksOfValue = v => {
  const dot = v.endsWith("D"), base = VAL[dot ? v.slice(0, -1) : v];
  if (!base) throw new Error(`bad value ${v}`);
  return dot ? base * 1.5 : base;
};

/** Kircher's exemplum (data/cylinder.js) → a score in the shape compose() returns, so pinScore takes both. */
export function exemplumScore(ex) {
  const voices = {};
  for (const [V, list] of Object.entries(ex.voices)) {
    let t = 0;
    voices[V] = {
      notes: list.map(([p, v]) => {
        const ticks = ticksOfValue(v), n = p === "R" ? { rest: true, start: t, ticks } : { midi: midiOfName(p), name: p, start: t, ticks };
        t += ticks;
        return n;
      }),
    };
  }
  return { mensura: ex.mensura, voices };
}
