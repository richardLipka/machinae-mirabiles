// One minute of the machine: conception, composition, pause, decomposition, stop.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cycle, CYCLE, DURATION, PHASES, mulberry32, randomPositions } from "../machine.js";
import { SIZES, STAVE_COUNT } from "../verse.js";

test("a cycle lasts a minute and runs through the phases in order", () => {
  assert.equal(CYCLE, 60);
  const ev = cycle([0, 1, 2, 3, 4, 5]);
  for (let i = 1; i < ev.length; i++) assert.ok(ev[i - 1].t <= ev[i].t);
  assert.deepEqual(ev.filter(e => e.type === "phase").map(e => e.phase), PHASES);
  assert.equal(ev.at(-1).type, "end");
  assert.equal(ev.at(-1).t, CYCLE);
});

test("the drums turn, every stave falls during the composition and rises during the decomposition", () => {
  const pos = [8, 9, 9, 10, 9, 9];
  const ev = cycle(pos);
  const T0 = DURATION.conception, T1 = T0 + DURATION.composition, T2 = T1 + DURATION.pause;
  assert.deepEqual(ev.filter(e => e.type === "drum").map(e => e.pos), pos);
  const drops = ev.filter(e => e.type === "drop"), lifts = ev.filter(e => e.type === "lift");
  assert.equal(drops.length, STAVE_COUNT);
  assert.equal(lifts.length, STAVE_COUNT);
  assert.deepEqual(drops.map(e => e.i), [...Array(STAVE_COUNT).keys()]);
  for (const d of drops) assert.ok(d.t > T0 && d.t < T1);
  for (const l of lifts) assert.ok(l.t > T2 && l.t < CYCLE);
  const verse = ev.find(e => e.type === "verse"), bell = ev.find(e => e.type === "bell");
  assert.equal(verse.t, T1);
  assert.equal(bell.t, T2);
  // the last drum is set before the first stave falls
  assert.ok(Math.max(...ev.filter(e => e.type === "drum").map(e => e.t)) < drops[0].t);
});

test("seeded chance gives valid drum positions and repeats itself", () => {
  const a = mulberry32(1845), b = mulberry32(1845);
  for (let i = 0; i < 200; i++) {
    const p = randomPositions(a);
    assert.deepEqual(p, randomPositions(b));
    p.forEach((x, s) => assert.ok(Number.isInteger(x) && x >= 0 && x < SIZES[s]));
  }
});
