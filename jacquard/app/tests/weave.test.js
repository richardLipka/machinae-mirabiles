import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PHASES, straightTie, pointTie, shed, cloth, parseCard, runs, validate, errorCells, liftableSet,
  fallsApartBrute, floatAutomaton, loomState, loomPeriod,
} from "../weave.js";
import { DESIGNS } from "../data/designs.js";

const deck = name => DESIGNS.find(d => d.id === name).cards.map(parseCard);
const tie8 = straightTie(8, 4);

test("a hole lifts exactly the ends tied to its hook", () => {
  const card = parseCard("●○○●○○○○");
  const s = shed(card, tie8);
  assert.equal(s.length, 32);
  s.forEach((b, e) => assert.equal(b, [0, 3].includes(e % 8) ? 1 : 0));
});

test("pointed tie mirrors the design", () => {
  assert.deepEqual(pointTie(4, 2), [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1]);
});

test("the cloth is the point paper read through the tie", () => {
  const F = cloth(deck("twill"), straightTie(8, 1));
  assert.deepEqual(F, deck("twill"));
});

test("Barlow's weaves: the twill passes under every fourth thread, the satin shows seven-eighths", () => {
  for (const c of deck("twill")) assert.equal(c.reduce((a, b) => a + b, 0), 2, "1 in 4 of 8 hooks");
  const sat = deck("satin");
  for (const c of sat) assert.equal(c.reduce((a, b) => a + b, 0), 1, "1 in 8");
  for (let h = 0; h < 8; h++) assert.equal(sat.filter(c => c[h]).length, 1, "each hook once per repeat");
  // satin step 3: the lifted hook moves 3 places from card to card
  for (let i = 0; i < 8; i++) assert.equal((sat[i].indexOf(1) + 3) % 8, sat[(i + 1) % 8].indexOf(1));
  const satinet = deck("satinet");
  for (const c of satinet) assert.equal(c.reduce((a, b) => a + b, 0), 2, "three-fourths of the face is weft");
});

test("cyclic runs wrap around", () => {
  assert.deepEqual(runs([1, 0, 0, 1], true).map(r => r.length).sort(), [2, 2]);
  assert.equal(runs([1, 1, 1], true)[0].length, Infinity);
  assert.deepEqual(runs([1, 0, 0, 1], false).map(r => r.length), [1, 2, 1]);
});

test("the good presets make cloth that holds together", () => {
  for (const d of DESIGNS.filter(d => !d.faulty)) {
    const name = d.id, tie = d.tie === "point" ? pointTie(8, 2) : tie8;
    const v = validate(deck(name), tie, { maxFloat: 7 });
    assert.ok(v.ok, `${name}: ${JSON.stringify(v.errors.slice(0, 3))}`);
  }
  assert.ok(validate(deck("plain"), tie8, { maxFloat: 1 }).ok);
  assert.ok(validate(deck("twill"), tie8, { maxFloat: 3 }).ok);
});

test("each faulty preset fails for its own reason", () => {
  const kinds = name => new Set(validate(deck(name), tie8, { maxFloat: 7 }).errors.map(e => e.kind));
  assert.ok(kinds("allUp").has("weft"));
  assert.ok(kinds("never").has("warp"));
  const dc = validate(deck("doubleCloth"), tie8, { maxFloat: 7 });
  assert.deepEqual([...new Set(dc.errors.map(e => e.kind))], ["apart"], "double cloth has short floats but two layers");
});

test("the errors are drawn on the cells they cover", () => {
  const ok = validate(deck("twill"), tie8, { maxFloat: 7 });
  const none = errorCells(ok.errors, 4, 32);
  assert.equal(none.warp.size + none.weft.size, 0);
  assert.equal(none.layer, null);
  // hooks 1-4 never come down: the whole column of each of their ends floats, at both cards
  const nv = errorCells(validate(deck("never"), tie8, { maxFloat: 7 }).errors, 2, 32);
  for (let e = 0; e < 32; e++) for (const t of [0, 1]) assert.equal(nv.warp.has(`${t}:${e}`), tie8[e] < 4, `${t}:${e}`);
  // a weft float wraps round the width
  const wf = errorCells([{ kind: "weft", pick: 1, end: 30, length: 4, value: 0 }], 3, 32);
  assert.deepEqual([...wf.weft].sort(), ["1:0", "1:1", "1:30", "1:31"]);
  // a loose layer keeps its picks and ends
  const dc = errorCells(validate(deck("doubleCloth"), tie8, { maxFloat: 7 }).errors, 4, 32);
  assert.ok(dc.layer.picks.size === 2 && dc.layer.ends.size === 16);
});

