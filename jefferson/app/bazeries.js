// Bazeries' cylinder (presented 1891; É. Bazeries, Les chiffres secrets dévoilés, Paris 1901):
// the alphabets of its 20 wheels, the key from a word, and the letters that stand for numbers and stops.
//
// pp. 204–205: the 20 "tables cryptographiques" of his method of 1891, six built by a rule and fourteen from a
// motto; p. 251: the cylinder "conserva les mêmes alphabets". 25 letters, no W ("pour chiffrer W, on chiffre
// deux V", p. 252). How a motto becomes an alphabet is not stated; the figure on p. 252 (the line
// JE SUIS INDECHIFFRABLE on wheels 1–20) settles it: the motto's letters, each at its first appearance, then
// the rest of the alphabet in order. Tables 3 and 5 put each pair of vowels before its six consonants.

export const B25 = "abcdefghijklmnopqrstuvxyz";             // no W
export const VOWELS = "aeiouy";                               // "les voyelles de A à Y" (table 3)
export const CONSONANTS = [...B25].filter(c => !VOWELS.includes(c)).join("");
export const N_BAZ = 20;

const rev = s => [...s].reverse().join("");
const plain = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae");

export function fromMotto(motto) {
  let out = "";
  for (const c of plain(motto).replace(/w/g, "vv")) if (B25.includes(c) && !out.includes(c)) out += c;
  for (const c of B25) if (!out.includes(c)) out += c;
  return out;
}

// vowel pairs, each followed by six consonants (as the figure on p. 252 shows them)
function interleave(vowels, consonants) {
  let out = "";
  for (let i = 0; i < 3; i++) out += vowels.slice(2 * i, 2 * i + 2) + consonants.slice(6 * i, 6 * i + 6);
  return out + consonants.slice(18);
}

// [number, letter, French as printed, how it is made]
export const TABLES = [
  { n: 1, rule: "normal", fr: "Ordre normal de A à Z.", alpha: B25 },
  { n: 2, rule: "consVow", fr: "Les consonnes de B à Z, suivies des voyelles de A à Y.", alpha: CONSONANTS + VOWELS },
  { n: 3, rule: "interleave", fr: "Les voyelles de A à Y intercalées par séries de 2 entre des séries de 6 consonnes de B à Z.", alpha: interleave(VOWELS, CONSONANTS) },
  { n: 4, rule: "reversed", fr: "Ordre normal retourné de Z à A.", alpha: rev(B25) },
  { n: 5, rule: "interleaveRev", fr: "Les voyelles dans l'ordre retourné de Y à A, intercalées par séries de 2 entre des séries de 6 consonnes retournées également de Z à B.", alpha: interleave(rev(VOWELS), rev(CONSONANTS)) },
  { n: 6, rule: "consVowRev", fr: "Les consonnes dans l'ordre retourné de Z à B, suivies des voyelles dans le même ordre de Y à A.", alpha: rev(CONSONANTS) + rev(VOWELS) },
  ...[
    ["A", "Allons enfants de la patrie, le jour de gloire est arrivé."],
    ["B", "Bienheureux les pauvres d'esprit, le royaume des Cieux."],
    ["C", "Charybde et Scylla."],
    ["D", "Dieu protège la France."],
    ["E", "Evitez les courants d'air."],
    ["F", "Formez les faisceaux."],
    ["G", "Gloire immortelle de nos aïeux."],
    ["H", "Honneur et Patrie."],
    ["I", "Instruisez la jeunesse."],
    ["J", "J'aime l'oignon frit à l'huile."],
    ["K", "Kyrie eleison."],
    ["L", "L'homme propose et Dieu dispose."],
    ["M", "Montez à cheval."],
    ["N", "Nous tenons la clef."],
  ].map(([letter, fr], i) => ({ n: 7 + i, letter, rule: "motto", fr, alpha: fromMotto(fr) })),
];
export const BAZ_WHEELS = TABLES.map(t => t.alpha);

