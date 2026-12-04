// Arca musarithmica — mockup engine (Syntagma I, Pinax I–XI: prose and the ten metres, simple style).
// Pure functions, no DOM: runs in the browser and under `node --test`.
import { PINAKES } from "./data/tables.js";
import { TONES, LEGAL_TONES, RANGES, ERRATA, PINAX_INFO } from "./data/meta.js";

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export const VOICES = ["C", "A", "T", "B"];
export const VOICE_NAMES = { C: "Cantus", A: "Altus", T: "Tenor", B: "Bassus" };
export const PPQ = 480; // MIDI ticks per quarter; a minim is written as a quarter note
// Tactus = one semibreve in C (60 per minute); proportions make 3 semibreves (¢3) or 3 minims (C3) per tactus.
export const MENSURAE = {
  duple:       { sign: "C",  qpm: 120, ts: [2, 2], la: "tempus imperfectum" },
  tripleMajor: { sign: "¢3", qpm: 360, ts: [3, 2], la: "proportio tripla (maior)" },
  tripleMinor: { sign: "C3", qpm: 180, ts: [3, 4], la: "proportio tripla (minor)" },
};
const LETTERS = "cdefgab";
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const BASE_TICKS = { Sf: 60, Fs: 120, Sm: 240, Mn: 480, Sb: 960, Br: 1920 }; // Sf (semifusa) occurs only in Syntagma II
const mod = (a, n) => ((a % n) + n) % n;

/* ------------------------------------------------------------------ text */

// Metres of Syntagma I and their rods. penult: what the metre requires of the penultimate syllable.
export const METRA = {
  prosa:          { la: "Oratio soluta (prosa)", pinax: null },
  adonium:        { la: "Adonium",                pinax: "IIIa" },
  dactylicum:     { la: "Dactylicum",             pinax: "IIIb" },
  euripidaeum:    { la: "Iambicum Euripidaeum",   pinax: "IV",   penult: "long" },
  anacreonticum:  { la: "Anacreonticum",          pinax: "V",    penult: "long" },
  archilochicum:  { la: "Iambicum Archilochicum", pinax: "VI",   penult: "short" },
  enneasyllabum:  { la: "Enneasyllabum",          pinax: "VII",  penult: "long" },
  decasyllabum:   { la: "Decasyllabum",           pinax: "VIII", penult: "short" },
  phalaecium:     { la: "Phalaecium hendecasyllabum", pinax: "IX", penult: "long" },
  sapphicum:      { la: "Sapphicum",              pinax: "X" },
  dodecasyllabum: { la: "Dodecasyllabum",         pinax: "XI",   penult: "short" },
};
export const metrumAvailable = m => m === "prosa" ? !!(PINAKES.I && PINAKES.II) : !!PINAKES[METRA[m]?.pinax];

// One line = one phrase (prose) or one verse (poetry). Syllables separated by "-", a backtick
// before a long (stressed) syllable. A blank line separates strophes.
export function parseLine(line) {
  const syllables = [];
  for (const word of line.trim().split(/\s+/).filter(Boolean)) {
    word.split("-").filter(s => s.replace(/`/g, "").length).forEach((s, i) => {
      syllables.push({ text: s.replace(/`/g, ""), long: s.includes("`"), wordStart: i === 0 });
    });
  }
  const n = syllables.length;
  return { raw: line, syllables, n, penultLong: n >= 2 ? syllables[n - 2].long : false };
}

// Prose rule (MU II, Pinax I and II): long penultimate → Pinax I, short → Pinax II; column = syllables − 2.
export const choosePinax = phrase => (phrase.penultLong ? "I" : "II");
export const chooseColumn = phrase => phrase.n - 2;

// Poetry rule: the metre gives the rod; the place of the verse in its strophe gives the column
// (columns "Stropha I–IV" used in turn).
export function assignRod(ph, metrum = "prosa") {
  delete ph.error; delete ph.pinax; delete ph.col; delete ph.penultWarn;
  if (metrum === "prosa") {
    if (ph.n < 2) ph.error = "short";
    else if (ph.n > 6) ph.error = "long";
    else { ph.pinax = choosePinax(ph); ph.col = chooseColumn(ph); }
    return ph;
  }
  const M = METRA[metrum], cols = PINAKES[M.pinax];
  ph.pinax = M.pinax; ph.col = ph.line % cols.length;
  const expected = cols[ph.col].syllables;
  if (ph.n !== expected) { ph.error = "count"; ph.expected = expected; }
  else if (M.penult && (M.penult === "long") !== ph.penultLong) ph.penultWarn = M.penult;
  return ph;
}
export function parseText(text, metrum = "prosa") {
  const out = [];
  let stanza = 0, line = 0;
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim()) { if (line) { stanza++; line = 0; } continue; }
    const ph = parseLine(raw);
    ph.stanza = stanza; ph.line = line++;
    out.push(assignRod(ph, metrum));
  }
  return out;
}

