// Syntagma II — the florid style (stylus floridus et artificiosus), MU II pp. 103–121.
// Each permutation gives every voice its own digits AND its own rhythm: voices enter one after another,
// sing melismas, and have different numbers of notes. Duple time only. Pure functions, no DOM.
import { FLORIDI, FLORID_ERRATA } from "./data/florid.js";
import {
  VOICES, ROMAN, METRA, parseText, parseRperm, digitClass, tableName, accOf, signatureAcc, letterOf, midiOf,
  rangeSteps, placeVoice, mulberry32, phraseText, tone, hex, esc,
} from "./core.js";

// Metre → florid rod (Kircher's headings on pp. 103–121). Prose and the dodecasyllable have no florid rod.
export const METRA_FLORIDA = {
  adonium: "I", dactylicum: "I", euripidaeum: "II", anacreonticum: "III", archilochicum: "IV",
  enneasyllabum: "V", decasyllabum: "V", phalaecium: "VI", sapphicum: "VI",
};
export const floridAvailable = metrum => !!FLORIDI[METRA_FLORIDA[metrum]];
const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

const ALL_TONES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const colTones = c => (c.tones?.length ? c.tones : ALL_TONES);
/** Tones that at least one column of the rod allows (the header "Toni …" of each column). */
export const floridTones = pinax => [...new Set(FLORIDI[pinax].columns.flatMap(colTones))].sort((a, b) => a - b);

// The two groups of tones in the column headers of Syntagma II: V–VIII, XI, XII and I–IV, IX, X. Pinax IV prints
// Strophae I–II for the first group and III–IV for the second, so lines 3–4 of a quatrain are set in a second tone
// ("tonus B"). Kircher names no pairing; ours takes the tone in the same place of the other group (V↔I, VI↔II, …).
const GROUP_A = [5, 6, 7, 8, 11, 12], GROUP_B = [1, 2, 3, 4, 9, 10];
export const pairedTone = t => (GROUP_A.includes(t) ? GROUP_B[GROUP_A.indexOf(t)] : GROUP_A[GROUP_B.indexOf(t)] ?? t);

/** Column for a verse: the place of the line in its strophe, cycling through the rod's strophe columns (as in
 *  Syntagma I). The short last line of a Sapphic strophe (5 syllables) has no column in Pinax VI and is set from
 *  the Adonic rod, Pinax I — our rule, Kircher does not say which rod (MU II pp. 118–122). */
export function floridColumn(metrum, ph) {
  if (metrum === "sapphicum" && ph.line % 4 === 3) return { pinax: "I", col: 0 };
  const pinax = METRA_FLORIDA[metrum], n = FLORIDI[pinax].columns.length;
  return { pinax, col: ph.line % n };
}

/** Tone of one phrase: the chosen tone if its column allows it (or if no column of the rod does — then a warning);
 *  otherwise the second tone (toneB), or the first tone its column allows. A borrowed rod always follows its headers. */
export function phraseTone(pinax, col, toneN, toneB = pairedTone(toneN), borrowed = false) {
  const ok = colTones(FLORIDI[pinax].columns[col]);
  if (ok.includes(toneN) || (!borrowed && !floridTones(pinax).includes(toneN))) return toneN;
  return ok.includes(toneB) ? toneB : ok[0];
}

/** Digits (4 arrays) and rhythms (4 parsed rows) of one florid permutation, with errata applied if emend. */
export function getFloridPerm(pinax, col, perm, emend = true) {
  const P = FLORIDI[pinax].columns[col].perms[perm];
  const errata = FLORID_ERRATA.filter(e => e.pinax === pinax && e.col === col && e.perm === perm);
  const print = P.v.map(r => [...r].map(Number)), digits = print.map(r => r.slice());
  // (an emended digit row may differ in length from the print, so print digits are looked up by position only)
  const rtext = P.r.slice();
  // A misprint that leaves a voice with more digits than notes (or fewer) cannot be sung as printed:
  // such errata are applied even to the 1650 edition.
  const unsingable = vi => P.r[vi].split(" ").filter(t => !t.endsWith("R")).length !== P.v[vi].length;
  for (const e of errata) {
    const vi = VOICES.indexOf(e.voice);
    if (e.corrupt || !(emend || unsingable(vi))) continue;
    if (e.rhythm) rtext[vi] = e.emend;
    else if (e.digits) digits[vi] = [...e.emend].map(Number);
    else digits[vi][e.pos] = Number(e.emend);
  }
  const rhythms = rtext.map(parseRperm);
  const singable = rhythms.every((r, vi) => r.filter(x => !x.rest).length === digits[vi].length);
  return { print, digits, rtext, rhythms, errata, singable };
}

