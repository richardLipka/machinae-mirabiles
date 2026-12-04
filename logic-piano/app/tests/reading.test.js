import { test } from "node:test";
import assert from "node:assert/strict";
import { COMBINATIONS, applyAll, describe } from "../logic.js";
import { neutral, pressAll, keysForEquation } from "../machine.js";
import { parseProposition } from "../logic.js";
import { modern, factorM, readFace, readings, consequent, sameUnder, support, freeTerm } from "../reading.js";

const sides = s => s.split(" ·|· ").map(c => [...c]);
const labels = idx => idx.map(i => COMBINATIONS[i].label);
const faceOf = premises => premises.map(p => pressAll(keysForEquation(parseProposition(p))).map(q => q !== 4));

test("premises in modern notation, as played and simplified", () => {
  assert.deepEqual(modern(sides("A"), sides("AB")), { raw: "A → A ∧ B", simple: "A → B" });
  assert.deepEqual(modern(sides("A"), sides("AB ·|· AC")), { raw: "A → (A ∧ B) ∨ (A ∧ C)", simple: "A → B ∨ C" });
  assert.equal(modern(sides("B ·|· C"), sides("BD ·|· CD")).simple, "(B ∨ C) → D");
  assert.deepEqual(modern(sides("A"), sides("B")), { raw: "A → B", simple: null });
  assert.equal(modern(sides("A"), sides("Ab")).simple, "A → ¬B");
  assert.equal(modern(sides("A"), sides("ab")).simple, "¬A");            // A is not-A: no A at all
  assert.equal(modern(sides("A"), sides("A")).simple, "⊤");               // says nothing
  assert.equal(modern([[]], [[]]).raw, "… → …");                          // a premise being played
});

test("shared letters are factored out of alternatives", () => {
  assert.equal(factorM([["D", "B"], ["D", "C"]]), "D ∧ (B ∨ C)");
  assert.equal(factorM([["B", "C"]]), "B ∧ C");
  assert.equal(factorM([["B"], ["C"]]), "B ∨ C");
});

test("the face at rest, a query and a premise half played", () => {
  const keys = ["s-A", "copula", "p-A", "p-B", "stop", "s-B", "copula", "p-B", "p-C", "stop"];
  const pos = pressAll(keys);
  const face = readFace(pos, null);
  assert.equal(face.mode, "face");
  assert.deepEqual(labels(face.visible), ["ABCD", "ABCd", "aBCD", "aBCd", "abCD", "abCd", "abcD", "abcd"]);
  assert.equal(face.struck.length, 8);
  assert.deepEqual(face.rows, [null, null, null, null]);

  // query A (§42): the rods without A go to 2, the face shows A = ABC
  const q = readFace(pressAll(["s-A"], pos), { subj: [["A"]], pred: [[]], copula: false });
  assert.equal(q.mode, "query");
  assert.deepEqual(q.query, ["A"]);
  assert.deepEqual(labels(q.visible), ["ABCD", "ABCd"]);
  assert.equal(q.hidden.length, 6);
  assert.deepEqual(q.rows, ["A", "B", "C", null]);

  const open = readFace(pressAll(["s-A", "copula", "p-B"]), { subj: [["A"]], pred: [["B"]], copula: true });
  assert.equal(open.mode, "open");
});

test("the terms worth reading in the syllogism, and D is free", () => {
  const s = applyAll(["A = AB", "B = BC"]);
  assert.deepEqual(readings(s).map(r => r.letter), ["A", "a", "B", "b", "C", "c"]);
  assert.ok(freeTerm(s, 3) && !freeTerm(s, 0));
  assert.deepEqual(consequent("A", sides(describe(s, "A").simple)), [["B", "C"]]);
  assert.equal(readings(applyAll([])).length, 0);
});

test("a new conclusion rests on both premises, a restatement on one", () => {
  const premises = ["A = AB", "B = BC"];
  const s = applyAll(premises), faces = faceOf(premises);
  assert.deepEqual(support(faces, sameUnder(s, "A")), [0, 1]);   // A = ABC: the inference
  assert.deepEqual(support(faces, sameUnder(s, "B")), [1]);      // B = BC: the second premise
  assert.deepEqual(support(faces, sameUnder(s, "c")), [0, 1]);   // c = abc
});

test("a contradiction: A has vanished, from both premises together", () => {
  const premises = ["A = AB", "A = Ab"];
  const s = applyAll(premises);
  const r = readings(s);
  assert.deepEqual(r, [{ letter: "A", rows: [] }]);
  assert.deepEqual(consequent("A", []), []);
  assert.deepEqual(support(faceOf(premises), sameUnder(s, "A")), [0, 1]);
});

test("descriptions keep the order of the alphabet (Jevons writes AbC)", () => {
  const s = applyAll(["AB is Cd ·|· cD", "BC is AD ·|· ad", "ab = cd"]);
  assert.equal(describe(s, "A").simple, "AbC ·|· AcD");
  assert.equal(describe(s, "C").simple, "AbC ·|· aBCd");
  assert.deepEqual(neutral().length, 16);
});
