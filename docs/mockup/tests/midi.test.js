// MIDI export: written by core.toMidi, read back by a small independent SMF parser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { compose, toMidi, VOICES, MENSURAE, PPQ } from "../core.js";

function readSMF(bytes) {
  let p = 0;
  const u = n => { let v = 0; for (let i = 0; i < n; i++) v = v * 256 + bytes[p++]; return v; };
  const id = () => String.fromCharCode(...bytes.slice(p, (p += 4)));
  const vlq = () => { let v = 0, b; do { b = bytes[p++]; v = v * 128 + (b & 0x7f); } while (b & 0x80); return v; };
  assert.equal(id(), "MThd"); assert.equal(u(4), 6);
  const format = u(2), ntrk = u(2), division = u(2), tracks = [];
  for (let k = 0; k < ntrk; k++) {
    assert.equal(id(), "MTrk");
    const end = u(4) + p; let t = 0, status = 0; const ev = [];
    while (p < end) {
      t += vlq();
      let s = bytes[p];
      if (s & 0x80) p++; else s = status;
      if (s === 0xff) {
        const type = bytes[p++], len = vlq(), data = bytes.slice(p, (p += len));
        ev.push({ t, meta: type, data, text: new TextDecoder().decode(data) });
      } else {
        status = s;
        const hi = s & 0xf0, ch = s & 0x0f;
        if (hi === 0xc0 || hi === 0xd0) ev.push({ t, hi, ch, a: bytes[p++] });
        else ev.push({ t, hi, ch, a: bytes[p++], b: bytes[p++] });
      }
    }
    assert.equal(p, end);
    tracks.push(ev);
  }
  assert.equal(p, bytes.length);
  return { format, division, tracks };
}

const TEXT = "Lau-da-te `Do-mi-num,\n`om-nes `gen-tes.";

for (const mensura of Object.keys(MENSURAE)) {
  test(`MIDI round trip (${mensura})`, () => {
    const S = compose({ text: TEXT, tone: 2, mensura }, {}, 99);
    const f = readSMF(toMidi(S));
    assert.equal(f.format, 1); assert.equal(f.division, PPQ); assert.equal(f.tracks.length, 5);

    const cond = f.tracks[0];
    const tempo = cond.find(e => e.meta === 0x51).data;
    assert.equal(Math.round(60e6 / ((tempo[0] << 16) | (tempo[1] << 8) | tempo[2])), MENSURAE[mensura].qpm);
    const ts = cond.find(e => e.meta === 0x58).data;
    assert.deepEqual([ts[0], 2 ** ts[1]], MENSURAE[mensura].ts);
    assert.equal(cond.find(e => e.meta === 0x59).data[0], 0xff, "tone II is mollis: one flat");

    VOICES.forEach((V, i) => {
      const tr = f.tracks[i + 1];
      assert.ok(tr.find(e => e.meta === 0x03).text.length > 0);
      assert.equal(tr.find(e => e.hi === 0xc0).a, 19);
      const ons = tr.filter(e => e.hi === 0x90 && e.b > 0), offs = tr.filter(e => e.hi === 0x80 || (e.hi === 0x90 && e.b === 0));
      const notes = S.voices[V].notes.filter(n => !n.rest);
      assert.equal(ons.length, notes.length); assert.equal(offs.length, notes.length);
      assert.deepEqual(ons.map(e => e.a), notes.map(n => n.midi));
      assert.deepEqual(ons.map(e => e.t), notes.map(n => n.start));
      assert.deepEqual(offs.map(e => e.t), notes.map(n => n.start + n.ticks));
      assert.ok(ons.every(e => e.ch === i));
      const lyr = tr.filter(e => e.meta === 0x05);
      assert.deepEqual(lyr.map(e => e.text), notes.map(n => n.text));
      assert.deepEqual(lyr.map(e => e.t), notes.map(n => n.start));
    });
  });
}

test("MIDI: rests delay the following note", () => {
  // Pinax I, 3 syllables (penultimate long), duple row 2 begins with two rests (MnR SmR)
  const S = compose({ text: "Do-`mi-ne", tone: 1, mensura: "duple" }, { choices: [{ v: 0, r: 2 }] }, 1);
  assert.equal(S.phrases[0].rpermText, "MnR SmR Sm Sb Sb");
  const f = readSMF(toMidi(S));
  const first = f.tracks[1].find(e => e.hi === 0x90);
  assert.equal(first.t, 480 + 240);
});
