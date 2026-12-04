// The "Exempla" presets (Kircher's own examples and further settings) and the florid second tone (Tonus B).
import { test } from "node:test";
import assert from "node:assert/strict";
import { compose, parseText, METRA } from "../core.js";
import { composeFloridus, floridColumn, floridTones, phraseTone, pairedTone } from "../florid.js";
import { FLORIDI } from "../data/florid.js";
import { EXEMPLA } from "../data/exempla.js";

const run = ex => (ex.style === "floridus" ? composeFloridus : compose)(
  { text: ex.text, metrum: ex.metrum, tone: ex.tone, mensura: ex.mensura },
  { choices: ex.choices ?? [], underlay: ex.underlay }, ex.seed ?? 1650);

test("every preset is well formed and its text scans in its metre", () => {
  const ids = new Set();
  for (const ex of EXEMPLA) {
    assert.ok(!ids.has(ex.id), ex.id); ids.add(ex.id);
    assert.ok(["kircher", "hymni"].includes(ex.group), ex.id);
    assert.ok(METRA[ex.metrum], ex.id);
    assert.ok(ex.cs && ex.en && ex.la && ex.src, ex.id);
    if (ex.group === "kircher") {
      assert.ok(ex.page >= 55 && ex.page <= 130 && Number.isInteger(ex.scanId), ex.id);
      assert.ok(ex.relation?.cs && ex.relation?.en, `${ex.id} says how the print relates to the tables`);
      for (const line of ex.printed) {
        assert.equal(line.length, 4, ex.id);
        for (const v of line) if (v != null) assert.match(v, /^[1-8]+$/, ex.id);
      }
    }
    const lines = parseText(ex.text, ex.metrum);
    assert.ok(lines.length >= 1, ex.id);
    for (const l of lines) assert.equal(l.error, undefined, `${ex.id}: «${l.raw}» ${l.error} ${l.n}`);
  }
  assert.ok(EXEMPLA.filter(e => e.group === "kircher").length >= 12);
});

test("every preset composes; a tone warning only where Kircher himself leaves the rod's header, and the note says so", () => {
  const warned = [];
  for (const ex of EXEMPLA) {
    const S = run(ex);
    assert.deepEqual(S.errors, [], ex.id);
    assert.ok(S.totalTicks > 0, ex.id);
    const tone = S.warnings.filter(w => w.kind === "tone");
    if (tone.length) {
      warned.push(ex.id);
      assert.equal(ex.group, "kircher", `${ex.id}: our own settings keep to the headers`);
      assert.match(ex.relation.en, /header .* does not list/, ex.id);
    }
    for (const [i, c] of (ex.choices ?? []).entries()) if (c?.v != null) assert.equal(S.phrases[i].v, c.v, `${ex.id} line ${i}`);
    for (const [i, c] of (ex.choices ?? []).entries()) if (c?.r != null) assert.equal(S.phrases[i].r, c.r, `${ex.id} line ${i} rhythm`);
  }
  assert.deepEqual(warned, ["k-o-ter", "k-vexilla", "k-ave-regina"]);
});

test("golden: Amant venena (p. 115), Strophae III and IV are permutation 3 of Pinax V verbatim", () => {
  const ex = EXEMPLA.find(e => e.id === "k-amant");
  for (const col of [2, 3]) assert.deepEqual(FLORIDI.V.columns[col].perms[3].v, ex.printed[col]);
  // Stropha II: one digit of the Cantus differs (a discrepancy we keep, not an erratum)
  const tab = FLORIDI.V.columns[1].perms[2].v;
  assert.deepEqual(tab.slice(1), ex.printed[1].slice(1));
  assert.equal([...tab[0]].filter((d, k) => d !== ex.printed[1][0][k]).length, 1);
  const S = run(ex);
  assert.deepEqual(S.phrases.map(p => p.col), [0, 1, 2, 3]);
  assert.deepEqual(S.phrases[2].digits.map(v => v.join("")), ex.printed[2]);
});

test("golden: Nubibus atris (p. 78) plays Kircher's rhythm rows", () => {
  const S = run(EXEMPLA.find(e => e.id === "k-nubibus"));
  assert.deepEqual(S.phrases.map(p => p.rpermText), ["MnD Fs Fs Sb Sb", "SbD Sm Sm Sb Sb", "SbD Sm Sm Sb Sb", "MnD Fs Fs Sb Sb"]);
});

test("Tonus B: Pinax IV sets Strophae III–IV in the paired tone when the main tone is not in their header", () => {
  assert.equal(pairedTone(8), 4); assert.equal(pairedTone(4), 8); assert.equal(pairedTone(11), 9);
  const ex = EXEMPLA.find(e => e.id === "veni-floridus");
  const S = run(ex);
  const lines = parseText(ex.text, ex.metrum);
  for (const [i, p] of S.phrases.entries()) {
    const { pinax, col } = floridColumn(ex.metrum, lines[i]);
    const ok = FLORIDI[pinax].columns[col].tones;
    assert.ok(ok.includes(p.tone), `line ${i} tone ${p.tone} in header ${ok}`);
  }
  assert.deepEqual(S.phrases.map(p => p.tone), [8, 8, 4, 4]);
  // an explicit second tone wins when its column allows it
  assert.equal(phraseTone("IV", 2, 8, 2), 2);
  // Pinax II prints no tone header: every tone is fine
  assert.equal(floridTones("II").length, 12);
});

test("the Sapphic Adonic line is borrowed from Pinax I and follows its header", () => {
  const ex = EXEMPLA.find(e => e.id === "k-iam-satis");
  const S = run(ex);
  const adonic = S.phrases.filter((_, i) => i % 4 === 3);
  assert.equal(adonic.length, 2);
  for (const p of adonic) {
    assert.equal(p.pinax, "I"); assert.equal(p.borrowed, true);
    const t = FLORIDI.I.columns[0].tones;
    assert.ok(!t.length || t.includes(p.tone), `${p.tone} in ${t}`);
  }
});
