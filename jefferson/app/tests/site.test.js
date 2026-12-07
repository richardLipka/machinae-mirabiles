// The machine is listed in the collection's machines.json, from which the footers link the machines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("machines.json lists this machine and every entry is complete", () => {
  const list = JSON.parse(readFileSync(new URL("../../../machines.json", import.meta.url), "utf8"));
  const me = list.find(m => m.id === "jefferson");
  assert.ok(me);
  assert.equal(me.path, "jefferson/");
  for (const m of list) {
    assert.ok(m.id && typeof m.path === "string" && m.title?.cs && m.title?.en && m.maker && m.year, m.id);
    assert.ok(m.path === "" || m.path.endsWith("/"), m.id);
  }
  assert.equal(new Set(list.map(m => m.id)).size, list.length);
});

test("every data-cs string has its data-en twin", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const cs = (html.match(/data-cs=/g) || []).length, en = (html.match(/data-en=/g) || []).length;
  assert.equal(cs, en);
  assert.equal((html.match(/data-lang-block="cs"/g) || []).length, (html.match(/data-lang-block="en"/g) || []).length);
});

test("the scripted strings exist in both languages", async () => {
  const { T } = await import("../i18n.js");
  const keys = o => Object.keys(o).sort().map(k => (o[k] && typeof o[k] === "object" ? `${k}{${keys(o[k])}}` : k)).join(",");
  assert.equal(keys(T.cs), keys(T.en));
});
