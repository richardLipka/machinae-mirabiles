// Every example, played key by key on the simulated mechanism, leaves on the face what Jevons printed,
// and agrees with the paper method of the logical alphabet.
import { test } from "node:test";
import assert from "node:assert/strict";
import { COMBINATIONS, parseProposition, applyAll } from "../logic.js";
import { pressAll, keysForEquation } from "../machine.js";
import { EXAMPLES } from "../data/examples.js";

const shown = pos => COMBINATIONS.filter((_, i) => pos[i] === 1).map(c => c.label);

test("examples are well formed and bilingual", () => {
  for (const ex of EXAMPLES) {
    for (const f of ["title", "note", "names"]) assert.ok(ex[f].cs && ex[f].en, `${ex.id} ${f}`);
    assert.match(ex.page, /^https:\/\/archive\.org\//);
    assert.ok(ex.src);
  }
});

for (const ex of EXAMPLES) {
  test(`${ex.id}: the machine leaves what Jevons gives`, () => {
    const keys = ex.premises.flatMap(s => keysForEquation(parseProposition(s)));
    const pos = pressAll(keys);
    assert.deepEqual(shown(pos), ex.expect);
    assert.deepEqual(pos.map(p => p === 1), applyAll(ex.premises));
  });
}

test("Boole's problem played with Jevons's keys equals the same premises in notation", () => {
  const jevons = `s-A s-B copula p-C p-d p-or p-c p-D stop s-B s-C copula p-A p-D p-or p-a p-d stop
    s-a s-b copula p-c p-d stop s-c s-d copula p-a p-b stop`.split(/\s+/);
  const ex = EXAMPLES.find(e => e.id === "boole");
  assert.deepEqual(pressAll(jevons), pressAll(ex.premises.flatMap(s => keysForEquation(parseProposition(s)))));
});
