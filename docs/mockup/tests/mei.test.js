// MEI export: well-formed structure, every note written once (ties for notes over a barline), and Verovio
// (the engraver of the modern view) loads it without complaint.
import { test } from "node:test";
import assert from "node:assert/strict";
import createVerovioModule from "verovio/wasm";
import { VerovioToolkit } from "verovio/esm";
import { compose, VOICES } from "../core.js";
import { toMEI, splitTicks, barsOf } from "../mei.js";

const TEXTS = {
  prosa: "Lau-da-te `Do-mi-num,\n`om-nes `gen-tes.",
  archilochicum: "Ve-ni Cre-`a-tor `Spi-ri-tus,\n`Men-tes tu-`o-rum `vi-si-ta,\n`Im-ple su-`per-na `gra-ti-a\nQuae tu cre-`a-sti `pec-to-ra.",
  sapphicum: "Ut que-ant `la-xis re-so-`na-re `fi-bris\n`Mi-ra ge-`sto-rum `fa-mu-li tu-`o-rum,\n`Sol-ve pol-`lu-ti `la-bi-i re-`a-tum,\n`Sanc-te Io-`han-nes.",
};
const CASES = [];
for (const [metrum, text] of Object.entries(TEXTS)) for (const mensura of ["duple", "tripleMajor", "tripleMinor"]) for (const tone of [1, 2, 6])
  CASES.push({ metrum, text, mensura, tone });

let tk = null;
const toolkit = async () => (tk ??= new VerovioToolkit(await createVerovioModule()));

test("durations split into writable values", () => {
  assert.deepEqual(splitTicks(960).map(u => u[1]), [2]);
  assert.deepEqual(splitTicks(1440).map(u => [u[1], u[2]]), [[2, 1]]);
  assert.deepEqual(splitTicks(2400).map(u => u[1]), [1, 4]);
});

test("every bar of every voice is full except perhaps the last; notes over a barline are tied", () => {
  for (const c of CASES) {
    const S = compose(c, {}, 5);
    const { bars, bar } = barsOf(S);
    bars.forEach((B, i) => {
      for (const V of VOICES) {
        const sum = B[V].reduce((s, p) => s + p.ticks, 0);
        if (i < bars.length - 1) assert.equal(sum, bar, `${c.metrum} ${c.mensura} bar ${i + 1} ${V}`);
        else assert.ok(sum <= bar);
      }
    });
    for (const V of VOICES) {
      const first = bars.flatMap(B => B[V]).filter(p => p.first && !p.n.rest).length;
      assert.equal(first, S.voices[V].notes.filter(n => !n.rest).length);
    }
  }
});

test("Verovio loads every exported MEI and engraves all notes", async () => {
  const t = await toolkit();
  for (const c of CASES) {
    const S = compose(c, {}, 9);
    const mei = toMEI(S, { title: "test" });
    assert.ok(t.loadData(mei), `${c.metrum} ${c.mensura} ${c.tone}`);
    assert.equal(t.getLog().trim(), "", `${c.metrum} ${c.mensura}: ${t.getLog()}`);
    const svg = Array.from({ length: t.getPageCount() }, (_, i) => t.renderToSVG(i + 1)).join("");
    const written = (mei.match(/<note /g) || []).length;
    assert.equal((svg.match(/class="note"/g) || []).length, written);
    const syl = VOICES.reduce((s, V) => s + S.voices[V].notes.filter(n => !n.rest).length, 0);
    assert.equal((mei.match(/<syl/g) || []).length, syl, "one syllable per sung note in simple style");
  }
});

test("ficta: editorial accidentals when on, written accidentals only when off", () => {
  const c = { text: TEXTS.prosa, tone: 1 };
  const on = toMEI(compose(c, { ficta: true }, 3)), off = toMEI(compose(c, { ficta: false }, 3));
  assert.match(on, /func="edit"/);
  assert.doesNotMatch(off, /func="edit"/);
  assert.match(toMEI(compose({ ...c, tone: 2 }, {}, 3)), /keysig="1f"/);
});