/** Underlay of one phrase in one voice. policy "syllabatim": one syllable per note from the start, the last
 *  syllable on the last note, the notes between them a melisma on the penultimate syllable; "incipit": the
 *  whole line under the first note, as Kircher prints his paradigms. Returns [{ syl, text } | null] per note. */
export function underlay(syllables, nNotes, policy = "syllabatim") {
  const out = Array(nNotes).fill(null);
  if (!nNotes) return out;
  const n = syllables.length;
  if (policy === "incipit" || nNotes < n) {
    out[0] = { syl: null, text: syllables.map((s, i) => (i ? (s.wordStart ? " " : "-") : "") + s.text).join(""), incipit: true };
    return out;
  }
  for (let i = 0; i < n - 1; i++) out[i] = { syl: i, text: syllables[i].text };
  out[nNotes - 1] = { syl: n - 1, text: syllables[n - 1].text };
  return out;
}

/**
 * compose in florid style. input: { text | phrases, metrum, tone }; opts as in core.compose plus
 * underlay "syllabatim" | "incipit". Returns a score of the same shape as core.compose (style "floridus").
 */
export function composeFloridus(input, opts = {}, seed = 1650) {
  const o = { range: "optimus", clefs: "naturalis", emend: true, ficta: true, choices: [], underlay: "syllabatim", ...opts };
  const toneN = input.tone ?? 1, metrum = input.metrum ?? "prosa";
  const errors = [], warnings = [], phrases = [];
  if (input.mensura && input.mensura !== "duple") warnings.push({ kind: "mensura", pinax: "Syntagma II", mensura: input.mensura });
  if (!floridAvailable(metrum)) {
    errors.push({ phrase: -1, kind: "nofloridus", metrum });
    return finish({ tone: toneN, mensura: "duple", askedMensura: input.mensura ?? "duple", metrum, style: "floridus", opts: o, seed, phrases, voices: Object.fromEntries(VOICES.map(V => [V, { range: rangeSteps(o.clefs, V), notes: [] }])), totalTicks: 0, errors, warnings });
  }
  const parsed = input.phrases ?? parseText(input.text ?? "", metrum);
  const rng = mulberry32(seed);
  parsed.forEach((ph, i) => {
    const u1 = rng(); rng(); // two draws per line, as in simple style, so lots stay comparable
    if (ph.error) { errors.push({ phrase: i, kind: ph.error, n: ph.n, ...(ph.expected ? { expected: ph.expected } : {}) }); return; }
    const { pinax, col } = floridColumn(metrum, ph), C = FLORIDI[pinax].columns[col];
    const ch = o.choices[i] ?? {};
    // Corrupt permutations (and any that cannot be sung: digits ≠ notes) are left out of the lot and of hand choice.
    const lot = C.perms.map((_, k) => k).filter(k => getFloridPerm(pinax, col, k, o.emend).singable &&
      !(o.emend && FLORID_ERRATA.some(e => e.corrupt && e.pinax === pinax && e.col === col && e.perm === k)));
    const v = ch.v != null && lot.includes(ch.v) ? ch.v : lot[Math.floor(u1 * lot.length)];
    const P = getFloridPerm(pinax, col, v, o.emend);
    phrases.push({
      index: i, line: ph.raw, syllables: ph.syllables, n: ph.n, stanza: ph.stanza, lineInStanza: ph.line,
      pinax, col, v, manualV: ch.v != null, r: null, print: P.print, digits: P.digits, rtext: P.rtext, rhythms: P.rhythms,
      errata: P.errata, style: "floridus", borrowed: pinax !== METRA_FLORIDA[metrum],
      tone: phraseTone(pinax, col, toneN, o.toneB ?? pairedTone(toneN), pinax !== METRA_FLORIDA[metrum]),
    });
  });
  // The chosen tone must be one that the rod's column headers allow (the lines in a second tone are fine).
  for (const pinax of new Set(phrases.filter(p => !p.borrowed).map(p => p.pinax)))
    if (!floridTones(pinax).includes(toneN)) warnings.push({ kind: "tone", pinax: `${pinax} (floridus)`, tone: toneN });

  // Phrases follow one another; each phrase lasts as long as its longest voice (they are equal in the print).
  const voices = {};
  const starts = [];
  let t0 = 0;
  for (const p of phrases) { starts.push(t0); t0 += Math.max(...p.rhythms.map(r => r.reduce((s, x) => s + x.ticks, 0))); }
  for (const [vi, V] of VOICES.entries()) {
    const range = rangeSteps(o.clefs, V);
    const seq = phrases.flatMap(p => p.digits[vi].map(d => digitClass(p.tone, d)));
    const steps = placeVoice(seq, range, o.range);
    let k = 0;
    const notes = [];
    phrases.forEach((p, pi) => {
      let t = starts[pi], d = 0;
      const sung = p.rhythms[vi].filter(x => !x.rest).length;
      const lyr = underlay(p.syllables, sung, o.underlay);
      for (const val of p.rhythms[vi]) {
        if (val.rest) { notes.push({ phrase: p.index, rest: true, value: val, start: t, ticks: val.ticks }); t += val.ticks; continue; }
        const digit = p.digits[vi][d], step = steps[k++];
        const letter = letterOf(step), tAcc = accOf(tableName(p.tone, digit)), sAcc = signatureAcc(p.tone, letter);
        const acc = o.ficta ? tAcc : sAcc, L = lyr[d];
        notes.push({
          phrase: p.index, syl: L?.syl ?? undefined, text: L?.text, lyricAnchor: L?.incipit ? "start" : undefined,
          digit, step, acc, ficta: tAcc !== sAcc ? tAcc : null, midi: midiOf(step, acc), value: val, start: t, ticks: val.ticks,
          out: Math.max(0, range[0] - step, step - range[1]), printDigit: p.print[vi][d] ?? digit, pos: d,
        });
        d++; t += val.ticks;
      }
      const end = starts[pi] + Math.max(...p.rhythms.map(r => r.reduce((s, x) => s + x.ticks, 0)));
      if (t < end) notes.push({ phrase: p.index, rest: true, value: { tok: "fill", base: "Sb", rest: true, ticks: end - t }, start: t, ticks: end - t });
    });
    voices[V] = { range, notes };
  }
  return finish({ tone: toneN, mensura: "duple", askedMensura: input.mensura ?? "duple", metrum, style: "floridus", opts: o, seed, phrases, voices, totalTicks: t0, errors, warnings });
}