/* ------------------------------------------------------------------ tables */

export const parseVperm = s => s.split(" ").map(row => [...row].map(Number));
export function parseValue(tok) {
  const m = /^(Br|Sb|Mn|Sm|Fs|Sf)(D?)(R?)$/.exec(tok);
  if (!m) throw new Error(`unknown mensural value ${tok}`);
  return { tok, base: m[1], dotted: !!m[2], rest: !!m[3], ticks: BASE_TICKS[m[1]] * (m[2] ? 1.5 : 1) };
}
export const parseRperm = s => s.split(" ").map(parseValue);

// Mensural perfection in the triple proportions. The tables print e.g. "Br Sb Br Sb Br Br" in ¢3:
// a breve is perfect (3 semibreves) unless a run of smaller values next to it leaves one over.
// Level: the perfectible value P (Br in ¢3, Sb in C3) and its unit u (Sb, Mn). Runs of smaller values
// between P's are taken left to right: a run of length ≡ 1 (mod 3) imperfects the P before it
// (a parte post) or, if that one is taken or absent, the P after it (a parte ante); a run of length
// ≡ 2 ending in a plain u before a P alters that u (doubles it). Every other P is perfect
// (similis ante similem perfecta). Undotted P only, rests included; dotted P and larger values
// stay as written. Duple: values as written.
export const PERFECTIO = { tripleMajor: { P: "Br", u: BASE_TICKS.Sb }, tripleMinor: { P: "Sb", u: BASE_TICKS.Mn } };
export function mensurate(vals, mensura) {
  const out = vals.map(v => ({ ...v, perf: null }));
  const L = PERFECTIO[mensura];
  if (!L) return out;
  const big = BASE_TICKS[L.P], small = v => BASE_TICKS[v.base] < big;
  const isP = i => i >= 0 && i < out.length && out[i].base === L.P && !out[i].dotted;
  const runs = [];
  for (let i = 0; i < out.length; i++) {
    if (!small(out[i])) continue;
    let j = i, len = 0;
    while (j < out.length && small(out[j])) len += out[j++].ticks / L.u;
    runs.push({ left: i - 1, right: j < out.length ? j : -1, last: j - 1, len });
    i = j - 1;
  }
  const free = i => isP(i) && !out[i].perf;
  for (const r of runs) {
    if (r.len % 3 === 1) {
      if (free(r.left)) { out[r.left].ticks = 2 * L.u; out[r.left].perf = "post"; }
      else if (free(r.right)) { out[r.right].ticks = 2 * L.u; out[r.right].perf = "ante"; }
    } else if (r.len % 3 === 2 && r.right >= 0) {
      const v = out[r.last];
      if (!v.dotted && !v.rest && v.ticks === L.u) { v.ticks = 2 * L.u; v.perf = "altera"; }
    }
  }
  out.forEach((v, i) => { if (isP(i) && !v.perf) { v.ticks = 3 * L.u; v.perf = "perfecta"; } });
  return out;
}

export function errataFor(pinax, col, perm) {
  return ERRATA.filter(e => e.voice && e.pinax === pinax && e.col === col && e.perm === perm);
}
// A permutation too damaged in the print to emend (e.g. a bass from another setting): kept for viewing
// and hand choice, left out of the lot when the tables are emended.
export const isCorrupt = (pinax, col, perm) => ERRATA.some(e => e.corrupt && e.pinax === pinax && e.col === col && e.perm === perm);
// Rhythm rows: an erratum replaces the whole printed row (e.g. a missing dot, a black note for a white one).
export function getRperm(pinax, col, mensura, row, emend = true) {
  const print = PINAKES[pinax][col].rperms[mensura][row];
  const errata = ERRATA.filter(e => e.mensura === mensura && e.pinax === pinax && e.col === col && e.row === row);
  return { print, text: emend && errata.length ? errata[0].emend : print, errata };
}
// Digits of one voice permutation; with emend = true the probable misprints are corrected.
export function getVperm(pinax, col, perm, emend = true) {
  const print = parseVperm(PINAKES[pinax][col].vperms[perm]);
  const digits = print.map(r => r.slice());
  const errata = errataFor(pinax, col, perm);
  if (emend) for (const e of errata) digits[VOICES.indexOf(e.voice)][e.pos] = e.emend;
  return { print, digits, errata };
}

