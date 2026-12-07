// Bazeries' cylinder against his book (Les chiffres secrets dévoilés, 1901, pp. 204–205 and 250–261).
import { test } from "node:test";
import assert from "node:assert/strict";
import { B25, TABLES, BAZ_WHEELS, N_BAZ, keyOrder, encodeText, decodeText } from "../bazeries.js";
import { numericalOrder, setLine, row, encipherBlock, decipherBlock, rng, randomOrder, isOrder } from "../cipher.js";

test("twenty wheels, each the 25 letters without W, no two alike", () => {
  assert.equal(BAZ_WHEELS.length, N_BAZ);
  for (const w of BAZ_WHEELS) assert.equal([...w].sort().join(""), B25);
  assert.equal(new Set(BAZ_WHEELS).size, N_BAZ);
  assert.ok(!B25.includes("w"));
});

test("tables 1–6 by rule, 7–20 begin with their motto", () => {
  assert.equal(TABLES[0].alpha, B25);
  assert.equal(TABLES[1].alpha, "bcdfghjklmnpqrstvxzaeiouy");
  assert.equal(TABLES[2].alpha, "aebcdfghiojklmnpuyqrstvxz");
  assert.equal(TABLES[3].alpha, [...B25].reverse().join(""));
  for (const t of TABLES.slice(6)) assert.equal(t.alpha[0], t.letter.toLowerCase(), t.fr);
  assert.ok(TABLES.find(t => t.letter === "C").alpha.startsWith("charybdets"));
});

// The figure of p. 252: wheels 1–20 in order, the line JE SUIS INDECHIFFRABLE, three lines above and below.
// Two cells of the woodcut differ from the rule by one stroke (E for F, C for G); the neighbouring lines
// confirm the rule (wheel 16 reads … N F R …, wheel 7 … U G V …, and the half-printed fourth line goes on with V).
test("the figure of p. 252 is reproduced, line by line", () => {
  const order = numericalOrder(N_BAZ), rot = setLine(BAZ_WHEELS, order, "jesuisindechiffrable");
  const fig = {
    "-3": "GXYYSXDBRZZBGBBGSICU", "-2": "HZQXRVPIYDLDLCCNOUHS", "-1": "IARVOTREBISGODDENAVT", 0: "JESUISINDECHIFFRABLE",
    1: "KITTQRJHEUOJRGGTBCBL", 2: "LOVSPQUUTPUKEJHHCFDA", 3: "MUXRNPCRSRRNMKKUDGFC",
  };
  const slips = { "-1": { 15: ["E", "F"] }, 3: { 6: ["C", "G"] } };
  for (const [r, printed] of Object.entries(fig)) {
    const ours = row(BAZ_WHEELS, order, rot, +r).toUpperCase();
    [...printed].forEach((c, i) => {
      const slip = slips[r]?.[i];
      if (slip) { assert.equal(c, slip[0]); assert.equal(ours[i], slip[1]); } else assert.equal(ours[i], c, `line ${r}, wheel ${i + 1}`);
    });
  }
  // the top line, half cut off in the figure, as far as it can be read
  assert.equal(row(BAZ_WHEELS, order, rot, -4).toUpperCase(), "FVUZTZTZAYTXZIJOLDAO");
});

test("the key from a word: BATAILLON (p. 254)", () => {
  assert.deepEqual(keyOrder("BATAILLON"), [6, 1, 19, 2, 9, 11, 12, 17, 15, 7, 3, 20, 4, 10, 13, 14, 18, 16, 8, 5]);
  assert.ok(isOrder(keyOrder("Dieu protège la France"), N_BAZ));
  assert.equal(keyOrder("123"), null);
});

test("numbers and stops as printed (pp. 258–259)", () => {
  const enc = s => encodeText(s).letters;
  assert.equal(enc("2500"), "kkcfaakk");
  assert.equal(enc("15/100"), "kkbflbaakk");
  assert.equal(enc("1er"), "kkbnkk");
  assert.equal(enc("1°"), "kkbnkk");
  assert.equal(enc("7e"), "kkhmkk");
  assert.equal(enc("5, 6, 7, et 8"), "kkfogohqikk");
  assert.equal(enc("n° 4"), "kkpekk");
  assert.equal(enc("point."), "pointkak");
  assert.equal(enc("fin.\n\nSuite"), "finkaiksuite");
  assert.equal(enc("Wagram"), "vvagram");
  assert.equal(enc("Évitez les courants d'air."), "evitezlescourantsdairkak");
  assert.equal(encodeText("Oui, non; peut-être!", { stops: ".,;-!" }).letters, "ouikbknonkckpeutkhketrekfk");
});

test("and back from the letters to the text", () => {
  assert.equal(decodeText("lebataillonkkcfaakkhommeskak").replace(/\s+/g, " ").trim(), "lebataillon 2500 hommes.");
  assert.equal(decodeText("kkfogohqikk").trim(), "5, 6, 7 et 8");          // Q is the whole ", et"
  assert.equal(decodeText("kkpekk").trim(), "n° 4");
  assert.equal(decodeText("kkbnkk").trim(), "1er");
});

test("25 sides: enciphering and deciphering are inverse, never a letter to itself", () => {
  const rand = rng(1891), msg = encodeText("Je suis indéchiffrable. L'ennemi attaque à l'aube avec 2500 hommes.").letters;
  for (let t = 0; t < 40; t++) {
    const order = randomOrder(rand, N_BAZ), plain = msg.slice(0, N_BAZ);
    for (let k = 1; k < 25; k++) {
      const c = encipherBlock(BAZ_WHEELS, order, plain, k);
      assert.equal(decipherBlock(BAZ_WHEELS, order, c, k), plain);
      [...c].forEach((x, i) => assert.notEqual(x, plain[i]));
    }
  }
});
