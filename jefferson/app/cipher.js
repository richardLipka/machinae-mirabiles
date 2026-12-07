// The wheel cypher: the model shared by Jefferson's cylinder (before 1802) and Bazeries' (1891).
// A cylinder of numbered wheels, each with the alphabet in its own order round the rim. The key is the order
// of the wheels on the spindle. The message is set on one line, and any other line is the cipher.
// Everything here works for any alphabet: the number of sides is the length of a wheel's alphabet.
//
// Jefferson ("Description of a Wheel Cipher", before 22 March 1802): 36 wheels of 26 letters "jumbled, &
// without order". He prescribes how to make the alphabets, not which letters go where: ours come from a seed.

export const ABC = "abcdefghijklmnopqrstuvwxyz";
export const SIDES = 26;           // Jefferson: "divide the periphery into 26. equal parts"
export const N_WHEELS = 36;        // Jefferson: "it will contain 36. wheels" (a 6-inch cylinder)
export const SEED = 1802;          // our seed for our alphabets

const mod = (a, n) => ((a % n) + n) % n;
const sides = wheels => wheels[0].length;

// mulberry32: a small seeded generator, so the same seed always gives the same wheels
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// "all the letters of the alphabet, not in their established order, but jumbled, & without order, so that
// no two shall be alike". wheels[w - 1] is the alphabet of wheel number w, read round the rim.
export function makeWheels(seed = SEED, n = N_WHEELS) {
  const rand = rng(seed), seen = new Set(), wheels = [];
  while (wheels.length < n) {
    const w = shuffle(ABC, rand).join("");
    if (w !== ABC && !seen.has(w)) { seen.add(w); wheels.push(w); }
  }
  return wheels;
}

// The order Jefferson strings them in first: "in their numerical order".
export const numericalOrder = (n = N_WHEELS) => Array.from({ length: n }, (_, i) => i + 1);
export const randomOrder = (rand, n = N_WHEELS) => shuffle(numericalOrder(n), rand);

export function isOrder(order, n = N_WHEELS) {
  return order.length === n && new Set(order).size === n && order.every(w => Number.isInteger(w) && w >= 1 && w <= n);
}

// Letters only (Jefferson's alphabet): diacritics are dropped, figures counted (Jefferson writes them as
// dotted letters, a rule the wheels cannot carry; here they are to be written out in words).
export function normalize(text) {
  const t = text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  return { letters: t.replace(/[^a-z]/g, ""), figures: (t.match(/[0-9]/g) || []).length };
}

export function blocks(letters, n = N_WHEELS) {
  const out = [];
  for (let i = 0; i < letters.length; i += n) out.push(letters.slice(i, i + n));
  return out;
}

// The setting of the cylinder: rot[i] = the place on wheel order[i] of the letter on the set line.
// The line r steps further round shows wheel[rot + r].
export const letterAt = (wheels, order, rot, i, r) => { const a = wheels[order[i] - 1]; return a[mod(rot[i] + r, a.length)]; };

export function row(wheels, order, rot, r, len = order.length) {
  let s = "";
  for (let i = 0; i < len; i++) s += letterAt(wheels, order, rot, i, r);
  return s;
}

export const rows = (wheels, order, rot, len) => Array.from({ length: sides(wheels) }, (_, r) => row(wheels, order, rot, r, len));

// "I turn the 1st. wheel till the letter y. presents itself …": the line spells `text`; wheels past its
// end keep their place.
export function setLine(wheels, order, text, rot = new Array(order.length).fill(0)) {
  const out = [...rot];
  for (let i = 0; i < text.length; i++) {
    const at = wheels[order[i] - 1].indexOf(text[i]);
    if (at < 0) throw new Error(`no letter ${text[i]} on wheel ${order[i]}`);
    out[i] = at;
  }
  return out;
}