/* ------------------------------------------------------------------ consonance */

// Simple style is note against note: every sonority must be a triad (root, third, fifth — any
// inversion, doublings allowed), except a syncopatio: one voice holds its note from the previous
// sonority (prepared) and then falls by a step (resolved, possibly after being held longer), the other
// voices forming a triad.
// Degrees are counted in the tone, so the test holds in every tone.
export function isTriad(digits) {
  const set = new Set(digits.map(d => mod(d - 1, 7)));
  for (let r = 0; r < 7; r++) {
    const ok = [r, r + 2, r + 4].map(x => x % 7);
    if ([...set].every(d => ok.includes(d))) return true;
  }
  return false;
}
const deg = d => mod(d - 1, 7);
export function classifySonority(digits, i) {
  const col = digits.map(r => r[i]);
  if (isTriad(col)) return { ok: true, kind: "trias" };
  for (let v = 0; v < col.length; v++) {
    const rest = col.filter((_, k) => k !== v), row = digits[v];
    const prepared = i > 0 && deg(row[i - 1]) === deg(row[i]);
    let j = i + 1; // the held note may last over a further syllable before it resolves
    while (j < row.length && deg(row[j]) === deg(row[i])) j++;
    const resolved = j < row.length && deg(row[j]) === mod(deg(row[i]) - 1, 7);
    if (isTriad(rest) && prepared && resolved) return { ok: true, kind: "syncopatio", voice: VOICES[v] };
  }
  // Figures of the faster rhythms: a dissonant note reached and left by step — in one direction
  // (transitus, passing note) or back again (cambiata, neighbour note) — while the other three voices
  // sound a complete triad.
  for (let v = 0; v < col.length; v++) {
    const rest = col.filter((_, k) => k !== v), row = digits[v];
    if (i === 0 || i + 1 >= row.length || !isTriad(rest) || new Set(rest.map(deg)).size < 3) continue;
    const a = row[i] - row[i - 1], b = row[i + 1] - row[i];
    if (Math.abs(a) === 1 && Math.abs(b) === 1) return { ok: true, kind: a === b ? "transitus" : "cambiata", voice: VOICES[v] };
  }
  return { ok: false, kind: "dissonantia" };
}
export function checkPerm(digits) {
  const out = [];
  for (let i = 0; i < digits[0].length; i++) {
    if (!classifySonority(digits, i).ok) out.push({ pos: i, digits: digits.map(r => r[i]) });
  }
  return out;
}
export function examineTables(emend = false) {
  const found = [];
  for (const pinax of Object.keys(PINAKES)) {
    PINAKES[pinax].forEach((C, col) => C.vperms.forEach((_, perm) => {
      if (emend && isCorrupt(pinax, col, perm)) return;
      for (const d of checkPerm(getVperm(pinax, col, perm, emend).digits)) found.push({ pinax, col, perm, ...d });
    }));
  }
  return found;
}

/* ------------------------------------------------------------------ pitch */

export const stepOf = ([letter, oct]) => LETTERS.indexOf(letter) + 7 * oct;
export const letterOf = step => LETTERS[mod(step, 7)];
export const octaveOf = step => Math.floor(step / 7);
export const accOf = name => ({ b: -1, "#": 1 })[name.slice(1)] ?? 0;
export const midiOf = (step, acc = 0) => 12 * (octaveOf(step) + 1) + SEMI[mod(step, 7)] + acc;
export function pitchName(step, acc = 0) {
  const L = letterOf(step);
  return L + (acc < 0 ? "♭" : acc > 0 ? "♯" : "") + octaveOf(step);
}
export const tone = n => TONES[n - 1];
// Diatonic pitch class (0 = c … 6 = b) of a digit in a tone.
export const digitClass = (toneN, digit) => mod(LETTERS.indexOf(tone(toneN).scale[0][0].toLowerCase()) + digit - 1, 7);
export const tableName = (toneN, digit) => tone(toneN).scale[mod(digit - 1, 7)];
export const signatureAcc = (toneN, letter) => (tone(toneN).system === "mollis" && letter === "b" ? -1 : 0);

