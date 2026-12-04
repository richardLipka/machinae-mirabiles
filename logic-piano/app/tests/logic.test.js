import { test } from "node:test";
import assert from "node:assert/strict";
import {
  COMBINATIONS, parseProposition, apply, applyAll, fullState, describe, vanished, formatProp,
} from "../logic.js";

const left = s => COMBINATIONS.filter((_, i) => s[i]).map(c => c.label);

test("the logical alphabet of four terms in Jevons's order", () => {
  assert.equal(COMBINATIONS.length, 16);
  assert.deepEqual(COMBINATIONS.slice(0, 4).map(c => c.label), ["ABCD", "ABCd", "ABcD", "ABcd"]);
  assert.equal(COMBINATIONS[15].label, "abcd");
});

test("parsing Jevons's notation", () => {
  assert.equal(formatProp(parseProposition("A = AB")), "A = AB");
  assert.equal(formatProp(parseProposition("A = AB ·|· AC")), "A = AB ·|· AC");
  assert.equal(formatProp(parseProposition("b=bc|bd")), "b = bc ·|· bd");
  assert.throws(() => parseProposition("A AB"));
  assert.throws(() => parseProposition("A = E"));
});

test("A = AB strikes out the four combinations A b", () => {
  const { state, removed } = apply(fullState(), parseProposition("A = AB"));
  assert.deepEqual(removed.map(i => COMBINATIONS[i].label), ["AbCD", "AbCd", "AbcD", "Abcd"]);
  assert.equal(left(state).length, 12);
});

test("the syllogism: A = AB, B = BC gives A = ABC", () => {
  const s = applyAll(["A = AB", "B = BC"]);
  assert.deepEqual(left(s), ["ABCD", "ABCd", "aBCD", "aBCd", "abCD", "abCd", "abcD", "abcd"]);
  assert.equal(describe(s, "A").simple, "ABC");
  assert.equal(describe(s, "c").simple, "abc");
  assert.deepEqual(vanished(s), []);
});

test("an identity A = B works both ways", () => {
  const s = applyAll(["A = B"]);
  assert.ok(left(s).every(l => (l[0] === "A") === (l[1] === "B")));
  assert.equal(describe(s, "b").simple, "ab");
});

test("disjunctive predicate: A = AB ·|· AC leaves A only with B or C", () => {
  const s = applyAll(["A = AB ·|· AC"]);
  assert.deepEqual(describe(s, "A").full.split(" ·|· "), ["ABCD", "ABCd", "ABcD", "ABcd", "AbCD", "AbCd"]);
  assert.equal(describe(s, "A").simple, "AB ·|· AC");
});

test("inconsistent premises make a term vanish", () => {
  const s = applyAll(["A = AB", "A = Ab"]);
  assert.deepEqual(vanished(s), ["A"]);
  assert.ok(describe(s, "A").empty);
});
