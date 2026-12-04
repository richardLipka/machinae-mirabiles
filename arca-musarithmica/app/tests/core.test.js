// Engine: text parsing, rod and column choice, pitch lookup, range policies, lots, trace.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseLine, parseText, choosePinax, chooseColumn, digitClass, tableName, signatureAcc, midiOf, stepOf,
  pitchName, placeVoice, rangeSteps, mulberry32, compose, isTriad, classifySonority, VOICES,
} from "../core.js";

const TEXT = "Lau-da-te `Do-mi-num,\n`om-nes `gen-tes.";

test("parse: hyphenated syllables, backtick marks a long syllable", () => {
  const p = parseLine("Lau-da-te `Do-mi-num,");
  assert.equal(p.n, 6);
  assert.deepEqual(p.syllables.map(s => s.text), ["Lau", "da", "te", "Do", "mi", "num,"]);
  assert.deepEqual(p.syllables.map(s => s.long), [false, false, false, true, false, false]);
  assert.deepEqual(p.syllables.map(s => s.wordStart), [true, false, false, true, false, false]);
  assert.equal(p.penultLong, false);
  assert.equal(parseLine("`om-nes `gen-tes.").penultLong, true);
});

test("parse: empty lines are skipped, too short and too long phrases are flagged", () => {
  const ph = parseText("A-men\n\n  \nSanc-tus\nDe-us\nGlo-ri-a in ex-cel-sis");
  assert.equal(ph.length, 4);
  assert.equal(ph[0].error, undefined);
  assert.equal(parseText("Pax")[0].error, "short");
  assert.equal(ph[3].error, "long");
});

test("pinax and column follow Kircher's prose rule", () => {
  const a = parseLine("Lau-da-te `Do-mi-num"), b = parseLine("`om-nes `gen-tes");
  assert.equal(choosePinax(a), "II"); assert.equal(chooseColumn(a), 4);
  assert.equal(choosePinax(b), "I"); assert.equal(chooseColumn(b), 2);
});

test("digits map to the tone table of the lid", () => {
  // tone I: D E F G A Bb C#; digit 8 = the final again
  assert.equal(tableName(1, 1), "D"); assert.equal(tableName(1, 6), "Bb"); assert.equal(tableName(1, 8), "D");
  assert.equal(digitClass(1, 1), 1); assert.equal(digitClass(1, 8), 1);
  // tone V: final B flat, E natural
  assert.equal(tableName(5, 1), "Bb"); assert.equal(tableName(5, 4), "E");
  // signature: mollis tones flatten B
  assert.equal(signatureAcc(2, "b"), -1); assert.equal(signatureAcc(1, "b"), 0); assert.equal(signatureAcc(2, "e"), 0);
  assert.equal(midiOf(stepOf(["c", 4])), 60); assert.equal(midiOf(stepOf(["a", 4])), 69);
  assert.equal(midiOf(stepOf(["b", 3]), -1), 58);
  assert.equal(pitchName(stepOf(["f", 4]), 1), "f♯4");
});

test("triads and suspensions", () => {
  assert.ok(isTriad([5, 3, 1, 8]));         // root position
  assert.ok(isTriad([3, 5, 8, 3]));         // sixth chord
  assert.ok(!isTriad([4, 8, 5, 4]));        // fourth and second
  // alto holds 8 over a V chord and falls to 7: a prepared suspension
  const d = [[5, 5, 5], [8, 8, 7], [3, 2, 2], [1, 5, 5]];
  assert.deepEqual(classifySonority(d, 1), { ok: true, kind: "syncopatio", voice: "A" });
  // same without resolution
  const e = [[5, 5, 5], [8, 8, 8], [3, 2, 2], [1, 5, 5]];
  assert.equal(classifySonority(e, 1).ok, false);
});

test("range policies keep simple lines in range; optimus avoids leaps over a sixth", () => {
  const classes = [5, 5, 4, 3, 2, 3, 4, 0, 6, 5].map(x => x % 7);
  for (const V of VOICES) {
    const [lo, hi] = rangeSteps("naturalis", V);
    for (const pol of ["optimus", "proximus"]) {
      const s = placeVoice(classes, [lo, hi], pol);
      assert.equal(s.length, classes.length);
      s.forEach((x, i) => assert.equal(((x % 7) + 7) % 7, classes[i]));
      assert.ok(s.every(x => x >= lo - 2 && x <= hi + 2), `${V} ${pol}: ${s}`);
    }
    const s = placeVoice(classes, [lo, hi], "optimus");
    for (let i = 1; i < s.length; i++) {
      const leap = Math.abs(s[i] - s[i - 1]);
      assert.ok(leap <= 5 || leap === 7, `${V}: leap ${leap}`);
    }
  }
});

