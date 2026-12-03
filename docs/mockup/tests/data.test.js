// Integrity of the transcribed tables and of the metadata read from the plate.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PINAKES } from "../data/tables.js";
import { TONES, LEGAL_TONES, RANGES, ERRATA, NOTES, CLEFS, PINAX_INFO } from "../data/meta.js";
import { parseVperm, parseRperm, examineTables, getVperm, getRperm, mensurate, PERFECTIO, VOICES, stepOf, METRA } from "../core.js";

const RODS = Object.keys(PINAKES);
const METRIC = RODS.filter(p => p !== "I" && p !== "II");

test("Pinax I and II have five columns for 2–6 syllables", () => {
  for (const p of ["I", "II"]) {
    assert.equal(PINAKES[p].length, 5);
    PINAKES[p].forEach((C, i) => assert.equal(C.syllables, i + 2));
  }
});

test("poetic rods have four strophe columns (Sapphic: 11, 11, 11, 5)", () => {
  for (const p of METRIC) {
    assert.equal(PINAKES[p].length, 4, `Pinax ${p}`);
    const syl = PINAKES[p].map(c => c.syllables);
    if (p === "X") assert.deepEqual(syl, [11, 11, 11, 5]);
    else assert.ok(syl.every(s => s === syl[0]), `Pinax ${p}: ${syl}`);
  }
});

test("every voice permutation: four voices of digits 1–8, length = syllables", () => {
  for (const p of RODS) for (const C of PINAKES[p]) {
    assert.ok(C.vperms.length >= 9, `Pinax ${p} ${C.label}: ${C.vperms.length}`);
    for (const v of C.vperms) {
      const rows = parseVperm(v);
      assert.equal(rows.length, 4, `${p}: ${v}`);
      for (const r of rows) {
        assert.equal(r.length, C.syllables, `${p}: ${v}`);
        for (const d of r) assert.ok(d >= 1 && d <= 8, `${p} ${v}: digit ${d}`);
      }
    }
  }
});

test("every rhythm permutation: known values, notes (without rests) = syllables, duple always present", () => {
  for (const p of RODS) for (const C of PINAKES[p]) {
    assert.ok(C.rperms.duple?.length >= 1, `Pinax ${p} ${C.label}: duple`);
    for (const [m, list] of Object.entries(C.rperms)) {
      assert.ok(["duple", "tripleMajor", "tripleMinor"].includes(m));
      list.forEach((_, row) => {
        const r = getRperm(p, PINAKES[p].indexOf(C), m, row, true).text, vals = parseRperm(r);
        assert.equal(vals.filter(v => !v.rest).length, C.syllables, `${p} ${C.label} ${m}: ${r}`);
      });
    }
  }
});

test("Pinax I and II have all three mensurations", () => {
  for (const p of ["I", "II"]) for (const C of PINAKES[p])
    for (const m of ["duple", "tripleMajor", "tripleMinor"]) assert.ok(C.rperms[m]?.length >= 1, `${p} ${C.label} ${m}`);
});

test("every column has a scan box; every rod a page and scan id", () => {
  for (const p of RODS) {
    assert.ok(PINAX_INFO[p]?.page && PINAX_INFO[p]?.scanId, p);
    for (const C of PINAKES[p]) {
      assert.equal(C.box?.length, 4, `${p} ${C.label}`);
      assert.ok(C.box.every(x => Number.isInteger(x) && x >= 0) && C.box[0] + C.box[2] <= 2900 && C.box[1] + C.box[3] <= 4200, `${p} ${C.label}`);
    }
  }
});

test("legal tones are known for every rod and every metre has its rod", () => {
  for (const p of RODS) {
    assert.ok(LEGAL_TONES[p]?.length >= 3, `Pinax ${p}`);
    for (const t of LEGAL_TONES[p]) assert.ok(t >= 1 && t <= 12);
  }
  for (const [k, M] of Object.entries(METRA)) if (M.pinax && PINAKES[M.pinax]) assert.ok(PINAKES[M.pinax].length === 4, k);
});

test("triple rows (emended) fill whole perfections under the rules of perfection", () => {
  for (const p of RODS) PINAKES[p].forEach((C, col) => {
    for (const m of ["tripleMajor", "tripleMinor"]) (C.rperms[m] ?? []).forEach((_, row) => {
      const { text } = getRperm(p, col, m, row, true);
      const total = mensurate(parseRperm(text), m).reduce((s, v) => s + v.ticks, 0);
      assert.equal(total % (3 * PERFECTIO[m].u), 0, `${p} ${C.label} ${m} ${row}: ${text}`);
    });
  });
});