// The key (p. 254): a word repeated to twenty letters; 1 under the first A, 2 under the next A, …, then the
// B's, and so on. The numbers are the wheels in the order they go on the cylinder.
export function keyOrder(word, n = N_BAZ) {
  const w = plain(word).replace(/[^a-z]/g, "");
  if (!w) return null;
  const s = w.repeat(Math.ceil(n / w.length)).slice(0, n);
  const idx = [...s].map((c, i) => [c, i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]));
  const out = new Array(n);
  idx.forEach(([, i], rank) => { out[i] = rank + 1; });
  return out;
}

// ---------------------------------------------------------------- numbers and stops (pp. 257–259)
// A stop is its letter between two K, a number its letters between two double K.
export const PUNCT = { ".": "a", ",": "b", ";": "c", ":": "d", "'": "e", "!": "f", "?": "g", "-": "h", "(": "j", ")": "j" };
const DIGIT = d => "abcdefghij"[+d];

function number(tok) {
  let m, out = "";
  let s = tok.replace(/\s+/g, " ").trim();
  if ((m = /^n°\s*/.exec(s))) { out += "p"; s = s.slice(m[0].length); }       // "numéro"
  const suffix = /(er|°|ème|eme|e)$/.exec(s);
  if (suffix) s = s.slice(0, -suffix[0].length);
  for (const part of s.split(/(\s*,\s*et\s+|\s+et\s+|\s*,\s*|\/)/)) {
    if (!part) continue;
    if (/^\d+$/.test(part)) out += [...part].map(DIGIT).join("");
    else if (/et/.test(part)) out += "q";                                       // "et" between two figures
    else if (part.includes("/")) out += "l";                                    // fraction bar
    else if (part.includes(",")) out += "o";                                    // comma between two figures
  }
  if (suffix) out += suffix[0] === "er" || suffix[0] === "°" ? "n" : "m";       // "er ou o", "ième"
  return `kk${out}kk`;
}

const NUM = /(?:n°\s*)?\d+(?:(?:\s*,\s*et\s+|\s+et\s+|\s*,\s*|\/)\d+)*(?:er|ème|eme|e|°)?(?![a-z])/gi;

// The text as it goes on the cylinder: accents dropped, W as VV, numbers by the convention, and the stops
// that are asked for ("dans la pratique … on ne chiffre guère que le point").
export function encodeText(text, { stops = "." } = {}) {
  let t = text.replace(/\r/g, "").replace(/[’‘]/g, "'");
  t = t.replace(/\.\s*\n\s*\n?/g, " ¶ ");                                       // "point à la ligne"
  t = t.replace(NUM, m => ` ${number(m.toLowerCase())} `);
  t = plain(t);
  let out = "", numbers = 0;
  for (const tok of t.split(/(\s+|kk[a-q]+kk|¶)/)) {
    if (!tok) continue;
    if (/^kk[a-q]+kk$/.test(tok)) { out += tok; numbers++; continue; }
    if (tok === "¶") { out += stops.includes(".") ? "kaik" : ""; continue; }
    for (const c of tok) {
      if (c === "w") out += "vv";
      else if (B25.includes(c)) out += c;
      else if (PUNCT[c] && stops.includes(c)) out += `k${PUNCT[c]}k`;
    }
  }
  return { letters: out, numbers };
}

// Back again, for the text read off the cylinder.
const FROM_DIGIT = "abcdefghij";
export function decodeText(letters) {
  const num = s => s.replace(/[a-j]/g, c => FROM_DIGIT.indexOf(c)).replace(/l/g, "/").replace(/o/g, ", ").replace(/q/g, " et ")
    .replace(/^p/, "n° ").replace(/n$/, "er").replace(/m$/, "e");
  const stop = { a: ".", b: ",", c: ";", d: ":", e: "'", f: "!", g: "?", h: "-", j: "()", ai: ".¶" };
  return letters
    .replace(/kk([a-q]+)kk/g, (_, s) => ` ${num(s)} `)
    .replace(/k(ai|[a-j])k/g, (_, s) => `${stop[s]} `);
}