test("mulberry32 is deterministic", () => {
  const a = mulberry32(42), b = mulberry32(42), c = mulberry32(43);
  const xa = [a(), a(), a()], xb = [b(), b(), b()];
  assert.deepEqual(xa, xb);
  assert.notDeepEqual(xa, [c(), c(), c()]);
  assert.ok(xa.every(x => x >= 0 && x < 1));
});

test("compose: same lot → same music; different lots differ", () => {
  const a = compose({ text: TEXT, tone: 1, mensura: "duple" }, {}, 1650);
  const b = compose({ text: TEXT, tone: 1, mensura: "duple" }, {}, 1650);
  assert.deepEqual(a.phrases.map(p => [p.v, p.r]), b.phrases.map(p => [p.v, p.r]));
  const seen = new Set();
  for (let s = 0; s < 40; s++) seen.add(JSON.stringify(compose({ text: TEXT, tone: 1 }, {}, s).phrases.map(p => p.v)));
  assert.ok(seen.size > 10);
});

test("compose: changing mensuration keeps the voice permutation", () => {
  for (let s = 0; s < 20; s++) {
    const a = compose({ text: TEXT, tone: 1, mensura: "duple" }, {}, s);
    const b = compose({ text: TEXT, tone: 1, mensura: "tripleMajor" }, {}, s);
    assert.deepEqual(a.phrases.map(p => p.v), b.phrases.map(p => p.v));
  }
});

test("compose: structure of the result", () => {
  const S = compose({ text: TEXT, tone: 2, mensura: "duple" }, { choices: [{ v: 1, r: 0 }, { v: 3, r: 1 }] }, 7);
  assert.deepEqual(S.phrases.map(p => [p.pinax, p.col, p.v, p.r]), [["II", 4, 1, 0], ["I", 2, 3, 1]]);
  for (const V of VOICES) {
    const notes = S.voices[V].notes.filter(n => !n.rest);
    assert.equal(notes.length, 10);
    assert.deepEqual(notes.map(n => n.text), ["Lau", "da", "te", "Do", "mi", "num,", "om", "nes", "gen", "tes."]);
    // the voices run in parallel: same onsets
    assert.deepEqual(notes.map(n => n.start), S.voices.C.notes.filter(n => !n.rest).map(n => n.start));
  }
  assert.equal(S.trace.length, 10);
  for (const t of S.trace) assert.ok(t.cs && t.en && t.head);
  assert.deepEqual(S.errors, []);
  assert.deepEqual(S.warnings, []);
});

test("compose: pitches are those of the tone table", () => {
  for (const toneN of [1, 2, 3, 6, 7, 8, 9, 10, 11, 12]) {
    const S = compose({ text: TEXT, tone: toneN }, {}, 3);
    for (const V of VOICES) for (const n of S.voices[V].notes.filter(n => !n.rest)) {
      const name = tableName(toneN, n.digit);
      assert.equal("cdefgab"[((n.step % 7) + 7) % 7], name[0].toLowerCase(), `${toneN} ${V} ${n.digit}`);
      const acc = name.endsWith("b") && name.length === 2 ? -1 : name.endsWith("#") ? 1 : 0;
      assert.equal(n.acc, acc);
    }
  }
});

test("compose: ficta off plays the signature; ficta notes are flagged either way", () => {
  const on = compose({ text: TEXT, tone: 1 }, { choices: [{ v: 7 }, { v: 0 }] }, 1);
  const off = compose({ text: TEXT, tone: 1 }, { choices: [{ v: 7 }, { v: 0 }], ficta: false }, 1);
  const f = on.voices.A.notes.filter(n => n.ficta != null);
  assert.ok(f.length > 0);
  assert.ok(off.voices.A.notes.filter(n => n.ficta != null).every(n => n.acc === 0));
});