export function rangeSteps(clefs, voice) {
  const [lo, hi] = RANGES[clefs][voice];
  return [stepOf(lo), stepOf(hi)];
}
function candidates(pc, lo, hi) {
  const out = [];
  for (let s = pc; s <= hi + 7; s += 7) if (s >= lo - 7) out.push(s);
  return out;
}
const outside = (s, lo, hi) => Math.max(0, lo - s, s - hi);

// Range policies — Kircher gives clef ranges but no complete rule for octave placement (gap G2).
//  proximus: note by note, the octave nearest to the previous note (first note: nearest the middle of the range).
//  optimus:  the whole line at once (dynamic programming): few large leaps, no leaps over a sixth except
//            the octave, stay inside the range, keep near the middle of the range.
export function placeVoice(classes, [lo, hi], policy = "optimus") {
  const mid = (lo + hi) / 2;
  if (policy === "proximus") {
    let prev = mid;
    return classes.map(pc => {
      let best = null, cost = Infinity;
      for (const s of candidates(pc, lo, hi)) {
        const c = Math.abs(s - prev) + 10 * outside(s, lo, hi);
        if (c < cost) { cost = c; best = s; }
      }
      return (prev = best);
    });
  }
  const leapCost = d => d + (d > 3 ? 2 * (d - 3) : 0) + (d > 5 && d !== 7 ? 12 : 0);
  const C = classes.map(pc => candidates(pc, lo, hi));
  const local = s => 10 * outside(s, lo, hi) + 0.25 * Math.abs(s - mid);
  let cost = C[0].map(local), back = [];
  for (let i = 1; i < C.length; i++) {
    const nc = [], nb = [];
    for (const s of C[i]) {
      let best = Infinity, arg = 0;
      C[i - 1].forEach((p, j) => { const c = cost[j] + leapCost(Math.abs(s - p)); if (c < best) { best = c; arg = j; } });
      nc.push(best + local(s)); nb.push(arg);
    }
    cost = nc; back.push(nb);
  }
  if (!C.length) return [];
  let j = cost.indexOf(Math.min(...cost));
  const out = [C[C.length - 1][j]];
  for (let i = C.length - 1; i > 0; i--) { j = back[i - 1][j]; out.unshift(C[i - 1][j]); }
  return out;
}

/* ------------------------------------------------------------------ random */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ compose */

export const phraseText = p => p.syllables.map((s, i) => (i ? (s.wordStart ? " " : "-") : "") + s.text).join("");
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

/**
 * compose({ text, tone, mensura }, opts, seed) → { phrases, voices, errors, warnings, trace, ... }
 * opts: range "optimus"|"proximus", clefs "naturalis"|"metabolicus", emend (bool), ficta (bool),
 *       choices[i] = { v, r } to choose permutations by hand (Kircher's own procedure) instead of by lot.
 */
