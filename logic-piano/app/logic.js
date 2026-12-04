// Jevons's logic of the machine: the "logical alphabet" of four terms and the method of indirect inference.
// A combination is one row of the alphabet, e.g. ABcd = A and B and not-C and not-D. A premise is an
// equation between two terms; every combination that agrees with one side and not with the other is
// struck out. What remains describes every term (Jevons, Pure Logic 1864; Phil. Trans. 1870).

export const TERMS = ["A", "B", "C", "D"];

// Jevons's order of the alphabet: A varies slowest, upper case (positive) before lower case (negative).
// ABCD, ABCd, ABcD, ABcd, AbCD, … abcd.
export const COMBINATIONS = Array.from({ length: 16 }, (_, i) => {
  const bits = TERMS.map((_, k) => ((i >> (3 - k)) & 1) === 0);
  return { index: i, bits, label: bits.map((b, k) => (b ? TERMS[k] : TERMS[k].toLowerCase())).join("") };
});

// A literal is {k, pos}: term index and polarity. A conjunction (Jevons: a "term", e.g. AbC) is an
// array of literals; a side of an equation is an array of conjunctions joined by ·|· ("or").
export function literal(ch) {
  const k = TERMS.indexOf(ch.toUpperCase());
  if (k < 0) throw new Error(`unknown term "${ch}"`);
  return { k, pos: ch === ch.toUpperCase() };
}

export function parseConjunction(s) {
  const t = s.replace(/\s+/g, "");
  if (!t) throw new Error("empty term");
  const lits = [...t].map(literal);
  return lits;
}

// "A = AB", "A = AB ·|· AC", "AB = ABC", "b = b c". "·|·", "|", "+" and "∨" all mean "or".
// "A is B" (also "je", "→") is the one-way reading of the 1870 paper: every A is B, nothing said of B.
export function parseProposition(s) {
  const oneWay = /\s(is|je)\s|→/i.test(s);
  const parts = s.split(oneWay ? /\s(?:is|je)\s|→/i : /=/);
  if (parts.length !== 2) throw new Error(`a proposition needs one copula ("=" or "is"): ${s}`);
  const side = p => p.split(/·\|·|\||\+|∨/).map(parseConjunction);
  return { lhs: side(parts[0]), rhs: side(parts[1]), oneWay, text: s.trim() };
}

const conjHolds = (combo, conj) => conj.every(({ k, pos }) => combo.bits[k] === pos);
export const sideHolds = (combo, side) => side.some(c => conjHolds(combo, c));

// A combination is contradicted by an equation when it agrees with one side and not the other; by a
// one-way premise when it agrees with the subject and not the predicate.
export const contradicts = (combo, prop) => prop.oneWay
  ? sideHolds(combo, prop.lhs) && !sideHolds(combo, prop.rhs)
  : sideHolds(combo, prop.lhs) !== sideHolds(combo, prop.rhs);

export const fullState = () => COMBINATIONS.map(() => true);

// Apply a premise to the state (array of 16 booleans: true = combination still on the face).
// Returns the new state and the indices struck out by this premise.
export function apply(state, prop) {
  const removed = [];
  const next = state.map((on, i) => {
    if (on && contradicts(COMBINATIONS[i], prop)) { removed.push(i); return false; }
    return on;
  });
  return { state: next, removed };
}

export function applyAll(props, state = fullState()) {
  for (const p of props) state = apply(state, typeof p === "string" ? parseProposition(p) : p).state;
  return state;
}

export const formatConj = conj => conj.map(({ k, pos }) => (pos ? TERMS[k] : TERMS[k].toLowerCase())).join("");
export const formatSide = side => side.map(formatConj).join(" ·|· ");
export const formatProp = p => `${formatSide(p.lhs)} ${p.oneWay ? "is" : "="} ${formatSide(p.rhs)}`;

// Jevons's own check of consistency: every term and its contrary must still appear somewhere
// ("law of duality"). Returns the letters (A, a, B, …) that have vanished from the face.
export function vanished(state) {
  const out = [];
  TERMS.forEach((T, k) => {
    for (const pos of [true, false]) {
      if (!COMBINATIONS.some((c, i) => state[i] && c.bits[k] === pos)) out.push(pos ? T : T.toLowerCase());
    }
  });
  return out;
}

