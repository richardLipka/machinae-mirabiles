// The punched-card loom as a formal object. Pure functions, no DOM.
//
//   card   c ∈ Σ = {0,1}^n      one card = one pick; bit h = 1 ⇔ a hole at needle h ⇔ hook h is lifted
//   tie    τ : ends → hooks      the harness (comber board): warp end e hangs on hook τ(e)
//   shed   s = c ∘ τ ∈ {0,1}^W   warp end e is up at this pick ⇔ c[τ(e)] = 1
//   cloth  F[t][e] = c_t[τ(e)]  1 = the warp lies over the weft (warp colour shows), 0 = weft over warp
//
// The loom is a letter-to-letter transducer (a one-state Mealy machine): the shed of pick t depends on card t
// alone. Its own finite memory is only the phase of the mechanical cycle, the side the shuttle is on and the
// position of the chain. Whether a chain makes cloth is a separate question, answered by `validate`.

/** The phases of one pick (one turn of the treadle), in the order of the single-lift Jacquard head. */
export const PHASES = ["press", "lift", "pick", "lower", "beat", "turn"];

/** Straight tie: ends 0…W−1 hang on hooks 0,1,…,n−1,0,1,… (the design repeats across the width). */
export const straightTie = (n, repeats) => Array.from({ length: n * repeats }, (_, e) => e % n);

/** Pointed tie: 0…n−1, n−2…1, 0…, a mirror image at every turn (n ≥ 2). */
export function pointTie(n, repeats) {
  const period = [...Array(n).keys(), ...Array.from({ length: n - 2 }, (_, i) => n - 2 - i)];
  return Array.from({ length: period.length * repeats }, (_, e) => period[e % period.length]);
}

export const shed = (card, tie) => tie.map(h => card[h]);
export const cloth = (cards, tie) => cards.map(c => shed(c, tie));

/** Parse a point-paper row such as "●○○●" or "1001" into a card. */
export const parseCard = s => [...s.replace(/\s+/g, "")].map(ch => (ch === "●" || ch === "1" || ch === "x" ? 1 : 0));
export const cardString = c => c.map(b => (b ? "●" : "○")).join("");

/**
 * Runs of equal values in a sequence. With `cyclic` the sequence is a ring (the endless chain, or the width of
 * the cloth taken as repeating), and a run may wrap around; a constant ring is one run of length Infinity.
 */
export function runs(seq, cyclic = false) {
  const n = seq.length, out = [];
  if (!n) return out;
  if (cyclic && seq.every(v => v === seq[0])) return [{ start: 0, length: Infinity, value: seq[0] }];
  let start = 0;
  if (cyclic) while (seq[(start - 1 + n) % n] === seq[start]) start = (start - 1 + n) % n; // start at a run boundary
  for (let i = 0; i < n;) {
    const s = (start + i) % n, v = seq[s];
    let len = 1;
    while (i + len < n && seq[(start + i + len) % n] === v) len++;
    out.push({ start: s, length: len, value: v });
    i += len;
  }
  return out;
}

/**
 * Validity of a chain as cloth. Three conditions, each a regular property of the chain read as a word over Σ:
 *   weft float  every pick interlaces, and no weft passes over or under more than `maxFloat` ends
 *               (a property of each card on its own: a restriction of the alphabet);
 *   warp float  no end stays up or down for more than `maxFloat` successive picks
 *               (a window of maxFloat+1 cards decides it: strictly locally testable);
 *   hangs together  no set of threads can be lifted off the rest (Clapham 1980): the cloth's over/under
 *               digraph must be strongly connected (finitely many layer splits for a fixed tie: still regular).
 * `cyclic` reads the chain as endless (the last card is followed by the first), as on the loom.
 */
export function validate(cards, tie, { maxFloat = 4, cyclic = true, cyclicWidth = true } = {}) {
  const F = cloth(cards, tie), errors = [];
  F.forEach((row, t) => {
    for (const r of runs(row, cyclicWidth)) if (r.length > maxFloat)
      errors.push({ kind: "weft", pick: t, end: r.start, length: r.length, value: r.value });
  });
  const W = tie.length;
  for (let e = 0; e < W; e++) {
    const col = F.map(row => row[e]);
    for (const r of runs(col, cyclic)) if (r.length > maxFloat)
      errors.push({ kind: "warp", pick: r.start, end: e, length: r.length, value: r.value });
  }
  const layers = cards.length && W ? liftableSet(F, { cyclic, cyclicWidth }) : null;
  if (layers) errors.push({ kind: "apart", picks: layers.picks, ends: layers.ends });
  return { ok: errors.length === 0, errors, cloth: F };
}

/**
 * The cells of one repeat that the errors of `validate` cover, for drawing them on the cloth: a warp float is a
 * run of cells down its end, a weft float a run of cells along its pick (both may wrap round the repeat), and a
 * loose layer is its picks and ends. Cells are keys "pick:end" with pick < m and end < W.
 */