test("the double cloth splits into its two layers", () => {
  const layer = liftableSet(cloth(deck("doubleCloth"), straightTie(8, 1)));
  assert.ok(layer);
  const hooks = new Set(layer.ends.map(e => e % 2));
  assert.equal(hooks.size, 1, "one layer is all even or all odd hooks");
  assert.equal(new Set(layer.picks.map(p => p % 2)).size, 1, "and every other pick");
});

test("Clapham's strong-connectivity test agrees with brute force on every 3×3 cloth", () => {
  for (let m = 0; m < 1 << 9; m++) {
    const F = [0, 1, 2].map(r => [0, 1, 2].map(c => (m >> (3 * r + c)) & 1));
    const fast = liftableSet(F, { cyclic: false, cyclicWidth: false }) !== null;
    assert.equal(fast, fallsApartBrute(F), `matrix ${m}`);
  }
});

test("the float automaton is a product of one small automaton per hook", () => {
  const A = floatAutomaton(8, 4);
  assert.equal(A.states.perHook, 9);
  assert.equal(A.states.product, 8 ** 8 + 1);
  let s = A.start();
  for (const c of [...deck("never"), ...deck("never"), ...deck("never")]) s = A.step(s, c);
  assert.deepEqual(s.slice(0, 4), ["dead", "dead", "dead", "dead"]);
  assert.notEqual(s[4], "dead");
});

test("sliding windows of k+1 cards decide the warp floats (strict locality)", () => {
  const k = 3, n = 4, rnd = (s => () => (s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31)(7);
  for (let trial = 0; trial < 300; trial++) {
    const len = 2 + Math.floor(rnd() * 10);
    const cards = Array.from({ length: len }, () => Array.from({ length: n }, () => (rnd() < 0.5 ? 1 : 0)));
    const byRuns = !validate(cards, straightTie(n, 1), { maxFloat: k, cyclic: false }).errors.some(e => e.kind === "warp");
    let byWindows = true;
    for (let i = 0; i + k < len; i++) for (let h = 0; h < n; h++)
      if (cards.slice(i, i + k + 1).every(c => c[h] === cards[i][h])) byWindows = false;
    assert.equal(byRuns, byWindows);
  }
});

test("the loom's own state is finite and periodic", () => {
  assert.deepEqual(PHASES, ["press", "lift", "pick", "lower", "beat", "turn"]);
  const m = 3, period = loomPeriod(m) * PHASES.length;
  for (let t = 0; t < 50; t++) assert.deepEqual(loomState(t, m), { ...loomState(t + period, m), pick: loomState(t, m).pick });
  assert.equal(loomPeriod(4), 4);
  assert.equal(loomPeriod(3), 6);
});

test("whether the endless cloth holds together depends only on which cards occur, not on their order", () => {
  const rnd = (s => () => (s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31)(11);
  const tie = straightTie(4, 1);
  for (let trial = 0; trial < 200; trial++) {
    const cards = Array.from({ length: 2 + Math.floor(rnd() * 5) }, () => Array.from({ length: 4 }, () => (rnd() < 0.5 ? 1 : 0)));
    const shuffled = [...cards].sort(() => rnd() - 0.5);
    const doubled = [...cards, ...cards.slice(0, 1)];
    const apart = c => liftableSet(cloth(c, tie)) !== null;
    assert.equal(apart(cards), apart(shuffled), JSON.stringify(cards));
    assert.equal(apart(cards), apart(doubled), JSON.stringify(cards));
  }
});

test("polarity (Bouchon and Falcon lift by the solid place) does not change validity: it is the other face", () => {
  for (const name of DESIGNS.map(d => d.id)) {
    const cards = deck(name), inverse = cards.map(c => c.map(b => 1 - b));
    const kinds = d => validate(d, tie8, { maxFloat: 4 }).errors.map(e => `${e.kind}:${e.pick ?? ""}:${e.end ?? ""}:${e.length ?? ""}`).sort();
    assert.deepEqual(kinds(inverse).filter(k => !k.startsWith("apart")), kinds(cards).filter(k => !k.startsWith("apart")), name);
    assert.equal(validate(inverse, tie8).errors.some(e => e.kind === "apart"), validate(cards, tie8).errors.some(e => e.kind === "apart"), name);
  }
});