export function compose(input, opts = {}, seed = 1650) {
  const o = { range: "optimus", clefs: "naturalis", emend: true, ficta: true, choices: [], ...opts };
  const toneN = input.tone ?? 1, asked = input.mensura ?? "duple";
  if (!MENSURAE[asked]) throw new Error(`unknown mensura ${asked}`);
  const metrum = input.metrum ?? "prosa";
  if (!METRA[metrum]) throw new Error(`unknown metrum ${metrum}`);
  const parsed = input.phrases ?? parseText(input.text ?? "", metrum);
  const rng = mulberry32(seed);
  const phrases = [], errors = [], warnings = [];
  // One mensuration for the whole piece; a rod without rows for it (Pinax IX has no C3) falls back to duple.
  const lacking = [...new Set(parsed.filter(p => !p.error && !PINAKES[p.pinax][p.col].rperms[asked]?.length).map(p => p.pinax))];
  const mensura = lacking.length ? "duple" : asked;
  if (lacking.length) warnings.push({ kind: "mensura", pinax: lacking.join(", "), mensura: asked });

  parsed.forEach((ph, i) => {
    const u1 = rng(), u2 = rng(); // always two draws per line: other lines keep their lot when one changes
    if (ph.error) { errors.push({ phrase: i, kind: ph.error, n: ph.n, ...(ph.expected ? { expected: ph.expected } : {}) }); return; }
    if (ph.penultWarn) warnings.push({ kind: "penult", phrase: i, expected: ph.penultWarn });
    const { pinax, col } = ph, C = PINAKES[pinax][col];
    const rlist = C.rperms[mensura];
    const ch = o.choices[i] ?? {};
    const lot = C.vperms.map((_, k) => k).filter(k => !(o.emend && isCorrupt(pinax, col, k)));
    const v = ch.v != null && ch.v < C.vperms.length ? ch.v : lot[Math.floor(u1 * lot.length)];
    const r = ch.r != null && ch.r < rlist.length ? ch.r : Math.floor(u2 * rlist.length);
    const { print, digits, errata } = getVperm(pinax, col, v, o.emend);
    const R = getRperm(pinax, col, mensura, r, o.emend);
    phrases.push({
      index: i, line: ph.raw, syllables: ph.syllables, n: ph.n, penultLong: ph.penultLong,
      stanza: ph.stanza, lineInStanza: ph.line,
      pinax, col, v, r, manualV: ch.v != null, manualR: ch.r != null,
      print, digits, errata, rperm: mensurate(parseRperm(R.text), mensura), rpermText: R.text, rpermPrint: R.print, rerrata: R.errata,
      dissonances: checkPerm(digits),
      sonorities: digits[0].map((_, k) => classifySonority(digits, k)),
    });
  });
  for (const pinax of new Set(phrases.map(p => p.pinax)))
    if (!LEGAL_TONES[pinax].includes(toneN)) warnings.push({ kind: "tone", pinax, tone: toneN });

  // Octave placement over the whole piece, voice by voice.
  const voices = {};
  for (const [vi, V] of VOICES.entries()) {
    const range = rangeSteps(o.clefs, V);
    const seq = phrases.flatMap(p => p.digits[vi]);
    const steps = placeVoice(seq.map(d => digitClass(toneN, d)), range, o.range);
    let k = 0, t = 0;
    const notes = [];
    for (const p of phrases) {
      let syl = 0;
      for (const val of p.rperm) {
        if (val.rest) { notes.push({ phrase: p.index, rest: true, value: val, start: t, ticks: val.ticks }); t += val.ticks; continue; }
        const digit = p.digits[vi][syl], step = steps[k++];
        const letter = letterOf(step), tAcc = accOf(tableName(toneN, digit)), sAcc = signatureAcc(toneN, letter);
        const acc = o.ficta ? tAcc : sAcc;
        notes.push({
          phrase: p.index, syl, text: p.syllables[syl].text, digit, step, acc,
          ficta: tAcc !== sAcc ? tAcc : null, midi: midiOf(step, acc), value: val, start: t, ticks: val.ticks,
          out: outside(step, ...range), printDigit: p.print[vi][syl],
        });
        syl++; t += val.ticks;
      }
    }
    voices[V] = { range, notes };
  }
  const totalTicks = Math.max(0, ...VOICES.map(V => voices[V].notes.reduce((s, n) => s + n.ticks, 0)));
  const score = { tone: toneN, mensura, askedMensura: asked, metrum, opts: o, seed, phrases, voices, totalTicks, errors, warnings };
  score.trace = buildTrace(score);
  return score;
}

/* ------------------------------------------------------------------ trace (cs / en) */