export function errorCells(errors, m, W) {
  const warp = new Set(), weft = new Set();
  let layer = null;
  for (const e of errors) {
    if (e.kind === "warp") for (let j = 0; j < Math.min(e.length, m); j++) warp.add(`${(e.pick + j) % m}:${e.end}`);
    if (e.kind === "weft") for (let j = 0; j < Math.min(e.length, W); j++) weft.add(`${e.pick}:${(e.end + j) % W}`);
    if (e.kind === "apart") layer = { picks: new Set(e.picks), ends: new Set(e.ends) };
  }
  return { warp, weft, layer };
}

/**
 * Clapham's test. Vertices: the picks and the ends of a piece of cloth; at each crossing an arc from the thread
 * on top to the thread below. A set S can be lifted off iff no arc enters S from outside, so the cloth hangs
 * together iff the digraph is strongly connected. Returns the threads of a liftable source component, or null.
 * The piece is the chain and the tie taken twice in each cyclic direction, so threads cross the repeat edges.
 */
export function liftableSet(F, { cyclic = true, cyclicWidth = true } = {}) {
  const P0 = F.length, W0 = F[0].length;
  const P = cyclic ? 2 * P0 : P0, W = cyclicWidth ? 2 * W0 : W0;
  const N = P + W, over = Array.from({ length: N }, () => []), under = Array.from({ length: N }, () => []);
  for (let p = 0; p < P; p++) for (let e = 0; e < W; e++) {
    const [top, bottom] = F[p % P0][e % W0] ? [P + e, p] : [p, P + e]; // vertices: picks 0…P−1, ends P…
    over[top].push(bottom); under[bottom].push(top);
  }
  // Kosaraju: finishing order on `over`, then components on `under`.
  const order = [], seen = new Uint8Array(N);
  for (let s = 0; s < N; s++) if (!seen[s]) {
    const stack = [[s, 0]]; seen[s] = 1;
    while (stack.length) {
      const top = stack[stack.length - 1], [v, i] = top;
      if (i < over[v].length) { top[1]++; const w = over[v][i]; if (!seen[w]) { seen[w] = 1; stack.push([w, 0]); } }
      else { order.push(v); stack.pop(); }
    }
  }
  const comp = new Int32Array(N).fill(-1);
  let count = 0;
  for (let k = N - 1; k >= 0; k--) if (comp[order[k]] < 0) {
    const stack = [order[k]]; comp[order[k]] = count;
    while (stack.length) for (const w of under[stack.pop()]) if (comp[w] < 0) { comp[w] = count; stack.push(w); }
    count++;
  }
  if (count === 1) return null;
  // A component with no arc entering it from another component can be lifted off.
  const entered = new Uint8Array(count);
  for (let u = 0; u < N; u++) for (const w of over[u]) if (comp[u] !== comp[w]) entered[comp[w]] = 1;
  const c = entered.findIndex(x => !x);
  const picks = new Set(), ends = new Set();
  for (let v = 0; v < N; v++) if (comp[v] === c) v < P ? picks.add(v % P0) : ends.add((v - P) % W0);
  return { picks: [...picks].sort((a, b) => a - b), ends: [...ends].sort((a, b) => a - b) };
}

/** Brute force for tiny pieces: is there a proper, non-empty set of threads with nothing outside lying on it? */
export function fallsApartBrute(F) {
  const P = F.length, W = F[0].length, N = P + W;
  for (let mask = 1; mask < (1 << N) - 1; mask++) {
    const inS = i => (mask >> i) & 1;
    let ok = true;
    for (let p = 0; p < P && ok; p++) for (let e = 0; e < W && ok; e++) {
      const a = inS(p), b = inS(P + e);
      if (a === b) continue;
      const warpOnTop = F[p][e] === 1;
      if (a && warpOnTop) ok = false;        // pick in S, end outside lies on it
      if (b && !warpOnTop) ok = false;       // end in S, pick outside lies on it
    }
    if (ok) return true;
  }
  return false;
}

/**
 * The warp-float part of `validate` as a deterministic finite automaton that reads the chain card by card:
 * one small counter automaton per hook (states 0¹…0ᵏ, 1¹…1ᵏ and a dead state ✗), run in parallel; the
 * product is the DFA of the language. Returns the state after each card. (Open chain; the endless chain also
 * needs the first k cards remembered, which keeps it finite.)
 */
export function floatAutomaton(n, k) {
  const start = () => Array.from({ length: n }, () => null);
  const step = (state, card) => state.map((s, h) => {
    if (s === "dead") return "dead";
    const v = card[h];
    const len = s && s.value === v ? s.length + 1 : 1;
    return len > k ? "dead" : { value: v, length: len };
  });
  /** Number of live states of one hook's automaton and of the product: (2k)^n, plus the dead state. */
  const states = { perHook: 2 * k + 1, product: (2 * k) ** n + 1 };
  return { start, step, states };
}

/** Ultimately periodic run of the loom with a fixed chain: the state after `t` treadle strokes. */
export function loomState(t, m, shuttles = 1) {
  const pick = Math.floor(t / PHASES.length);
  return { phase: PHASES[t % PHASES.length], card: pick % m, pick, side: pick % 2 === 0 ? "left" : "right", shuttles };
}

/** The period of the loom's whole state with a chain of m cards and one shuttle: picks until it all repeats. */
export const loomPeriod = m => (m % 2 === 0 ? m : 2 * m);
