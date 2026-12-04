// The words, the verses of 1845, the scansion, the staves and the verse numbers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SLOTS, FEET } from "../data/lexicon.js";
import { VERSES, PRINTED_SCANSION, TABLET } from "../data/verses.js";
import {
  ALPHABET, STAVES, STAVE_COUNT, SIZES, TOTAL, letters, verseText, numberOf, positionsOf, positionsFor,
  staveTargets, scan, pattern, expectedFirstRepeat, chanceOfRepeat,
} from "../verse.js";

test("six places, each word split into as many syllables as its foot has", () => {
  assert.equal(SLOTS.length, 6);
  assert.deepEqual(FEET, ["D", "D", "S", "S", "D", "S"]);
  for (const s of SLOTS) {
    assert.ok(s.role.cs && s.role.en && s.metre.cs && s.metre.en, s.id);
    for (const w of s.words) {
      assert.equal(w.syl.length, s.foot.length, w.w);
      assert.equal(w.syl.join(""), w.w, w.w);
      assert.ok(w.cs && w.en, w.w);
      for (const ch of letters(w.w)) assert.ok(ALPHABET.includes(ch), `${w.w}: ${ch}`);
      if (w.note) assert.ok(w.note.cs && w.note.en, w.w);
    }
    assert.equal(new Set(s.words.map(w => w.w)).size, s.words.length, s.id);
  }
});

test("the drums hold exactly the words of the thirteen verses printed in 1845", () => {
  assert.equal(VERSES.length, 13);
  assert.equal(new Set(VERSES.map(v => v.id)).size, 13);
  SLOTS.forEach((s, k) => {
    const printed = new Set(VERSES.map(v => v.words[k]));
    assert.deepEqual(new Set(s.words.map(w => w.w)), printed, `place ${k + 1}`);
  });
  assert.deepEqual(SIZES, [9, 10, 10, 11, 10, 10]);
  assert.equal(TOTAL, 990000);
});

test("every printed verse can be set on the drums and scans D D S S D S with the caesura after word 3", () => {
  const printed = PRINTED_SCANSION.replace(/[ |]/g, "");
  for (const v of VERSES) {
    const p = positionsFor(v.words);
    assert.ok(p, v.id);
    assert.equal(verseText(p), v.text, v.id);
    assert.equal(pattern(p), printed, v.id);
    const sc = scan(p);
    assert.equal(sc.syllables.length, 15);
    assert.deepEqual(sc.feet.map(f => f.type), FEET);
    assert.equal(sc.caesura, 7, v.id);
    assert.equal(sc.syllables[sc.caesura - 1].word, 2);
    assert.equal(sc.syllables[sc.caesura].word, 3);
  }
});

test("an emended verse keeps the print and says why", () => {
  for (const v of VERSES.filter(x => x.printed)) {
    assert.notEqual(v.printed, v.text);
    assert.ok(v.emend?.cs && v.emend?.en, v.id);
  }
});

test("the tablet has the twelve lines of the inscription", () => {
  assert.equal(TABLET.length, 12);
});

test("verse numbers run 1 … 990 000 and round-trip", () => {
  assert.equal(numberOf([0, 0, 0, 0, 0, 0]), 1);
  assert.equal(numberOf(SIZES.map(n => n - 1)), TOTAL);
  for (const n of [1, 2, 9, 10, 4321, 495000, 989999, TOTAL]) assert.equal(numberOf(positionsOf(n)), n);
  for (const v of VERSES) {
    const p = positionsFor(v.words);
    assert.deepEqual(positionsOf(numberOf(p)), p);
  }
});

test("the staves spell the verse letter by letter and fall by the letter's place in the alphabet", () => {
  assert.deepEqual(STAVES, [7, 6, 6, 12, 7, 6]);
  assert.equal(STAVE_COUNT, 44);
  for (const v of VERSES) {
    const t = staveTargets(positionsFor(v.words));
    assert.equal(t.length, STAVE_COUNT);
    // read the window slot by slot: the letters, then blanks
    SLOTS.forEach((_, k) => {
      const word = t.filter(x => x.slot === k).map(x => x.letter).join("");
      assert.equal(word, v.words[k].toUpperCase(), v.id);
    });
    for (const x of t) assert.equal(x.drop, x.letter ? ALPHABET.indexOf(x.letter) + 1 : 0);
  }
  assert.equal(ALPHABET.length, 28);
});

test("birthday estimates", () => {
  assert.ok(Math.abs(expectedFirstRepeat(TOTAL) - 1248) < 2);
  assert.ok(Math.abs(expectedFirstRepeat(26265600) - 6424) < 2);
  assert.ok(chanceOfRepeat(10000, TOTAL) > 0.999);
  assert.ok(Math.abs(chanceOfRepeat(10000, 26265600) - 0.85) < 0.01);
  assert.equal(chanceOfRepeat(1, TOTAL), 0);
});