function finish(S) { S.trace = traceFloridus(S); return S; }

function traceFloridus(S) {
  const T = tone(S.tone), P = S.phrases, o = S.opts, out = [];
  const add = (head, cs, en, src) => out.push({ head, cs, en, src });
  const each = f => P.map(f).join("; ");
  if (S.errors.some(e => e.kind === "nofloridus")) {
    add("Stylus floridus", `Pro metrum ${METRA[S.metrum]?.la ?? S.metrum} nemá Syntagma II tyč — florid sloh Kircher dává jen pro verše (Pinax I–VI, s. 103–121).`,
      `Syntagma II has no rod for ${METRA[S.metrum]?.la ?? S.metrum} — Kircher gives the florid style only for verse (Pinax I–VI, pp. 103–121).`, "MU II, pp. 103–121");
    return out;
  }
  const pages = [...new Set(P.map(p => FLORIDI[p.pinax].columns[p.col].page))].map(x => `p. ${x}`).join(", ");
  add("Textus", each(p => `„${esc(phraseText(p))}“: ${p.n} ${plural(p.n, "slabika", "slabiky", "slabik")}`) || "—",
    each(p => `“${esc(phraseText(p))}”: ${p.n} syllables`) || "—", "MU II, l. VIII, Syntagma II");
  add("Metrum → Pinax (Syntagma II)",
    `Metrum ${METRA[S.metrum].la} → florid ${each(p => `Pinax ${p.pinax}/${FLORIDI[p.pinax].columns[p.col].label}`)}.`,
    `Metre ${METRA[S.metrum].la} → florid ${each(p => `Pinax ${p.pinax}/${FLORIDI[p.pinax].columns[p.col].label}`)}.`,
    `MU II, ${pages}`);
  if (P.some(p => p.borrowed)) add("Adonium",
    "Pinax VI má jen jedenáctislabičné sloupce; krátký čtvrtý (adonský) verš sapfické sloky proto bere z Pinaxu I, florid tyče pro adonský verš (s. 103–104); které tyče přesně míní pro sapfický adonský verš, Kircher neuvádí (s. 118–122).",
    "Pinax VI has eleven-syllable columns only, so the short fourth (Adonic) line of a Sapphic strophe is taken from Pinax I, the florid rod for Adonic lines (pp. 103–104); which rod Kircher means for the Sapphic Adonic he does not say (pp. 118–122).",
    "MU II, pp. 118–123; our rule");
  add("Permutatio",
    `${each(p => `řádek ${p.v} ${p.manualV ? "(zvolen rukou)" : "(los)"}`)}. Každý hlas má vlastní číslice i vlastní rytmus; hlasy nastupují postupně, s melismaty. Los ${hex(S.seed)}.`,
    `${each(p => `row ${p.v} ${p.manualV ? "(chosen by hand)" : "(by lot)"}`)}. Every voice has its own digits and its own rhythm; voices enter one after another, with melismas. Lot ${hex(S.seed)}.`,
    "Gap G1 — Kircher leaves the choice to the user");
  const mw = S.warnings.some(w => w.kind === "mensura");
  add("Mensura", `Syntagma II zná jen dvoudobou menzuru C.${mw ? " Zvolená trojdobá menzura proto nepoužita." : ""}`,
    `Syntagma II has duple time only.${mw ? " The chosen triple mensuration is therefore not used." : ""}`, "MU II, pp. 103–121");
  add("Textus sub notis",
    o.underlay === "incipit" ? "Celý verš pod první notou každého hlasu — tak Kircher tiskne své paradigmy (např. „Ave maris stella“, s. 105)."
      : "Slabika po slabice od začátku, poslední slabika na poslední notu, noty mezi nimi melisma na předposlední slabice; má-li hlas méně not než slabik, celý verš pod první notou.",
    o.underlay === "incipit" ? "The whole line under the first note of each voice — as Kircher prints his paradigms (e.g. “Ave maris stella”, p. 105)."
      : "Syllable by syllable from the start, the last syllable on the last note, the notes between a melisma on the penultimate; a voice with fewer notes than syllables gets the whole line under its first note.",
    "Gap G4 — Kircher gives no underlay rule");
  const legal = S.warnings.some(w => w.kind === "tone");
  add("Tonus",
    `Tonus ${ROMAN[S.tone - 1]} ${T.name}: ${T.scale.map((n, i) => `${i + 1}=${n.replace("b", "♭").replace("#", "♯")}`).join(", ")}. Afekt: <i>${T.la}</i> — ${T.cs}.${legal ? " <b>Pozor: tento tón hlavička sloupce nepovoluje.</b>" : ""}`,
    `Tone ${ROMAN[S.tone - 1]} ${T.name}: ${T.scale.map((n, i) => `${i + 1}=${n.replace("b", "♭").replace("#", "♯")}`).join(", ")}. Affect: <i>${T.la}</i> — ${T.en}.${legal ? " <b>Warning: the column header does not allow this tone.</b>" : ""}`,
    "Iconismus XIV; legal tones from the column headers, pp. 103–121");
  const second = P.filter(p => p.tone !== S.tone);
  if (second.length) {
    const tb = [...new Set(second.map(p => p.tone))].map(t => `${ROMAN[t - 1]} ${tone(t).name}`).join(", ");
    const where = second.map(p => p.index + 1).join(", ");
    add("Tonus B",
      `Řádky ${where} padly do sloupců, jejichž hlavička zvolený tón nepovoluje (např. Pinax IV: Stropha I–II pro tóny V–VIII, XI, XII, Stropha III–IV pro I–IV, IX, X) — zní proto v druhém tónu: ${tb}. Párování tónů je naše, Kircher uvádí jen hlavičky sloupců.`,
      `Lines ${where} fall in columns whose header does not allow the chosen tone (e.g. Pinax IV: Strophae I–II for tones V–VIII, XI, XII, Strophae III–IV for I–IV, IX, X) — so they sound in a second tone: ${tb}. The pairing of tones is ours; Kircher prints only the column headers.`,
      "MU II, column headers pp. 103–121; our pairing");
  }
  const outN = VOICES.reduce((s, V) => s + S.voices[V].notes.filter(n => n.out).length, 0);
  add("Ambitus", `Oktávy: ${o.range}. Mimo rozsah: ${outN}.`, `Octaves: ${o.range}. Out of range: ${outN}.`, "Iconismus XIV, Scala musica; gap G2");
  const er = P.flatMap(p => p.errata).filter(e => !e.corrupt);
  add("Errata", er.length ? er.map(e => `Pinax ${e.pinax}/${e.col}/${e.perm} ${e.voice}: ${e.print} → ${e.emend}`).join("; ") + (o.emend ? " — opraveno." : " — ponechán tisk.") : "Ve zvolených řádcích nejsou žádné známé tiskové chyby.",
    er.length ? er.map(e => `Pinax ${e.pinax}/${e.col}/${e.perm} ${e.voice}: ${e.print} → ${e.emend}`).join("; ") + (o.emend ? " — emended." : " — print kept.") : "The chosen rows contain no known misprints.",
    "Errata layer (Syntagma II)");
  return out;
}
