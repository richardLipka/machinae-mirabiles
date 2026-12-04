// The words, the verses of 1845, the scansion, the staves and the verse numbers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SLOTS, FEET, LOST_1845, SHARPLES_SIZES } from "../data/lexicon.js";
import { VERSES, CLARK, PRINTED_SCANSION, TABLET } from "../data/verses.js";
import {
  ALPHABET, STAVES, STAVE_COUNT, SIZES, TOTAL, letters, verseText, numberOf, positionsOf, positionsFor, findWord,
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

test("the drums of the surviving machine: Blandford's lists with the second FORIS read as FOCIS", () => {
  assert.deepEqual(SIZES, [15, 16, 17, 18, 19, 20]);
  assert.equal(TOTAL, 15 * 16 * 17 * 18 * 19 * 20);
  assert.equal(TOTAL, 27907200);
  assert.equal(SHARPLES_SIZES.reduce((a, b) => a * b, 1), 26265600);
  for (const [k, w] of [[1, "vota"], [2, "focis"], [3, "conjungunt"], [3, "causabunt"], [4, "prœlia"]]) assert.ok(findWord(k, w) >= 0, w);
  assert.equal(findWord(1, "nota"), -1);
});

test("every word printed in 1845 is on its drum, except effera and opera", () => {
  assert.equal(VERSES.length, 13);
  assert.equal(new Set(VERSES.map(v => v.id)).size, 13);
  const lost = new Set(LOST_1845.map(x => `${x.slot}:${x.w}`));
  for (const v of VERSES) v.words.forEach((w, k) => assert.equal(findWord(k, w) < 0, lost.has(`${k}:${w}`), `${v.id} ${w}`));
  for (const x of LOST_1845) assert.ok(VERSES.some(v => v.words[x.slot] === x.w), x.w);
  // printed variants of drum words
  assert.equal(findWord(1, "fræna"), findWord(1, "frœna"));
  assert.equal(findWord(4, "prælia"), findWord(4, "prœlia"));
  assert.equal(findWord(3, "prositant"), findWord(3, "proritant"));
});

test("every verse that can be set scans D D S S D S with the caesura after word 3", () => {
  const printed = PRINTED_SCANSION.replace(/[ |]/g, "");
  const settable = [...VERSES, CLARK].filter(v => positionsFor(v.words));
  assert.deepEqual(VERSES.filter(v => !positionsFor(v.words)).map(v => v.id), ["a5", "a9"]);
  assert.ok(positionsFor(CLARK.words));
  for (const v of settable) {
    const p = positionsFor(v.words);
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

test("verse numbers run 1 … TOTAL and round-trip", () => {
  assert.equal(numberOf([0, 0, 0, 0, 0, 0]), 1);
  assert.equal(numberOf(SIZES.map(n => n - 1)), TOTAL);
  for (const n of [1, 2, 9, 10, 4321, 495000, 989999, TOTAL]) assert.equal(numberOf(positionsOf(n)), n);
  for (const v of VERSES.filter(x => positionsFor(x.words))) {
    const p = positionsFor(v.words);
    assert.deepEqual(positionsOf(numberOf(p)), p);
  }
});

test("the staves carry Sharples's alphabet: Æ after A, Œ after O, no W", () => {
  assert.equal(ALPHABET.join(" "), "A Æ B C D E F G H I J K L M N O Œ P Q R S T U V X Y Z");
  for (const s of SLOTS) for (const w of s.words) for (const ch of letters(w.w)) assert.ok(ALPHABET.includes(ch), `${w.w}: ${ch}`);
});

test("the staves spell the verse letter by letter and fall by the letter's place in the alphabet", () => {
  assert.deepEqual(STAVES, [7, 6, 6, 12, 7, 6]);
  assert.equal(STAVE_COUNT, 44);
  for (const v of [...VERSES, CLARK].filter(x => positionsFor(x.words))) {
    const p = positionsFor(v.words);
    const t = staveTargets(p);
    assert.equal(t.length, STAVE_COUNT);
    // read the windows slot by slot: the letters, then blanks
    SLOTS.forEach((s, k) => {
      const word = t.filter(x => x.slot === k).map(x => x.letter).join("");
      assert.equal(word, s.words[p[k]].w.toUpperCase(), v.id);
    });
    for (const x of t) assert.equal(x.drop, x.letter ? ALPHABET.indexOf(x.letter) + 1 : 0);
  }
  assert.equal(staveTargets(positionsFor(["martia", "castra", "foris", "prænarrant", "prœlia", "multa"]))[0].drop, ALPHABET.indexOf("M") + 1);
});

test("birthday estimates", () => {
  assert.ok(Math.abs(expectedFirstRepeat(990000) - 1248) < 2);
  assert.ok(Math.abs(expectedFirstRepeat(26265600) - 6424) < 2);
  assert.ok(Math.abs(expectedFirstRepeat(TOTAL) - 6621) < 2);
  assert.ok(Math.abs(chanceOfRepeat(10000, 26265600) - 0.85) < 0.01);
  assert.ok(Math.abs(chanceOfRepeat(10000, TOTAL) - 0.833) < 0.01);
  assert.equal(chanceOfRepeat(1, TOTAL), 0);
});
