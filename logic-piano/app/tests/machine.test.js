// The mechanism against Jevons's own worked examples (Phil. Trans. 160, 1870; Principles of Science).
import { test } from "node:test";
import assert from "node:assert/strict";
import { COMBINATIONS, parseProposition, applyAll, parseConjunction } from "../logic.js";
import { KEYS, press, pressAll, neutral, visible, pins, keysFor, keysForEquation, converseNeeded, queryKeys } from "../machine.js";

const shown = pos => COMBINATIONS.filter((_, i) => pos[i] === 1).map(c => c.label);
const k = s => s.split(/\s+/).filter(Boolean);

test("21 keys in the order of plate XXXIII fig. 4", () => {
  assert.equal(KEYS.length, 21);
  assert.deepEqual(KEYS.map(x => x.id), [
    "finis", "s-or", "s-d", "s-D", "s-c", "s-C", "s-b", "s-B", "s-a", "s-A", "copula",
    "p-A", "p-a", "p-B", "p-b", "p-C", "p-c", "p-D", "p-d", "p-or", "stop"]);
});

test("pins are placed negatively: the rods of AbCd carry pins at a, B, c, D (§35)", () => {
  assert.deepEqual(pins(COMBINATIONS.find(c => c.label === "AbCd")).sort(), ["B", "D", "a", "c"]);
  // 16 rods × 4 letter pins on each side = 128 letter pins; with the operation pins Jevons counts 272
  assert.equal(COMBINATIONS.reduce((n, c) => n + pins(c).length, 0) * 2, 128);
});

test("A is B; B is C (§§40–43): eight combinations remain; the queries of §42", () => {
  let pos = pressAll(k("s-A copula p-B stop s-B copula p-C stop"));
  assert.deepEqual(shown(pos), ["ABCD", "ABCd", "aBCD", "aBCd", "abCD", "abCd", "abcD", "abcd"]);
  assert.deepEqual(shown(pressAll(["s-A"], pos)), ["ABCD", "ABCd"]);
  assert.deepEqual(shown(pressAll(["s-c"], pos)), ["abcD", "abcd"]);
  assert.deepEqual(shown(pressAll(["s-b"], pos)), ["abCD", "abCd", "abcD", "abcd"]);
  // Full Stop after a query restores the face
  assert.deepEqual(shown(pressAll(["s-b", "stop"], pos)), shown(pos));
});

test("the equational form A = AB plays the same as A is B (Principles 1874 p. 125)", () => {
  assert.deepEqual(pressAll(k("s-A copula p-A p-B stop")), pressAll(k("s-A copula p-B stop")));
});

test("sorites: adding C is D (§44)", () => {
  const pos = pressAll(k("s-A copula p-B stop s-B copula p-C stop s-C copula p-D stop"));
  assert.deepEqual(shown(pos), ["ABCD", "aBCD", "abCD", "abcD", "abcd"]);
});

test("disjunctive predicate A = AB ·|· AC (Principles 1877 p. 110)", () => {
  const pos = pressAll(k("s-A copula p-A p-B p-or p-A p-C stop"));
  assert.deepEqual(pos.map(x => x === 1), applyAll(["A = AB ·|· AC"]));
  assert.ok(!shown(pos).some(l => l.startsWith("Abc")));
});

test("disjunctive subject: A = AB ·|· AC, then B ·|· C = BD ·|· CD; A is always D (Principles 1877 p. 110)", () => {
  const pos = pressAll(k("s-A copula p-A p-B p-or p-A p-C stop s-B s-or s-C copula p-B p-D p-or p-C p-D stop"));
  assert.deepEqual(shown(pos), ["ABCD", "ABcD", "AbCD", "aBCD", "aBcD", "abCD", "abcD", "abcd"]);
});

test("Boole's problem from the Laws of Thought (§51)", () => {
  const pos = pressAll(k(`s-A s-B copula p-C p-d p-or p-c p-D stop
    s-B s-C copula p-A p-D p-or p-a p-d stop
    s-a s-b copula p-c p-d stop s-c s-d copula p-a p-b stop`));
  assert.deepEqual(shown(pos), ["ABcD", "AbCD", "AbCd", "AbcD", "aBCd", "aBcD", "abcd"]);
  assert.deepEqual(shown(pressAll(k("stop s-b s-C"), pos)), ["AbCD", "AbCd"]);
});

test("a contradicted rod stays out until Finis (§§41, 45)", () => {
  let pos = pressAll(k("s-A copula p-B stop s-A copula p-b stop"));
  assert.deepEqual(shown(pressAll(["s-A"], pos)), []);           // asking about A shows nothing
  assert.ok(pos.filter(p => p === 4).length === 8);
  pos = press(pos, "finis").pos;
  assert.deepEqual(pos, neutral());
});

test("order and repetition of keys on one side do not matter (§46)", () => {
  assert.deepEqual(pressAll(k("s-A s-B copula p-C stop")), pressAll(k("s-B s-A s-A copula p-C p-C stop")));
});

test("the keys generated from a proposition reproduce the logic of the alphabet", () => {
  const props = ["A = AB", "A = AB ·|· AC", "B ·|· C = BD ·|· CD", "A = B", "AB = CD", "a = ab ·|· ac", "A ·|· B = C ·|· D"];
  for (const s of props) {
    const p = parseProposition(s);
    const pos = pressAll(keysForEquation(p));
    const logic = applyAll([p]);
    assert.deepEqual(pos.map(x => x === 1), logic, s);
  }
  assert.equal(converseNeeded(parseProposition("A = AB")), false);
  assert.equal(converseNeeded(parseProposition("A = B")), true);
  assert.deepEqual(keysFor(parseProposition("A = AB ·|· AC")), k("s-A copula p-A p-B p-or p-A p-C stop"));
  assert.deepEqual(queryKeys(parseConjunction("Ab")), ["s-A", "s-b"]);
});

test("six propositions making A, B, C, D identical leave ABCD and abcd (§50)", () => {
  const keys = ["A = B", "B = C", "C = D"].flatMap(s => keysForEquation(parseProposition(s)));
  assert.deepEqual(shown(pressAll(keys)), ["ABCD", "abcd"]);
});