// "copy any one of them": the line k steps round, k = 1 … sides − 1
export function encipherBlock(wheels, order, plain, k) {
  if (!(k >= 1 && k < sides(wheels))) throw new Error("the offset must be 1 … sides − 1");
  return row(wheels, order, setLine(wheels, order, plain), k, plain.length);
}

// "examines the other 25. lines": the message is sides − k lines round from the cipher
export const decipherBlock = (wheels, order, cipher, k) =>
  row(wheels, order, setLine(wheels, order, cipher), sides(wheels) - k, cipher.length);

export function encipher(wheels, order, letters, offsets) {
  return blocks(letters, order.length).map((b, j) => encipherBlock(wheels, order, b, offsets[j]));
}

// ---------------------------------------------------------------- the reader
// Choosing the line that "makes sense" is what the machine cannot do. A letter-bigram model of the language
// stands in for the reader: the mean log-probability of the line.
export function makeScorer(UNI, BIG) {
  return s => {
    if (!s.length) return -Infinity;
    let sum = UNI[s.charCodeAt(0) - 97];
    for (let i = 1; i < s.length; i++) sum += BIG[(s.charCodeAt(i - 1) - 97) * 26 + s.charCodeAt(i) - 97];
    return sum / s.length;
  };
}

// The other lines of a set cipher, best first: [{ r, text, score }]
export function readings(wheels, order, cipher, score) {
  const rot = setLine(wheels, order, cipher), S = sides(wheels);
  const out = [];
  for (let r = 1; r < S; r++) { const t = row(wheels, order, rot, r, cipher.length); out.push({ r, text: t, score: score(t) }); }
  return out.sort((a, b) => b.score - a.score);
}

// How often the scorer picks the true line, against the length of the block: random windows of `text`,
// random orders and offsets. For short blocks several lines can look like language.
export function recogniserCurve(wheels, score, text, { lengths, samples = 120, seed = 7 } = {}) {
  const rand = rng(seed), S = sides(wheels);
  return lengths.map(n => {
    let ok = 0;
    for (let s = 0; s < samples; s++) {
      const at = Math.floor(rand() * (text.length - n)), plain = text.slice(at, at + n);
      const order = randomOrder(rand, wheels.length), k = 1 + Math.floor(rand() * (S - 1));
      const best = readings(wheels, order, encipherBlock(wheels, order, plain, k), score)[0];
      if (best.text === plain) ok++;
    }
    return { n, rate: ok / samples };
  });
}

// ---------------------------------------------------------------- the key and how it can be broken
export function factorial(n) { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return f; }

// Known wheels and a guessed beginning of the block (a crib): at offset k, position i can only hold a
// wheel that carries cipher[i] k places after crib[i].
export function cribCandidates(wheels, cipher, crib, k) {
  return [...crib].map((p, i) => {
    const out = [];
    for (let w = 0; w < wheels.length; w++) {
      const a = wheels[w], at = a.indexOf(p);
      if (at >= 0 && a[mod(at + k, a.length)] === cipher[i]) out.push(w + 1);
    }
    return out;
  });
}

// Ways to give each position a different wheel from its candidates (counting stops at `cap`).
export function countAssignments(cands, cap = 1e6) {
  let count = 0;
  const used = new Set(), idx = cands.map((_, i) => i).sort((a, b) => cands[a].length - cands[b].length);
  (function go(j) {
    if (count >= cap) return;
    if (j === idx.length) { count++; return; }
    for (const w of cands[idx[j]]) if (!used.has(w)) { used.add(w); go(j + 1); used.delete(w); }
  })(0);
  return count;
}

// Every offset tried: the wrong ones leave some position with no wheel at all.
export function attack(wheels, cipher, crib) {
  const L = Math.min(cipher.length, crib.length), S = sides(wheels);
  const out = [];
  for (let k = 1; k < S; k++) {
    const cands = cribCandidates(wheels, cipher.slice(0, L), crib.slice(0, L), k);
    const empty = cands.filter(c => !c.length).length;
    out.push({ k, cands, empty, ways: empty ? 0 : countAssignments(cands) });
  }
  return out;
}
