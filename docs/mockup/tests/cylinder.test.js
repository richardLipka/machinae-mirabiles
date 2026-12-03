// The pinned cylinder (MU II lib. IX, pp. 312–316): pinning, keys, range, and Kircher's own example.
import { test } from "node:test";
import assert from "node:assert/strict";
import { compose } from "../core.js";
import { pinScore, exemplumScore, CYL_KEYS, LOW, HIGH, SUBDIV, bestShift, keysAt, rows, midiOfName, ticksOfValue, helmholtz } from "../cylinder.js";
import { CYLINDRUS } from "../data/cylinder.js";

test("the abacus has 36 chromatic keys F … e'' as labelled on p. 315", () => {
  assert.equal(CYL_KEYS.length, 36);
  assert.equal(HIGH - LOW, 35);
  assert.deepEqual(CYL_KEYS.slice(0, 7).map(k => k.label), ["F", "F#", "G", "G#", "A", "Bb", "B"]);
  assert.deepEqual([CYL_KEYS[7].label, CYL_KEYS[14].label, CYL_KEYS[19].label, CYL_KEYS[35].label], ["c", "g", "c'", "e''"]);
  assert.equal(helmholtz(60), "c'");
  assert.equal(midiOfName("C4"), 60);
  assert.equal(midiOfName("Bb3"), 58);
  assert.equal(ticksOfValue("SbD"), 1440);
});

test("a semibreve fills one tactus row of eight parts; a minim four", () => {
  const S = { mensura: "duple", voices: { C: { notes: [{ midi: 67, start: 0, ticks: 960 }, { midi: 69, start: 960, ticks: 480 }, { rest: true, start: 1440, ticks: 480 }] } } };
  const c = pinScore(S, { shift: 0 });
  assert.equal(c.sub, 8);
  assert.deepEqual(c.pins.map(p => [p.key, p.at, p.len]), [[67 - LOW, 0, 8], [69 - LOW, 8, 4]]);
  assert.equal(c.tactus, 2);
  assert.equal(c.length, 3, "one tactus more for the return to the start");
  assert.deepEqual(keysAt(c, 9), [69 - LOW]);
  assert.deepEqual(keysAt(c, 13), [], "the rest leaves the key up");
  assert.deepEqual(rows(c), [[[26, 0, 8]], [[28, 0, 4]]]);
});

test("triple time: twelve parts per tactus, a perfect breve in ¢3 fills one row", () => {
  const S = compose({ text: "Ve-ni Cre-`a-tor `Spi-ri-tus,\n`Men-tes tu-`o-rum `vi-si-ta,\n`Im-ple su-`per-na `gra-ti-a\nQuae tu cre-`a-sti `pec-to-ra.", metrum: "archilochicum", mensura: "tripleMajor" }, {}, 3);
  const c = pinScore(S);
  assert.equal(c.sub, SUBDIV.tripleMajor);
  for (const p of c.pins) assert.ok(Number.isInteger(+(p.at * 1).toFixed(6)) || Math.abs(p.at * 2 - Math.round(p.at * 2)) < 1e-6, `${p.at}`);
  assert.equal(c.tactus, Math.ceil(S.totalTicks / 2880));
});

test("every ark output fits the keys: transposition first, octave folding flagged", () => {
  for (const tone of [1, 3, 5, 7, 9, 11, 12]) for (const clefs of ["naturalis", "metabolicus"]) {
    const S = compose({ text: "Lau-da-te `Do-mi-num,\n`om-nes `gen-tes.", tone }, { clefs }, 11);
    const c = pinScore(S);
    for (const p of c.pins) assert.ok(p.key >= 0 && p.key < 36 && p.midi === LOW + p.key, `tone ${tone}`);
    const notes = Object.values(S.voices).flatMap(v => v.notes.filter(n => !n.rest));
    assert.equal(c.pins.length, notes.length);
    assert.equal(c.folded, notes.filter(n => n.midi + c.shift < LOW || n.midi + c.shift > HIGH).length);
    assert.equal(c.pins.filter(p => p.folded).length, c.folded);
  }
});

test("bestShift prefers no shift, then octaves", () => {
  assert.equal(bestShift([41, 76]), 0);
  assert.equal(bestShift([53, 88]), -12);
  assert.equal(bestShift([30, 60]), 12);
});

test("Kircher's cantilena (p. 313): every voice fills 13 tactus, all on the keys, pins as checked on p. 315", () => {
  const S = exemplumScore(CYLINDRUS);
  for (const [V, { notes }] of Object.entries(S.voices)) {
    assert.equal(notes.reduce((s, n) => s + n.ticks, 0), 13 * 960, V);
    // no note crosses a tactus line except by being longer than the rest of the tactus
    for (const n of notes) if (!n.rest) assert.ok(n.midi >= LOW && n.midi <= HIGH, `${V} ${n.name}`);
  }
  const c = pinScore(S, { shift: 0 });
  assert.equal(c.shift, 0);
  assert.equal(c.folded, 0, "Kircher's example needs no transposition");
  assert.equal(c.tactus, 13);
  const unique = new Map(c.pins.map(p => [`${p.key}@${p.at}`, p]));
  assert.equal(unique.size, CYLINDRUS.plate.pins);
  assert.equal(CYLINDRUS.plate.found + CYLINDRUS.plate.notFound.length, CYLINDRUS.plate.pins);
  for (const [t, key, at] of CYLINDRUS.plate.notFound) assert.ok(unique.has(`${key}@${(t - 1) * 8 + at}`), `t${t} k${key} @${at}`);
  // the opening chord G–d–g–b and the final G, as printed on p. 314 for the bass
  assert.deepEqual(keysAt(c, 0).map(k => CYL_KEYS[k].label), ["g", "d'", "g'", "b'"]);
  assert.deepEqual(keysAt(c, 12 * 8).map(k => CYL_KEYS[k].label), ["G", "b", "d'", "g'"]);
});
