// Help popovers: every "?" on the page has a text in both languages; the MEI note ids let the player light notes up.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HELP } from "../help.js";
import { compose } from "../core.js";
import { composeFloridus } from "../florid.js";
import { toMEI } from "../mei.js";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("every help key used in the page and the app has Czech and English text, and its links are absolute", () => {
  const used = new Set([...(read("index.html") + read("app.js")).matchAll(/data-help="(\w+)"|qm\("(\w+)"\)/g)].map(m => m[1] ?? m[2]));
  assert.ok(used.size >= 20, `${used.size} keys`);
  for (const k of used) {
    assert.ok(HELP[k], `missing help "${k}"`);
    assert.ok(HELP[k].cs.length > 40 && HELP[k].en.length > 40, k);
    for (const s of HELP[k].src ?? []) assert.match(s.url, /^https?:\/\//, `${k}: ${s.t}`);
  }
  for (const k of ["arca", "pinax", "syntagma", "permutatio"]) assert.ok(used.has(k), `the page explains ${k}`);
});

test("MEI note ids name the voice and the note of the score, one per tied piece", () => {
  for (const S of [
    compose({ text: "Lau-da-te `Do-mi-num,\n`om-nes `gen-tes.", tone: 1, mensura: "tripleMajor" }, {}, 3),
    composeFloridus({ text: "Ve-ni Cre-`a-tor `Spi-ri-tus,", metrum: "archilochicum", tone: 8 }, {}, 3),
  ]) {
    const ids = [...toMEI(S).matchAll(/<note xml:id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, "ids are unique");
    for (const V of ["C", "A", "T", "B"]) S.voices[V].notes.forEach((n, k) => {
      if (!n.rest) assert.ok(ids.includes(`n-${V}-${k}-0`), `${V} ${k}`);
    });
  }
});