test("perfection: printed Br Br is sung in threes", () => {
  const sum = (s, m) => mensurate(parseRperm(s), m).reduce((a, v) => a + v.ticks, 0) / PERFECTIO[m].u;
  assert.equal(sum("Br Sb Br Sb Br Br", "tripleMajor"), 12);
  assert.equal(sum("Sb Sb Sb Sb Br Br", "tripleMajor"), 9);
  assert.equal(sum("Mn Sb Mn Sb Mn Sb Sb", "tripleMinor"), 12);
  assert.equal(sum("SbR Sb Br Sb", "tripleMajor"), 6);
  assert.deepEqual(mensurate(parseRperm("Br Br"), "duple").map(v => v.ticks), [1920, 1920], "duple: no perfection");
});

test("rhythm errata replace a printed row", () => {
  for (const e of ERRATA.filter(e => e.mensura)) {
    assert.equal(PINAKES[e.pinax][e.col].rperms[e.mensura][e.row], e.print, JSON.stringify(e));
    assert.equal(parseRperm(e.emend).filter(v => !v.rest).length, PINAKES[e.pinax][e.col].syllables);
    assert.equal(getRperm(e.pinax, e.col, e.mensura, e.row, false).text, e.print);
  }
});

test("errata point at the printed digit and change it", () => {
  for (const e of ERRATA.filter(e => e.voice)) {
    const { print } = getVperm(e.pinax, e.col, e.perm, false);
    assert.equal(print[VOICES.indexOf(e.voice)][e.pos], e.print, JSON.stringify(e));
    assert.notEqual(e.print, e.emend);
  }
});

test("consonance test finds exactly the errata in the 1650 print", () => {
  const found = examineTables(false);
  const key = x => `${x.pinax}/${x.col}/${x.perm}`;
  const VE = ERRATA.filter(e => e.voice), bad = ERRATA.filter(e => e.corrupt);
  assert.deepEqual([...new Set(found.map(key))].sort(), [...new Set([...VE, ...bad].map(key))].sort());
  // one emended digit can clear two flagged places (a suspension restored), and a transposed row may also
  // change a consonant neighbour; the next test checks that every emended row is consonant
  for (const e of VE) assert.ok(found.some(f => key(f) === key(e) && Math.abs(f.pos - e.pos) <= 1), JSON.stringify(e));
});

test("every voice erratum cites its evidence; corrupt permutations are left out of the lot", async () => {
  for (const e of ERRATA.filter(e => e.voice || e.corrupt)) if (!["I", "II"].includes(e.pinax)) assert.ok(e.why, JSON.stringify(e));
  const { compose } = await import("../core.js");
  for (let seed = 1; seed < 200; seed++) {
    const S = compose({ text: Array(3).fill("a-a-a-a-a-a-a-a-a-a-a").join("\n"), metrum: "phalaecium" }, {}, seed);
    assert.ok(!S.phrases.some(p => p.col === 2 && p.v === 2), `seed ${seed}`);
  }
});

test("emended tables have no dissonant sonority", () => {
  assert.deepEqual(examineTables(true), []);
});

test("tone table: twelve tones of seven degrees, systems as on the lid", () => {
  assert.equal(TONES.length, 12);
  TONES.forEach((t, i) => {
    assert.equal(t.n, i + 1);
    assert.equal(t.scale.length, 7);
    for (const name of t.scale) assert.match(name, /^[A-G][b#]?$/);
    assert.ok(t.la && t.cs && t.en && t.name);
  });
  for (const t of TONES.filter(t => t.system === "mollis")) {
    const b = t.scale.find(n => n[0] === "B");
    if (b) assert.equal(b, "Bb", t.name);
  }
  assert.deepEqual(TONES[6].scale, TONES[7].scale, "tones VII and VIII share one scale on the lid");
  assert.deepEqual(TONES[0].scale, TONES[8].scale, "tone IX = tone I in cantus mollis");
});

test("Pinax I and II exclude tones IV and V", () => {
  for (const p of ["I", "II"]) {
    assert.ok(!LEGAL_TONES[p].includes(4) && !LEGAL_TONES[p].includes(5));
    assert.equal(LEGAL_TONES[p].length, 10);
  }
});

test("voice ranges are ordered and span about an eleventh", () => {
  for (const set of ["naturalis", "metabolicus"]) {
    for (const v of VOICES) {
      const [lo, hi] = RANGES[set][v].map(stepOf);
      assert.ok(hi - lo >= 9 && hi - lo <= 11, `${set} ${v}: ${hi - lo}`);
    }
    const lows = VOICES.map(v => stepOf(RANGES[set][v][0]));
    assert.deepEqual([...lows].sort((a, b) => b - a), lows, `${set}: C ≥ A ≥ T ≥ B`);
    assert.ok(CLEFS[set]);
  }
  assert.ok(NOTES.length >= 5);
});
