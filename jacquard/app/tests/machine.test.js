import { test } from "node:test";
import assert from "node:assert/strict";
import { PHASES, parseCard, shed, validate } from "../weave.js";
import { TIES, liftOf, newState, kinematics, advance, pick, back, rewind } from "../machine.js";
import { ERAS } from "../data/eras.js";
import { DESIGNS } from "../data/designs.js";

const deck = id => DESIGNS.find(d => d.id === id).cards.map(parseCard);

test("the phases run read → lift → pick → lower → beat-up → next card", () => {
  const s = newState(deck("twill")), seen = [];
  for (let i = 0; i < 6; i++) seen.push(advance(s, ERAS.jacquard, TIES.straight));
  assert.deepEqual(seen, PHASES);
  assert.equal(s.card, 1);
  assert.equal(s.woven.length, 1);
});

test("the shed is open from the lift to the beat-up, and the beat-up falls on it before the next card", () => {
  const s = newState(deck("twill"));
  const open = [];
  for (let i = 0; i < 6; i++) { open.push(kinematics(s).open); advance(s, ERAS.jacquard, TIES.straight); }
  assert.deepEqual(open, [false, true, true, true, true, false]);
  const k = kinematics({ ...newState(deck("twill")), phase: 1, u: 1 });
  assert.equal(k.g, -58, "the griffe is up at the end of the lift");
});

test("each pick weaves the row its card selects, through the tie", () => {
  for (const tieName of ["straight", "point"]) {
    const s = newState(deck("satin")), tie = TIES[tieName];
    for (let i = 0; i < 8; i++) pick(s, ERAS.jacquard, tie);
    assert.deepEqual(s.woven.map(r => r.bits), deck("satin").map(c => shed(c, tie)));
  }
});

test("Bouchon and Falcon lift by the solid place: the cloth is the reverse face", () => {
  const sj = newState(deck("twill")), sf = newState(deck("twill"));
  for (let i = 0; i < 4; i++) { pick(sj, ERAS.jacquard, TIES.straight); pick(sf, ERAS.falcon, TIES.straight); }
  sj.woven.forEach((r, i) => assert.deepEqual(sf.woven[i].bits, r.bits.map(b => 1 - b)));
  assert.deepEqual(liftOf([1, 0, 0, 1], ERAS.bouchon), [0, 1, 1, 0]);
});

test("Bouchon's band ends; the endless chains go round", () => {
  const b = newState(deck("plain"));
  for (let i = 0; i < 5; i++) pick(b, ERAS.bouchon, TIES.straight);
  assert.equal(b.ended, true);
  assert.equal(b.woven.length, 2, "two cards, two rows, then the end of the band");
  rewind(b);
  assert.equal(b.ended, false);
  const j = newState(deck("plain"));
  for (let i = 0; i < 5; i++) pick(j, ERAS.jacquard, TIES.straight);
  assert.equal(j.woven.length, 5);
  assert.equal(j.card, 1);
});

test("the lower catch turns back one card and takes out its pick", () => {
  const s = newState(deck("twill"));
  for (let i = 0; i < 3; i++) pick(s, ERAS.jacquard, TIES.straight);
  back(s);
  assert.equal(s.card, 2);
  assert.equal(s.woven.length, 2);
  pick(s, ERAS.jacquard, TIES.straight);
  assert.deepEqual(s.woven.map(r => r.card), [0, 1, 2]);
});

test("the eras: who lifts, who presses, and where the pattern ends", () => {
  assert.deepEqual(Object.keys(ERAS), ["bouchon", "falcon", "vaucanson", "jacquard"]);
  assert.deepEqual(Object.values(ERAS).map(e => e.holeLifts), [false, false, true, true]);
  assert.deepEqual(Object.values(ERAS).map(e => e.endless), [false, true, true, true]);
  assert.equal(ERAS.bouchon.actors.press, "op");
  assert.equal(ERAS.vaucanson.actors.pick, "m", "Vaucanson's cams drive the shuttle too");
  assert.equal(ERAS.jacquard.actors.pick, "w");
  for (const e of Object.values(ERAS)) assert.deepEqual(Object.keys(e.actors), PHASES);
});

test("every design names its source; the faulty ones are the only invalid ones", () => {
  for (const d of DESIGNS) {
    assert.ok(d.name.cs && d.name.en && d.src.cs && d.src.en, d.id);
    assert.ok(d.cards.every(c => [...c].length === 8), d.id);
    const v = validate(d.cards.map(parseCard), TIES[d.tie], { maxFloat: 7 });
    assert.equal(v.ok, !d.faulty, d.id);
    if (!d.faulty) assert.match(d.src.en, /Barlow 1878/);
  }
});