test("compose: errata toggle changes only the misprinted note", () => {
  // Pinax I, 5 syllables (penultimate long), permutation 2: alto print 8 → 7 at position 3
  const text = "Glo-ri-a `Pa-tri";
  const em = compose({ text, tone: 11 }, { choices: [{ v: 2 }] }, 1);
  const pr = compose({ text, tone: 11 }, { choices: [{ v: 2 }], emend: false }, 1);
  assert.equal(em.phrases[0].pinax, "I"); assert.equal(em.phrases[0].col, 3);
  assert.equal(em.phrases[0].errata.length, 1);
  const a = em.voices.A.notes.filter(n => !n.rest).map(n => n.digit);
  const b = pr.voices.A.notes.filter(n => !n.rest).map(n => n.digit);
  assert.deepEqual(b, [8, 8, 8, 8, 8]); assert.deepEqual(a, [8, 8, 8, 7, 8]);
  assert.equal(em.phrases[0].dissonances.length, 0);
  assert.equal(pr.phrases[0].dissonances.length, 1);
});

test("compose: illegal tone and bad phrases are reported, not hidden", () => {
  const S = compose({ text: "Pax\n" + TEXT, tone: 4 }, {}, 1);
  assert.deepEqual(S.errors, [{ phrase: 0, kind: "short", n: 1 }]);
  assert.equal(S.phrases.length, 2);
  assert.ok(S.warnings.some(w => w.kind === "tone" && w.tone === 4));
});

test("compose: metabolicus clefs lift the upper voices", () => {
  const n = compose({ text: TEXT, tone: 11 }, {}, 5), m = compose({ text: TEXT, tone: 11 }, { clefs: "metabolicus" }, 5);
  const avg = S => S.voices.C.notes.filter(x => !x.rest).reduce((s, x) => s + x.step, 0);
  assert.ok(avg(m) >= avg(n));
});

/* ------------------------------------------------------------------ metres (Pinax III–XI) */

const SAPPHIC = "Ut que-ant `la-xis re-so-`na-re `fi-bris\n`Mi-ra ge-`sto-rum `fa-mu-li tu-`o-rum,\n`Sol-ve pol-`lu-ti `la-bi-i re-`a-tum,\n`Sanc-te Io-`han-nes.";

test("poetry: line in strophe gives the column, a blank line starts a new strophe", () => {
  const ph = parseText("a-a-`a-a-a\na-a-`a-a-a\n\na-a-`a-a-a", "adonium");
  assert.deepEqual(ph.map(p => [p.stanza, p.line, p.pinax, p.col]), [[0, 0, "IIIa", 0], [0, 1, "IIIa", 1], [1, 0, "IIIa", 0]]);
  const bad = parseText("a-a-a-a", "adonium")[0];
  assert.equal(bad.error, "count"); assert.equal(bad.expected, 5);
  assert.equal(parseText("a-a-a-a-`a-a", "euripidaeum")[0].penultWarn, undefined);
  assert.equal(parseText("a-a-a-a-a-a", "euripidaeum")[0].penultWarn, "long");
});

test("compose: a Sapphic strophe uses Pinax X, the fourth line the Adonic column", () => {
  const S = compose({ text: SAPPHIC, metrum: "sapphicum", tone: 1 }, {}, 7);
  assert.deepEqual(S.errors, []);
  assert.deepEqual(S.phrases.map(p => [p.pinax, p.col, p.n]), [["X", 0, 11], ["X", 1, 11], ["X", 2, 11], ["X", 3, 5]]);
  for (const V of VOICES) assert.equal(S.voices[V].notes.filter(n => !n.rest).length, 38);
});

test("compose: Pinax IX has no C3 rows — duple is used and a warning given", () => {
  const S = compose({ text: "O `Vir-go glo-ri-`o-sa `Ma-ter `De-i", metrum: "phalaecium", mensura: "tripleMinor" }, {}, 1);
  assert.equal(S.mensura, "duple"); assert.equal(S.askedMensura, "tripleMinor");
  assert.ok(S.warnings.some(w => w.kind === "mensura" && w.pinax === "IX"));
});

test("compose: triple time — perfections fill whole tactus and the trace explains them", () => {
  for (const m of ["tripleMajor", "tripleMinor"]) for (let seed = 1; seed < 40; seed++) {
    const S = compose({ text: SAPPHIC, metrum: "sapphicum", mensura: m }, {}, seed);
    const unit = m === "tripleMajor" ? 3 * 960 : 3 * 480;
    for (const p of S.phrases) assert.equal(p.rperm.reduce((s, v) => s + v.ticks, 0) % unit, 0, `${m} ${p.rpermText}`);
    assert.ok(S.trace.some(t => t.head === "Perfectio"));
  }
});