// Reading off the description of a term, as the user of the machine does: take the combinations left
// under the term and write them out joined by ·|·. The simplified form factors out what they share.
export function describe(state, term) {
  const conj = typeof term === "string" ? parseConjunction(term) : term;
  const rows = COMBINATIONS.filter((c, i) => state[i] && conjHolds(c, conj));
  const full = rows.map(c => c.label);
  if (!rows.length) return { term: formatConj(conj), rows: [], full: "", simple: "", empty: true };
  // letters common to every remaining row
  const common = TERMS.map((T, k) => {
    const v = rows[0].bits[k];
    return rows.every(r => r.bits[k] === v) ? { k, pos: v } : null;
  }).filter(Boolean);
  // the other letters: try to read the rows as "common · (rest of each row)" with the rest minimised
  const free = TERMS.map((_, k) => k).filter(k => !common.some(c => c.k === k));
  const rest = minimise(rows.map(r => free.map(k => r.bits[k])), free);
  // each alternative written in the order of the alphabet, as Jevons writes terms (AbC, not CAb)
  const ordered = r => formatConj([...common, ...r].sort((x, y) => x.k - y.k));
  const simple = rest.map(ordered).join(" ·|· ");
  return { term: formatConj(conj), rows: rows.map(r => r.index), full: full.join(" ·|· "), simple, empty: false };
}

// Small Quine–McCluskey over the free letters: returns a list of conjunctions (arrays of literals)
// covering exactly the given rows. Enough for four terms.
function minimise(rows, free) {
  const n = free.length;
  if (n === 0) return [[]];
  const size = 1 << n;
  const key = bits => bits.reduce((a, b, i) => a | ((b ? 0 : 1) << (n - 1 - i)), 0);
  const on = new Set(rows.map(key));
  if (on.size === size) return [[]];
  // implicants as [value, mask] where mask bits are "don't care"
  let level = [...on].map(v => [v, 0]);
  const primes = [];
  while (level.length) {
    const used = new Set(), next = new Map();
    for (let i = 0; i < level.length; i++) for (let j = i + 1; j < level.length; j++) {
      const [v1, m1] = level[i], [v2, m2] = level[j];
      if (m1 !== m2) continue;
      const d = v1 ^ v2;
      if (d && (d & (d - 1)) === 0) {
        used.add(i); used.add(j);
        const v = v1 & ~d, m = m1 | d;
        next.set(`${v}/${m}`, [v, m]);
      }
    }
    level.forEach((imp, i) => { if (!used.has(i)) primes.push(imp); });
    level = [...next.values()];
  }
  const uniq = [...new Map(primes.map(p => [`${p[0]}/${p[1]}`, p])).values()];
  const covers = ([v, m], x) => (x & ~m) === (v & ~m);
  // greedy cover, essential primes first
  const left = new Set(on), chosen = [];
  for (const x of on) {
    const c = uniq.filter(p => covers(p, x));
    if (c.length === 1 && !chosen.includes(c[0])) chosen.push(c[0]);
  }
  for (const p of chosen) for (const x of [...left]) if (covers(p, x)) left.delete(x);
  while (left.size) {
    let best = null, bestN = -1;
    for (const p of uniq) {
      const n2 = [...left].filter(x => covers(p, x)).length;
      if (n2 > bestN || (n2 === bestN && bitCount(p[1]) > bitCount(best[1]))) { best = p; bestN = n2; }
    }
    chosen.push(best);
    for (const x of [...left]) if (covers(best, x)) left.delete(x);
  }
  return chosen
    .map(([v, m]) => free.flatMap((k, i) => {
      const bit = 1 << (n - 1 - i);
      return m & bit ? [] : [{ k, pos: (v & bit) === 0 }];
    }))
    .sort((a, b) => a.length - b.length || formatConj(a).localeCompare(formatConj(b)));
}
const bitCount = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