function buildTrace(S) {
  const T = tone(S.tone), P = S.phrases, o = S.opts, out = [];
  const add = (head, cs, en, src) => out.push({ head, cs, en, src });
  const each = f => P.map(f).join("; ");
  add("Textus",
    each(p => `„${esc(phraseText(p))}“: ${p.n} ${plural(p.n, "slabika", "slabiky", "slabik")}, předposlední <i>${esc(p.syllables[p.n - 2].text)}</i> ${p.penultLong ? "dlouhá" : "krátká"}`) || "—",
    each(p => `“${esc(phraseText(p))}”: ${p.n} syllables, penultimate <i>${esc(p.syllables[p.n - 2].text)}</i> ${p.penultLong ? "long" : "short"}`) || "—",
    "MU II, l. VIII, Syntagma I");
  const pages = [...new Set(P.map(p => PINAX_INFO[p.pinax]?.page))].filter(Boolean).map(x => `p. ${x}`).join(", ");
  if (S.metrum === "prosa") {
    add("Metrum → Pinax",
      `Próza (oratio soluta): ${each(p => `${p.penultLong ? "dlouhá" : "krátká"} předposlední → Pinax ${p.pinax}`)}.`,
      `Prose (oratio soluta): ${each(p => `${p.penultLong ? "long" : "short"} penultimate → Pinax ${p.pinax}`)}.`,
      `MU II, ${pages || "pp. 60–61"}`);
    add("Columna",
      `Sloupec podle počtu slabik: ${each(p => `${p.n} → col. ${ROMAN[p.col]}`)}.`,
      `Column by syllable count: ${each(p => `${p.n} → col. ${ROMAN[p.col]}`)}.`,
      `MU II, ${pages || "pp. 60–61"}`);
  } else {
    const M = METRA[S.metrum], pin = M.pinax;
    const pw = S.warnings.filter(w => w.kind === "penult").length;
    add("Metrum → Pinax",
      `Metrum ${M.la} → Pinax ${pin} (${PINAX_INFO[pin]?.la ?? ""}).${M.penult ? ` Metrum žádá ${M.penult === "long" ? "dlouhou" : "krátkou"} předposlední slabiku${pw ? ` — ${pw}× neodpovídá vyznačení v textu` : ""}.` : ""}`,
      `Metre ${M.la} → Pinax ${pin} (${PINAX_INFO[pin]?.la ?? ""}).${M.penult ? ` The metre requires a ${M.penult} penultimate${pw ? ` — ${pw} line(s) do not match the marking` : ""}.` : ""}`,
      `MU II, ${pages}`);
    add("Columna",
      `Sloupec = pořadí verše ve sloce (Stropha I–IV): ${each(p => `${p.stanza + 1}. sloka, ${p.lineInStanza + 1}. verš → Stropha ${ROMAN[p.col]}`)}.`,
      `Column = place of the verse in its strophe (Stropha I–IV): ${each(p => `strophe ${p.stanza + 1}, line ${p.lineInStanza + 1} → Stropha ${ROMAN[p.col]}`)}.`,
      `MU II, ${pages}; Kircher's rule for quatrains`);
  }
  add("Permutatio vocum",
    `${each(p => `Pinax ${p.pinax}/${ROMAN[p.col]}: řádek ${p.v} ${p.manualV ? "(zvolen rukou)" : "(los)"}`)}. Kircher volbu nepředepisuje; los ${hex(S.seed)}.`,
    `${each(p => `Pinax ${p.pinax}/${ROMAN[p.col]}: row ${p.v} ${p.manualV ? "(chosen by hand)" : "(by lot)"}`)}. Kircher prescribes no rule; lot ${hex(S.seed)}.`,
    "Gap G1 — Kircher leaves the choice to the user");
  const mw = S.warnings.some(w => w.kind === "mensura");
  const PF = { perfecta: ["perfektní", "perfect"], post: ["imperfektní (a parte post)", "imperfect (a parte post)"],
    ante: ["imperfektní (a parte ante)", "imperfect (a parte ante)"], altera: ["alterovaná", "altered"] };
  const perfList = (p, li) => p.rperm.map((v, k) => v.perf && v.perf !== "perfecta" ? `${k + 1}. ${v.tok} ${PF[v.perf][li]}` : null).filter(Boolean).join(", ");
  const perfN = P.some(p => p.rperm.some(v => v.perf));
  add("Permutatio rhythmica",
    `Menzura ${MENSURAE[S.mensura].sign} (${MENSURAE[S.mensura].la}): ${each(p => `řada ${p.r} = ${p.rpermText}`)} — všechny hlasy stejně (stylus simplex). Pauza nenese slabiku.${mw ? " Tato tyč nemá řady pro zvolenou menzuru — použita dvoudobá." : ""}`,
    `Mensuration ${MENSURAE[S.mensura].sign} (${MENSURAE[S.mensura].la}): ${each(p => `row ${p.r} = ${p.rpermText}`)} — all voices alike (simple style). Rests carry no syllable.${mw ? " This rod has no rows for the chosen mensuration — duple used." : ""}`,
    `MU II, ${pages}, lower part of each column`);
  if (perfN) {
    const L = PERFECTIO[S.mensura];
    add("Perfectio",
      `V trojdobé menzuře je ${L.P === "Br" ? "brevis" : "semibrevis"} sama o sobě perfektní (= 3 ${L.P === "Br" ? "semibreves" : "minimae"}); sousední menší hodnota, která zbývá z trojice, ji imperfikuje, dvě zbývající alterují druhou. Tisk proto píše jen „${L.P} ${L.P}“ tam, kde se zpívá trojdobě. ${each(p => `${p.pinax}/${ROMAN[p.col]} R ${p.r}: ${perfList(p, 0) || "vše perfektní"}`)}.`,
      `In triple mensuration the ${L.P === "Br" ? "breve" : "semibreve"} is perfect by itself (= 3 ${L.P === "Br" ? "semibreves" : "minims"}); a neighbouring smaller value left over from a group of three imperfects it, two left over alter the second. So the print writes plain “${L.P} ${L.P}” where the music is in threes. ${each(p => `${p.pinax}/${ROMAN[p.col]} R ${p.r}: ${perfList(p, 1) || "all perfect"}`)}.`,
      "Rules of mensural notation (Franco, Tinctoris); not stated by Kircher, implied by the tables");
  }
  const legal = S.warnings.some(w => w.kind === "tone");
  add("Tonus",
    `Tonus ${ROMAN[S.tone - 1]} ${T.name} (${T.system}): ${T.scale.map((n, i) => `${i + 1}=${n.replace("b", "♭").replace("#", "♯")}`).join(", ")}. Afekt podle Kirchera: <i>${T.la}</i> — ${T.cs}.${legal ? " <b>Pozor: tento tón Kircher pro zvolenou tyč nepovoluje.</b>" : ""}`,
    `Tone ${ROMAN[S.tone - 1]} ${T.name} (${T.system}): ${T.scale.map((n, i) => `${i + 1}=${n.replace("b", "♭").replace("#", "♯")}`).join(", ")}. Kircher's affect: <i>${T.la}</i> — ${T.en}.${legal ? " <b>Warning: Kircher does not allow this tone for the chosen rod.</b>" : ""}`,
    "Iconismus XIV (lid of the ark); the p. 51 table conflicts and is not used");
  const outN = VOICES.reduce((s, V) => s + S.voices[V].notes.filter(n => n.out).length, 0);
  const rng = VOICES.map(V => `${V} ${S.voices[V].range.map(s => pitchName(s)).join("–")}`).join(", ");
  add("Ambitus",
    `Klíče ${o.clefs === "naturalis" ? "přirozené C1/C3/C4/F4" : "transponované (metabolicus) G2/C2/C3/F3"}: ${rng}. Oktávy: ${o.range === "optimus" ? "optimus — celá linka najednou, bez skoků nad sextu kromě oktávy" : "proximus — nejbližší oktáva k předchozímu tónu"}. Mimo rozsah: ${outN}.`,
    `Clefs ${o.clefs === "naturalis" ? "natural C1/C3/C4/F4" : "transposed (metabolicus) G2/C2/C3/F3"}: ${rng}. Octaves: ${o.range === "optimus" ? "optimus — whole line at once, no leap over a sixth except the octave" : "proximus — nearest octave to the previous note"}. Out of range: ${outN}.`,
    "Iconismus XIV, Scala musica (front of the ark); octave rule is gap G2");
  const fN = VOICES.reduce((s, V) => s + S.voices[V].notes.filter(n => n.ficta != null).length, 0);
  add("Musica ficta",
    `${fN} ${plural(fN, "tón", "tóny", "tónů")} s posuvkou z tabulky tónu mimo předznamenání — ${o.ficta ? "zahrány, nad osnovou vyznačeny" : "vypnuto: hraje se podle předznamenání"}.`,
    `${fN} note(s) with an accidental from the tone table outside the signature — ${o.ficta ? "played, shown above the staff" : "off: played as the signature gives"}.`,
    "Tabula tonorum; Kircher gives no complete ficta rule (gap G3)");
  const er = P.flatMap(p => p.errata.map(e => ({ ...e, p })));
  const rer = P.flatMap(p => p.rerrata);
  const erT = (li) => [...er.map(e => `Pinax ${e.pinax}/${ROMAN[e.col]} perm. ${e.perm} ${e.voice}: ${li ? "print" : "tisk"} ${e.print} → ${e.emend}`),
    ...rer.map(e => `Pinax ${e.pinax}/${ROMAN[e.col]} ${MENSURAE[e.mensura].sign} ${li ? "row" : "řada"} ${e.row}: „${e.print}“ → „${e.emend}“`)].join("; ");
  const anyEr = er.length + rer.length;
  add("Errata",
    anyEr ? `${erT(0)} — ${o.emend ? "opraveno" : "ponechán tisk 1650"}.` : "Ve zvolených řádcích nejsou žádné tiskové chyby.",
    anyEr ? `${erT(1)} — ${o.emend ? "emended" : "1650 print kept"}.` : "The chosen rows contain no misprints.",
    "Gap G7 — errata layer from the consonance test");
  const dN = P.reduce((s, p) => s + p.dissonances.length, 0);
  const sN = P.reduce((s, p) => s + p.sonorities.filter(x => x.kind === "syncopatio").length, 0);
  const tN = P.reduce((s, p) => s + p.sonorities.filter(x => x.kind === "transitus" || x.kind === "cambiata").length, 0);
  add("Examen consonantiae",
    (dN ? `${dN} ${plural(dN, "souzvuk není", "souzvuky nejsou", "souzvuků není")} trojzvukem ani připraveným průtahem či průchodem — chyba sazby v tisku.` : "Všechny souzvuky jsou trojzvuky, jak prostý sloh žádá.") +
      (sN ? ` Průtahy (syncopatio): ${sN} — hlas drží tón a klesá o stupeň.` : "") +
      (tN ? ` Průchodné a střídavé tóny: ${tN} — hlas přichází i odchází krokem nad úplným trojzvukem ostatních.` : ""),
    (dN ? `${dN} sonorit${dN > 1 ? "ies are" : "y is"} neither a triad nor a prepared suspension or passing note — a setting error in the print.` : "Every sonority is a triad, as the simple style requires.") +
      (sN ? ` Suspensions (syncopatio): ${sN} — a voice holds its note and falls by a step.` : "") +
      (tN ? ` Passing and neighbour notes: ${tN} — a voice moves in and out by step over a full triad in the others.` : ""),
    "Test of the tables: triad; prepared suspension resolved down by step; passing or neighbour note by step");
  return out;
}
export const hex = n => "0x" + (n >>> 0).toString(16).toUpperCase().padStart(4, "0");

