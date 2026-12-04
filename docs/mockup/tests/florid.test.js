// Syntagma II (florid style): data shape, engine, underlay, and the modern export.
import { test } from "node:test";
import assert from "node:assert/strict";
import createVerovioModule from "verovio/wasm";
import { VerovioToolkit } from "verovio/esm";
import { VOICES, parseRperm } from "../core.js";
import { FLORIDI, FLORID_ERRATA } from "../data/florid.js";
import { composeFloridus, getFloridPerm, underlay, floridAvailable, METRA_FLORIDA } from "../florid.js";
import { toMEI } from "../mei.js";

const TEXTS = {
  adonium: "`Nu-bi-bus `a-tris\n`con-di-ta `nul-lum\n`fun-de-re `pos-sunt\n`si-de-ra `lu-men.",
  euripidaeum: "A-ve `ma-ris `stel-la,\nDe-i `Ma-ter `al-ma,\nAt-que `sem-per `vir-go,\nFe-lix `cae-li `por-ta.",
  anacreonticum: "O `ter qua-`ter-que `fe-lix",
  archilochicum: "Ve-ni Cre-`a-tor `Spi-ri-tus,\n`Men-tes tu-`o-rum `vi-si-ta,\n`Im-ple su-`per-na `gra-ti-a\nQuae tu cre-`a-sti `pec-to-ra.",
  phalaecium: "O `Vir-go glo-ri-`o-sa `Ma-ter `De-i",
  sapphicum: "Ut que-ant `la-xis re-so-`na-re `fi-bris\n`Mi-ra ge-`sto-rum `fa-mu-li tu-`o-rum,\n`Sol-ve pol-`lu-ti `la-bi-i re-`a-tum,\n`Sanc-te Io-`han-nes.",
};

test("every florid rod has columns of four-voice permutations with parseable rhythms", () => {
  for (const [rod, R] of Object.entries(FLORIDI)) {
    assert.ok(R.columns.length >= 2, rod);
    for (const C of R.columns) {
      assert.ok(C.perms.length >= 10, `${rod} ${C.label}`);
      for (const P of C.perms) {
        assert.equal(P.v.length, 4); assert.equal(P.r.length, 4);
        for (const r of P.r) assert.doesNotThrow(() => parseRperm(r));
        for (const v of P.v) assert.match(v, /^[1-8]+$/);
      }
    }
  }
});

test("with the errata applied every permutation that is not corrupt is singable and its voices end together", () => {
  let all = 0, corrupt = 0;
  for (const [rod, R] of Object.entries(FLORIDI)) R.columns.forEach((C, ci) => C.perms.forEach((_, pi) => {
    all++;
    if (FLORID_ERRATA.some(e => e.corrupt && e.pinax === rod && e.col === ci && e.perm === pi)) { corrupt++; return; }
    const P = getFloridPerm(rod, ci, pi, true);
    assert.ok(P.singable, `${rod}/${ci}/${pi}`);
    const len = P.rhythms.map(r => r.reduce((s, x) => s + x.ticks, 0));
    assert.equal(new Set(len).size, 1, `${rod}/${ci}/${pi} ${len}`);
  }));
  assert.ok(all >= 230 && corrupt <= 10, `${all} perms, ${corrupt} corrupt`);
});

test("every erratum quotes the print it corrects", () => {
  for (const e of FLORID_ERRATA.filter(x => !x.corrupt)) {
    const P = FLORIDI[e.pinax].columns[e.col].perms[e.perm], vi = VOICES.indexOf(e.voice);
    assert.equal(e.rhythm ? P.r[vi] : P.v[vi], e.print, `${e.pinax}/${e.col}/${e.perm} ${e.voice}`);
    assert.ok(e.why?.length > 10);
  }
});

test("the semifusa (Sf) of Pinax III is read as half a fusa", () => {
  assert.equal(parseRperm("Sf")[0].ticks * 2, parseRperm("Fs")[0].ticks);
  assert.ok(FLORIDI.III.columns[3].perms[4].r[1].split(" ").includes("Sf"));
});

test("underlay: syllabatim puts the last syllable on the last note, incipit the whole line on the first", () => {
  const syl = ["Ve", "ni", "Cre"].map((text, i) => ({ text, wordStart: i !== 1 }));
  const u = underlay(syl, 6);
  assert.deepEqual(u.map(x => x?.text ?? null), ["Ve", "ni", null, null, null, "Cre"]);
  assert.equal(underlay(syl, 6, "incipit")[0].text, "Ve-ni Cre");
  assert.equal(underlay(syl, 2)[0].incipit, true, "fewer notes than syllables falls back to the incipit");
});

test("compose: every florid metre, several lots — pitches, timing, all syllables sung", () => {
  for (const [metrum, text] of Object.entries(TEXTS)) {
    assert.ok(floridAvailable(metrum), metrum);
    for (const seed of [1, 2, 3, 99]) {
      const S = composeFloridus({ text, metrum, tone: 1 }, {}, seed);
      assert.deepEqual(S.errors, [], `${metrum} ${seed}`);
      assert.equal(S.style, "floridus");
      for (const V of VOICES) {
        let t = 0;
        for (const n of S.voices[V].notes) {
          assert.equal(n.start, t, `${metrum} ${V} contiguous`); t += n.ticks;
          if (!n.rest) assert.ok(Number.isInteger(n.midi) && n.midi > 30 && n.midi < 90, `${metrum} ${V} midi ${n.midi}`);
        }
        assert.equal(t, S.totalTicks, `${metrum} ${V} ends with the others`);
        for (const p of S.phrases) {
          const sung = S.voices[V].notes.filter(n => n.phrase === p.index && n.text != null);
          if (sung.length > 1) assert.equal(sung.length, p.n, `${metrum} ${V} every syllable once`);
        }
      }
    }
  }
});

test("prose and the dodecasyllable have no florid rod; triple time falls back to duple with a warning", () => {
  for (const m of ["prosa", "dodecasyllabum"]) {
    assert.equal(METRA_FLORIDA[m], undefined);
    assert.equal(composeFloridus({ text: "Lau-da-te `Do-mi-num", metrum: m }).errors[0].kind, "nofloridus");
  }
  const S = composeFloridus({ text: TEXTS.archilochicum, metrum: "archilochicum", mensura: "tripleMajor" });
  assert.equal(S.mensura, "duple");
  assert.ok(S.warnings.some(w => w.kind === "mensura"));
});

test("hand choice picks the permutation", () => {
  const S = composeFloridus({ text: TEXTS.archilochicum, metrum: "archilochicum" }, { choices: [{ v: 2 }] }, 5);
  assert.equal(S.phrases[0].v, 2); assert.equal(S.phrases[0].manualV, true);
});

test("Verovio engraves florid scores (rests, melismas, ties) without complaint", async () => {
  const tk = new VerovioToolkit(await createVerovioModule());
  for (const [metrum, text] of Object.entries(TEXTS)) for (const underlayPolicy of ["syllabatim", "incipit"]) {
    const S = composeFloridus({ text, metrum, tone: 6 }, { underlay: underlayPolicy }, 4);
    const mei = toMEI(S, { title: metrum });
    assert.ok(tk.loadData(mei), metrum);
    assert.equal(tk.getLog().trim(), "", `${metrum}: ${tk.getLog()}`);
    const svg = Array.from({ length: tk.getPageCount() }, (_, i) => tk.renderToSVG(i + 1)).join("");
    assert.equal((svg.match(/class="note"/g) || []).length, (mei.match(/<note /g) || []).length);
  }
});
