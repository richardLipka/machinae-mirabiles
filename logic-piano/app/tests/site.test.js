// The machine is listed in the collection's machines.json, from which the footers link the machines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("machines.json lists this machine and every entry is complete", () => {
  const list = JSON.parse(readFileSync(new URL("../../../machines.json", import.meta.url), "utf8"));
  const me = list.find(m => m.id === "logic-piano");
  assert.ok(me);
  assert.equal(me.path, "logic-piano/");
  for (const m of list) {
    assert.ok(m.id && typeof m.path === "string" && m.title?.cs && m.title?.en && m.maker && m.year, m.id);
    assert.ok(m.path === "" || m.path.endsWith("/"), m.id);
  }
  assert.equal(new Set(list.map(m => m.id)).size, list.length);
});
