import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ABC, SIDES, N_WHEELS, makeWheels, rng, randomOrder, numericalOrder, isOrder, normalize, blocks, setLine, row,
  rows, encipherBlock, decipherBlock, encipher, makeScorer, readings, recogniserCurve, factorial,
  cribCandidates, attack, countAssignments,
} from "../cipher.js";
import { UNI, BIG, SAMPLE } from "../data/english.js";

const W = makeWheels();
const score = makeScorer(UNI, BIG);

test("36 wheels, each the whole alphabet jumbled, no two alike, the same for the same seed", () => {
  assert.equal(W.length, N_WHEELS);
  for (const w of W) {
    assert.equal([...w].sort().join(""), ABC);
    assert.notEqual(w, ABC);
  }
  assert.equal(new Set(W).size, N_WHEELS);
  assert.deepEqual(makeWheels(), W);
  assert.notDeepEqual(makeWheels(1803), W);
});

test("Jefferson's example: the 1st wheel shows y, the 2nd o beside it, … all on one line", () => {
  const { letters, figures } = normalize("your favor of the 22d. is recieved.");
  assert.equal(figures, 2);
  assert.equal(letters, "yourfavorofthedisrecieved");
  const order = numericalOrder();
  const rot = setLine(W, order, letters);
  assert.equal(row(W, order, rot, 0, letters.length), letters);
  assert.equal(W[0][rot[0]], "y");
  assert.equal(W[1][rot[1]], "o");
});

test("deciphering undoes enciphering for every offset and any order", () => {
  const rand = rng(11);
  for (let t = 0; t < 40; t++) {
    const order = randomOrder(rand), n = 1 + Math.floor(rand() * N_WHEELS);
    const plain = Array.from({ length: n }, () => ABC[Math.floor(rand() * 26)]).join("");
    for (let k = 1; k < SIDES; k++) assert.equal(decipherBlock(W, order, encipherBlock(W, order, plain, k), k), plain);
  }
});

test("no letter enciphers to itself, and one block has one offset on every wheel", () => {
  const order = randomOrder(rng(3)), plain = SAMPLE.slice(0, N_WHEELS);
  for (let k = 1; k < SIDES; k++) {
    const c = encipherBlock(W, order, plain, k);
    for (let i = 0; i < plain.length; i++) {
      assert.notEqual(c[i], plain[i]);
      const a = W[order[i] - 1];
      assert.equal((a.indexOf(c[i]) - a.indexOf(plain[i]) + SIDES) % SIDES, k);
    }
  }
});

test("the cylinder shows 26 lines, all different, the set line among them", () => {
  const order = randomOrder(rng(5)), plain = SAMPLE.slice(100, 136);
  const all = rows(W, order, setLine(W, order, plain), plain.length);
  assert.equal(all.length, SIDES);
  assert.equal(all[0], plain);
  assert.equal(new Set(all).size, SIDES);
});

test("a long message goes in blocks of 36, each with its own offset", () => {
  const letters = SAMPLE.slice(0, 80);
  assert.deepEqual(blocks(letters).map(b => b.length), [36, 36, 8]);
  const order = numericalOrder(), c = encipher(W, order, letters, [3, 17, 25]);
  assert.equal(c.map((b, j) => decipherBlock(W, order, b, [3, 17, 25][j])).join(""), letters);
});

test("the key: 36! orders — Jefferson's '372 with 39 cyphers', logarithm 41.5705351", () => {
  const f = factorial(36), s = f.toString();
  assert.equal(s.length, 42);
  assert.equal(Math.round(Number(s.slice(0, 4)) / 10), 372);
  assert.ok(Math.abs(Math.log10(Number(f)) - 41.5705351) < 1e-6);
  assert.equal(factorial(4), 24n); // his table of 24 series for four letters
  assert.ok(isOrder(randomOrder(rng(1))));
  assert.ok(!isOrder([1, 1, ...numericalOrder().slice(2)]));
});

test("the reader: the scorer finds the message among 25 lines once the block is long", () => {
  const curve = recogniserCurve(W, score, SAMPLE, { lengths: [2, 6, 36], samples: 150 });
  const at = n => curve.find(c => c.n === n).rate;
  assert.ok(at(36) >= 0.99, `36 letters: ${at(36)}`);
  assert.ok(at(2) < at(6) && at(6) <= at(36), JSON.stringify(curve));
  const order = randomOrder(rng(9)), plain = SAMPLE.slice(500, 536);
  assert.equal(readings(W, order, encipherBlock(W, order, plain, 12), score)[0].text, plain);
});

test("a crib breaks it: only the true offset leaves every position a wheel, and the true wheels are among them", () => {
  const order = randomOrder(rng(21)), plain = SAMPLE.slice(1000, 1036), k = 9;
  const c = encipherBlock(W, order, plain, k), crib = plain.slice(0, 14);
  const res = attack(W, c, crib);
  const fit = res.filter(x => x.ways > 0);
  assert.deepEqual(fit.map(x => x.k), [k]);
  cribCandidates(W, c, crib, k).forEach((cands, i) => assert.ok(cands.includes(order[i])));
  assert.equal(countAssignments([[1, 2], [1, 2], [3]]), 2);
  assert.equal(countAssignments([[1], [1]]), 0);
});

test("letters only: diacritics dropped, figures counted", () => {
  assert.deepEqual(normalize("Příliš žluťoučký kůň 1802"), { letters: "priliszlutouckykun", figures: 4 });
});