/* ------------------------------------------------------------------ MIDI (SMF format 1) */

const vlq = n => { const b = [n & 0x7f]; while ((n >>>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const utf8 = s => [...new TextEncoder().encode(s)];
const meta = (type, data) => [0xff, type, ...vlq(data.length), ...data];
function chunk(id, events) {
  // events: [{ t, bytes, order }] → delta-time encoded MTrk
  events.sort((a, b) => a.t - b.t || a.order - b.order);
  const body = []; let last = 0;
  for (const e of events) { body.push(...vlq(e.t - last), ...e.bytes); last = e.t; }
  body.push(...vlq(0), 0xff, 0x2f, 0x00);
  return [...utf8(id), ...u32(body.length), ...body];
}

export function toMidi(score, title = "Arca musarithmica") {
  const M = MENSURAE[score.mensura];
  const usq = Math.round(60e6 / M.qpm);
  const conductor = [
    { t: 0, order: 0, bytes: meta(0x03, utf8(title)) },
    { t: 0, order: 0, bytes: meta(0x01, utf8(`Kircher, Musurgia universalis (1650), Syntagma I; tonus ${ROMAN[score.tone - 1]}; mensura ${M.sign}; lot ${hex(score.seed)}`)) },
    { t: 0, order: 0, bytes: meta(0x51, [(usq >> 16) & 255, (usq >> 8) & 255, usq & 255]) },
    { t: 0, order: 0, bytes: meta(0x58, [M.ts[0], Math.log2(M.ts[1]), 24, 8]) },
    { t: 0, order: 0, bytes: meta(0x59, [tone(score.tone).system === "mollis" ? 0xff : 0, 0]) },
  ];
  const tracks = [chunk("MTrk", conductor)];
  VOICES.forEach((V, ch) => {
    const ev = [
      { t: 0, order: 0, bytes: meta(0x03, utf8(VOICE_NAMES[V])) },
      { t: 0, order: 0, bytes: [0xc0 | ch, 19] }, // GM 20 Church Organ
    ];
    for (const n of score.voices[V].notes) {
      if (n.rest) continue;
      ev.push({ t: n.start, order: 2, bytes: meta(0x05, utf8(n.text)) });
      ev.push({ t: n.start, order: 3, bytes: [0x90 | ch, n.midi, 80] });
      ev.push({ t: n.start + n.ticks, order: 1, bytes: [0x80 | ch, n.midi, 0] });
    }
    tracks.push(chunk("MTrk", ev));
  });
  const head = [...utf8("MThd"), ...u32(6), 0, 1, 0, tracks.length, (PPQ >> 8) & 255, PPQ & 255];
  return new Uint8Array([...head, ...tracks.flat()]);
}
