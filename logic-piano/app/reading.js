// Reading the face automatically: what the operator of the machine did by eye (§§42, 52). Which columns
// show letters, what every visible column shares, which simple conclusions hold on the face and from which
// premises they follow; and the premises in modern notation beside Jevons's own.

import { COMBINATIONS, TERMS } from "./logic.js";

export const LETTERS = TERMS.flatMap(T => [T, T.toLowerCase()]); // A a B b C c D d
export const neg = l => (l === l.toUpperCase() ? l.toLowerCase() : l.toUpperCase());
const has = (combo, l) => combo.bits[TERMS.indexOf(l.toUpperCase())] === (l === l.toUpperCase());

// ---------------------------------------------------------------- modern notation
// A premise as played is one-way: subject ⊆ predicate (§§39–41). Sides are arrays of conjunctions, each an
// array of letters (["A", "b"] = Ab). In modern notation: (A ∧ ¬B) → …, ·|· = ∨.
export const litM = l => (l === l.toUpperCase() ? l : `¬${l.toUpperCase()}`);
export const conjM = c => c.map(litM).join(" ∧ ");
export const sideM = side => {
  const cs = side.filter(c => c.length);
  if (!cs.length) return "…";
  return cs.length === 1 ? conjM(cs[0]) : cs.map(c => (c.length > 1 ? `(${conjM(c)})` : conjM(c))).join(" ∨ ");
};
// Alternatives with their shared letters taken out in front: (D ∧ B) ∨ (D ∧ C) → D ∧ (B ∨ C).
// Returns { common: [letters], alts: [[letters]] } with alts empty when nothing is left to choose.
export function factor(conjs) {
  const common = conjs.length > 1 ? conjs[0].filter(l => conjs.every(c => c.includes(l))) : [...(conjs[0] ?? [])];
  const alts = conjs.length > 1 ? conjs.map(c => c.filter(l => !common.includes(l))) : [];
  return alts.some(a => !a.length) ? { common, alts: [] } : { common, alts };
}
export const factorM = conjs => {
  const { common, alts } = factor(conjs);
  const tail = alts.length ? sideM(alts) : "";
  if (!common.length) return tail;
  return tail ? `${conjM(common)} ∧ (${tail})` : conjM(common);
};
const wrapM = side => (side.filter(c => c.length).length > 1 ? `(${sideM(side)})` : sideM(side));
export const notM = side => {
  const cs = side.filter(c => c.length);
  return cs.length === 1 && cs[0].length === 1 ? litM(neg(cs[0][0])) : `¬(${sideM(cs)})`;
};

// What the predicate still says once the subject conjunction S is known: letters of S drop out, an
// alternative that contradicts S falls away, a longer alternative containing a shorter one is absorbed.
// null = says nothing (an alternative is wholly in S); [] = S is impossible.
function predFor(S, pred) {
  const out = [];
  for (const c of pred) {
    if (c.some(l => S.includes(neg(l)))) continue;
    const r = [...new Set(c.filter(l => !S.includes(l)))];
    if (!r.length) return null;
    out.push(r);
  }
  return out.filter((c, i) => !out.some((d, j) => j !== i && d.every(l => c.includes(l)) && (d.length < c.length || j < i)));
}

// { raw: the premise as played, simple: an equivalent shorter form or null when there is none }
export function modern(subj, pred) {
  const S = subj.filter(c => c.length), P = pred.filter(c => c.length);
  const raw = `${wrapM(S)} → ${sideM(P)}`;
  if (!S.length || !P.length) return { raw, simple: null };
  const groups = new Map();
  for (const s of S) {
    const p = predFor(s, P);
    if (p === null) continue;
    const key = p.map(c => c.join("")).sort().join("|");
    if (!groups.has(key)) groups.set(key, { subj: [], p });
    groups.get(key).subj.push(s);
  }
  const parts = [...groups.values()].map(g => (g.p.length ? `${wrapM(g.subj)} → ${sideM(g.p)}` : notM(g.subj)));
  const simple = !parts.length ? "⊤" : parts.length === 1 ? parts[0] : parts.map(p => `(${p})`).join(" ∧ ");
  return { raw, simple: simple === raw ? null : simple };
}

// ---------------------------------------------------------------- what the face shows
// pos: rod positions 1–4; buffer: the premise or query being played ({subj, pred, copula} or null).
// mode "open": a premise is half played (rods stand in 3 or the copula is down) — nothing to read yet;
// "query": subject keys alone are down, so the face shows the description of that term (§42);
// "face": the face at rest, every combination the premises allow.
export function readFace(pos, buffer) {
  const subj = buffer ? buffer.subj.filter(c => c.length) : [];
  if (buffer && (buffer.copula || buffer.pred.some(c => c.length) || pos.includes(3) || subj.length > 1))
    return { mode: "open" };
  const idx = p => pos.map((q, i) => (q === p ? i : -1)).filter(i => i >= 0);
  const visible = idx(1);
  const rows = TERMS.map((T, k) => {
    if (!visible.length) return null;
    const v = COMBINATIONS[visible[0]].bits[k];
    return visible.every(i => COMBINATIONS[i].bits[k] === v) ? (v ? T : T.toLowerCase()) : null;
  });
  return { mode: subj.length ? "query" : "face", query: subj[0] ?? null, visible, hidden: idx(2), struck: idx(4), rows };
}

// ---------------------------------------------------------------- conclusions
// state: 16 booleans, true = the combination is still on the face.
// A term is free when the premises say nothing of it: flipping it in any combination on the face gives a
// combination that is also on the face (D in the syllogism).
export const freeTerm = (state, k) => COMBINATIONS.every((c, i) => !state[i] || state[i ^ (1 << (3 - k))]);

// The letters worth reading off (§42): something under the letter is struck out and its term is not free.
// rows = the combinations left under the letter; [] = the letter has vanished (contradiction).
export function readings(state) {
  return LETTERS.map(l => {
    const under = COMBINATIONS.filter(c => has(c, l));
    const left = under.filter(c => state[c.index]);
    if (freeTerm(state, TERMS.indexOf(l.toUpperCase())) || left.length === under.length) return null;
    return { letter: l, rows: left.map(c => c.index) };
  }).filter(Boolean);
}

// What a term says beyond itself, for modern notation and words: the alternatives of its description with
// the letter itself taken out. [] = the term cannot exist; null = nothing beyond the letter itself.
export const consequent = (term, description) => predFor([...term], description);

// Does a face give the same reading of the letter as `state`? (for finding the premises it rests on)
export const sameUnder = (state, l) => s => COMBINATIONS.every((c, i) => !has(c, l) || s[i] === state[i]);

// The smallest set of premises from which a conclusion already follows. states: for every premise, the
// face it leaves on its own; ok(state) tests the conclusion. Returns premise indices or null.
export function support(states, ok) {
  const n = states.length;
  if (!n || n > 12) return null;
  const masks = Array.from({ length: (1 << n) - 1 }, (_, m) => m + 1)
    .sort((a, b) => bits(a) - bits(b) || a - b);
  for (const m of masks) {
    const s = COMBINATIONS.map((_, i) => states.every((st, j) => !(m >> j & 1) || st[i]));
    if (ok(s)) return states.map((_, j) => j).filter(j => m >> j & 1);
  }
  return null;
}
const bits = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
