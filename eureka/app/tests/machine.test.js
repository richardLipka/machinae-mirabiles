// One minute of the machine: composition, pause, decomposition, drum kick (conception), stop.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cycle, CYCLE, DURATION, PHASES, CYCLES_PER_WINDING, boardAt, fallAt, mulberry32, randomPositions } from "../machine.js";
import { ALPHABET, SIZES, STAVE_COUNT, staveTargets } from "../verse.js";

const T1 = DURATION.composition, T2 = T1 + DURATION.pause, T3 = T2 + DURATION.decomposition;

test("a cycle lasts a minute and runs through the phases in Jealous's order", () => {
  assert.equal(CYCLE, 60);
  assert.deepEqual(PHASES, ["composition", "pause", "decomposition", "conception", "stop"]);
  const ev = cycle([0, 1, 2, 3, 4, 5], [5, 4, 3, 2, 1, 0]);
  for (let i = 1; i < ev.length; i++) assert.ok(ev[i - 1].t <= ev[i].t);
  assert.deepEqual(ev.filter(e => e.type === "phase").map(e => e.phase), PHASES);
  assert.equal(ev.at(-1).type, "end");
  assert.equal(ev.at(-1).t, CYCLE);
  assert.equal(CYCLES_PER_WINDING, 5);
});

test("the staves all sink with the board and land in alphabetical order", () => {
  const pos = [14, 15, 16, 17, 18, 19];
  const ev = cycle(pos, pos);
  const lands = ev.filter(e => e.type === "land"), picks = ev.filter(e => e.type === "pick");
  assert.equal(lands.length, STAVE_COUNT);
  assert.equal(picks.length, STAVE_COUNT);
  // landing time grows with the letter's place in the alphabet; the furthest fall is picked up first
  for (let i = 1; i < lands.length; i++) assert.ok(lands[i - 1].drop <= lands[i].drop);
  const drop = Object.fromEntries(lands.map(e => [e.i, e.drop]));
  for (let i = 1; i < picks.length; i++) assert.ok(drop[picks[i - 1].i] >= drop[picks[i].i]);
  for (const l of lands) assert.ok(l.t >= 0 && l.t < T1);
  for (const p of picks) assert.ok(p.t > T2 && p.t < T3);
  // the board: up at rest, down by the whole alphabet during the pause, up again before the kick
  assert.equal(boardAt(0), 0);
  assert.equal(boardAt(T1), ALPHABET.length);
  assert.equal(boardAt(T2), ALPHABET.length);
  assert.equal(boardAt(T3), 0);
  // every stave shows its letter through the pause
  for (const s of staveTargets(pos)) {
    assert.equal(fallAt(T1, s.drop), s.drop);
    assert.equal(fallAt(T3, s.drop), 0);
  }
});

test("the drum kick comes after the staves are reset and sets the next verse", () => {
  const next = [3, 1, 4, 1, 5, 9];
  const ev = cycle([0, 0, 0, 0, 0, 0], next);
  const kicks = ev.filter(e => e.type === "kick");
  assert.deepEqual(kicks.map(e => e.pos), next);
  const lastPick = Math.max(...ev.filter(e => e.type === "pick").map(e => e.t));
  for (const k of kicks) assert.ok(k.t > lastPick && k.t >= T3 && k.t < CYCLE);
  assert.equal(ev.find(e => e.type === "verse").t, T1);
  assert.equal(ev.find(e => e.type === "bell").t, T2);
});

test("seeded chance gives valid drum positions and repeats itself", () => {
  const a = mulberry32(1845), b = mulberry32(1845);
  for (let i = 0; i < 200; i++) {
    const p = randomPositions(a);
    assert.deepEqual(p, randomPositions(b));
    p.forEach((x, s) => assert.ok(Number.isInteger(x) && x >= 0 && x < SIZES[s]));
  }
});
