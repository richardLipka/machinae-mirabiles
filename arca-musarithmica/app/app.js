// Arca musarithmica — mockup UI. All music logic lives in core.js; this file only draws and wires.
import {
  compose, parseText, toMidi, METRA, metrumAvailable, getVperm, getRperm, isCorrupt, checkPerm, parseRperm, pitchName, stepOf,
  signatureAcc, letterOf,
  hex, esc, phraseText, ROMAN, VOICES, VOICE_NAMES, MENSURAE, PPQ,
} from "./core.js";
import { PINAKES } from "./data/tables.js";
import { TONES, LEGAL_TONES, CLEFS, SCAN, PINAX_INFO, SOURCES } from "./data/meta.js";
import { initCylinder, render as renderCylinder } from "./cylview.js";
import { toMEI } from "./mei.js";
import { renderModern } from "./modern.js";
import { composeFloridus, floridAvailable, floridColumn, floridTones, getFloridPerm, METRA_FLORIDA } from "./florid.js";
import { FLORIDI } from "./data/florid.js";
import { EXEMPLA as PRAESETS } from "./data/exempla.js";
import { qm, initHelp } from "./help.js";

const $ = id => document.getElementById(id);
const RODS = [
  ["I", "Prosa · penult. longa"], ["II", "Prosa · penult. brevis"], ["IIIa", "Adonium"], ["IIIb", "Dactylicum"],
  ["IV", "Iamb. Euripidaeum"], ["V", "Anacreonticum"], ["VI", "Iamb. Archilochicum"], ["VII", "Enneasyllabicum"],
  ["VIII", "Decasyllabicum"], ["IX", "Hendecasyllabicum"], ["X", "Sapphicum"], ["XI", "Dodecasyllabicum"],
];
// Example texts (syllables and long syllables marked). Hymn and Boethius texts are public domain.
const EXEMPLA = {
  prosa: "Lau-da-te `Do-mi-num,\n`om-nes `gen-tes.",
  adonium: "`Nu-bi-bus `a-tris\n`con-di-ta `nul-lum\n`fun-de-re `pos-sunt\n`si-de-ra `lu-men.",
  euripidaeum: "A-ve `ma-ris `stel-la,\n`De-i `Ma-ter `al-ma,\n`At-que `sem-per `Vir-go,\n`Fe-lix `cae-li `por-ta.",
  archilochicum: "Ve-ni Cre-`a-tor `Spi-ri-tus,\n`Men-tes tu-`o-rum `vi-si-ta,\n`Im-ple su-`per-na `gra-ti-a\nQuae tu cre-`a-sti `pec-to-ra.",
  // Single lines: the "Forma metri" printed in the margin of the rod (MU II, pp. 85, 93).
  anacreonticum: "O `ter qua-`ter-que `fe-lix",
  phalaecium: "O `Vir-go glo-ri-`o-sa `Ma-ter `De-i",
  sapphicum: "Ut que-ant `la-xis re-so-`na-re `fi-bris\n`Mi-ra ge-`sto-rum `fa-mu-li tu-`o-rum,\n`Sol-ve pol-`lu-ti `la-bi-i re-`a-tum,\n`Sanc-te Io-`han-nes.",
};
// Syntagma II: the florid rods and the metres each one serves (MU II, pp. 103–121).
const RODS_FLORIDI = [
  ["I", "Adonium · Dactylicum"], ["II", "Iamb. Euripidaeum"], ["III", "Anacreonticum"], ["IV", "Iamb. Archilochicum"],
  ["V", "Ennea- · Decasyllabum"], ["VI", "Phalaecium · Sapphicum"],
];
const acc = n => n.replace(/^([A-G])b$/, "$1♭").replace("#", "♯");
const L = (cs, en) => (state.lang === "cs" ? cs : en);
const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

const state = {
  lang: "cs", text: "", metrum: "prosa", tone: 1, mensura: "duple", seed: 0x5eed, range: "optimus", clefs: "naturalis",
  emend: true, ficta: true, choices: [], active: 0, view: null, scan: true, notation: "mensural",
  style: "simplex", underlay: "syllabatim", toneB: null,
};
const florid = () => state.style === "floridus";
// Rod key of a parsed line in the current style: Syntagma I keys as printed ("IV"), Syntagma II keys with "F" ("FII").
function rodOf(ph) {
  if (!florid()) return { pinax: ph.pinax, col: ph.col };
  const r = floridColumn(state.metrum, ph);
  return { pinax: "F" + r.pinax, col: r.col };
}
const rodExists = key => (key[0] === "F" ? !!FLORIDI[key.slice(1)] : !!PINAKES[key]);
const metrumOk = m => (florid() ? floridAvailable(m) : metrumAvailable(m));
let S = null, lines = [];

/* ------------------------------------------------------------------ state ↔ URL */

function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.has("x")) state.text = h.get("x");
  if (h.get("st") === "floridus") state.style = "floridus";
  if (h.get("u") === "incipit") state.underlay = "incipit";
  const tb = +h.get("tb"); if (tb >= 1 && tb <= 12) state.toneB = tb;
  if (METRA[h.get("mt")] && metrumOk(h.get("mt"))) state.metrum = h.get("mt");
  else if (florid() && !floridAvailable(state.metrum)) state.metrum = "archilochicum";
  const t = +h.get("t"); if (t >= 1 && t <= 12) state.tone = t;
  if (MENSURAE[h.get("m")]) state.mensura = h.get("m");
  if (/^[0-9a-f]{1,8}$/i.test(h.get("s") ?? "")) state.seed = parseInt(h.get("s"), 16);
  if (["optimus", "proximus"].includes(h.get("r"))) state.range = h.get("r");
  if (CLEFS[h.get("c")]) state.clefs = h.get("c");
  if (h.has("e")) state.emend = h.get("e") !== "0";
  if (h.has("f")) state.ficta = h.get("f") !== "0";
  if (h.get("l") === "en") state.lang = "en";
  if (h.get("n") === "modern") state.notation = "modern";
  state.choices = [];
  for (const item of (h.get("ch") ?? "").split("|").filter(Boolean)) {
    const [i, pinax, col, v, r] = item.split(":");
    if (!rodExists(pinax)) continue;
    state.choices[+i] = { pinax, col: +col, v: v === "" ? undefined : +v, r: r === "" ? undefined : +r };
  }
}
function writeHash() {
  const h = new URLSearchParams({
    s: (state.seed >>> 0).toString(16), mt: state.metrum, t: state.tone, m: state.mensura, r: state.range, c: state.clefs,
    e: state.emend ? 1 : 0, f: state.ficta ? 1 : 0, l: state.lang, n: state.notation === "modern" ? "modern" : "mensural", x: state.text,
  });
  if (florid()) { h.set("st", "floridus"); h.set("u", state.underlay); if (state.toneB) h.set("tb", state.toneB); }
  const ch = state.choices.map((c, i) => (c ? [i, c.pinax, c.col, c.v ?? "", c.r ?? ""].join(":") : "")).filter(Boolean).join("|");
  if (ch) h.set("ch", ch);
  history.replaceState(null, "", "#" + h.toString());
}

/* ------------------------------------------------------------------ compose */

function effectiveChoices() {
  return lines.map((ph, i) => {
    const c = state.choices[i];
    if (!c || ph.error) return undefined;
    const rod = rodOf(ph);
    if (c.pinax !== rod.pinax || c.col !== rod.col) return undefined;
    return { v: c.v, r: c.r };
  });
}
function recompute() {
  lines = parseText(state.text, state.metrum);
  const input = { phrases: lines, metrum: state.metrum, tone: state.tone, mensura: state.mensura };
  const opts = { range: state.range, clefs: state.clefs, emend: state.emend, ficta: state.ficta, choices: effectiveChoices() };
  S = florid() ? composeFloridus(input, { ...opts, underlay: state.underlay, toneB: state.toneB ?? undefined }, state.seed) : compose(input, opts, state.seed);
  if (!S.phrases.some(p => p.index === state.active)) state.active = S.phrases[0]?.index ?? 0;
  writeHash();
  renderAll();
}
function setChoice(i, part) {
  const ph = S.phrases.find(p => p.index === i);
  if (!ph) return;
  const key = florid() ? "F" + ph.pinax : ph.pinax;
  const prev = state.choices[i]?.pinax === key && state.choices[i]?.col === ph.col ? state.choices[i] : {};
  state.choices[i] = { pinax: key, col: ph.col, v: part.v ?? prev.v, r: part.r ?? prev.r };
  recompute();
}

/* ------------------------------------------------------------------ I. textus */

function renderLines() {
  const ul = $("lines");
  ul.innerHTML = lines.map((ph, i) => {
    const pen = ph.n - 2;
    const syl = ph.syllables.map((s, k) =>
      `<span class="syl${s.long ? " long" : ""}${k === pen ? " pen" : ""}${s.wordStart && k ? " wb" : ""}">${esc(s.text)}</span>`).join("");
    let meta;
    const verse = state.metrum === "prosa" ? "" : L(`${ph.stanza + 1}. sloka, ${ph.line + 1}. verš · `, `strophe ${ph.stanza + 1}, line ${ph.line + 1} · `);
    if (ph.error === "short") meta = L("jen 1 slabika — Pinax I a II potřebují 2–6 slabik", "only 1 syllable — Pinax I and II need 2–6");
    else if (ph.error === "long") meta = L(`${ph.n} slabik — rozděl na fráze o 2–6 slabikách`, `${ph.n} syllables — split into phrases of 2–6`);
    else if (ph.error === "count") meta = verse + L(`${ph.n} ${plural(ph.n, "slabika", "slabiky", "slabik")} — Pinax ${ph.pinax}, Stropha ${ROMAN[ph.col]} žádá ${ph.expected}`,
      `${ph.n} syllables — Pinax ${ph.pinax}, Stropha ${ROMAN[ph.col]} needs ${ph.expected}`);
    else {
      const p = S.phrases.find(q => q.index === i);
      const man = p.manualV || p.manualR ? ` <span class="man">${L("manu", "manu")}</span>` : "";
      const colName = state.metrum === "prosa" ? "col." : "Stropha";
      const fl = p.style === "floridus";
      const warn = ph.penultWarn ? ` <span class="man">${L(`metrum žádá ${ph.penultWarn === "long" ? "dlouhou" : "krátkou"} předposlední`, `the metre wants a ${ph.penultWarn} penultimate`)}</span>` : "";
      meta = verse + L(`${ph.n} ${plural(ph.n, "slabika", "slabiky", "slabik")} · předposlední`, `${ph.n} syllables · penultimate`) +
        ` <b>${ph.penultLong ? "longa" : "brevis"}</b> → <b>Pinax ${p.pinax}</b>${fl ? " <i>floridus</i>" : ""}, ` +
        (fl ? `${esc(FLORIDI[p.pinax].columns[p.col].label)} · perm. ${p.v}${man}` : `${colName} <b>${ROMAN[p.col]}</b> · perm. ${p.v}, R ${p.r}${man}${warn}`);
    }
    return `<li data-i="${i}" class="${i === state.active ? "active" : ""}${ph.error ? " bad" : ""}" tabindex="0">${syl}<div class="meta">${meta}</div></li>`;
  }).join("");
  ul.querySelectorAll("li").forEach(li => {
    const go = () => { const i = +li.dataset.i; if (lines[i].error) return; state.active = i; state.view = null; renderLines(); renderRack(); renderPinax(); };
    li.onclick = go;
    li.onkeydown = e => { if (e.key === "Enter") go(); };
  });
}

/* ------------------------------------------------------------------ exempla */

// The example the current settings match, if any (so the selector shows it until something is changed by hand).
function currentExemplum() {
  return PRAESETS.find(ex => ex.text === state.text && ex.metrum === state.metrum && ex.tone === state.tone &&
    ex.style === state.style && (ex.mensura ?? "duple") === S.mensura &&
    (ex.style !== "floridus" || (ex.underlay ?? "syllabatim") === state.underlay) && (ex.seed == null || ex.seed === state.seed));
}
function renderExempla() {
  const cur = currentExemplum();
  const groups = [["kircher", L("Kircher, Musurgia universalis II", "Kircher, Musurgia universalis II")],
    ["hymni", L("Další nastavení (texty volného díla)", "Further settings (public-domain texts)")]];
  $("exempla").innerHTML = `<option value="">${L("— vyber příklad —", "— choose an example —")}</option>` + groups.map(([g, lab]) => {
    const list = PRAESETS.filter(ex => ex.group === g);
    return list.length ? `<optgroup label="${esc(lab)}">` + list.map(ex =>
      `<option value="${ex.id}" ${ex === cur ? "selected" : ""}>${esc(ex.la)} — ${ex.style === "floridus" ? "floridus" : "simplex"}, ${METRA[ex.metrum].la}, Tonus ${ROMAN[ex.tone - 1]}${ex.page ? ` (MU II, p. ${ex.page})` : ""}</option>`).join("") + "</optgroup>" : "";
  }).join("");
  const page = cur?.page ? ` · <a href="https://www.e-rara.ch/i3f/v20/${cur.scanId}/full/1400,/0/default.jpg" target="_blank" rel="noopener" title="${L("Strana tisku 1650 (e-rara, PDM)", "Page of the 1650 print (e-rara, PDM)")}">MU II, p. ${cur.page}</a>` : "";
  const printed = cur?.printed ? `<br><span class="printed">${L("Kircherovy musarithmy", "Kircher's musarithms")} (C A T B): ${cur.printed.map(l => l.map(v => v ?? "—").join(" ")).join(" · ")}</span>` : "";
  $("exempla-note").innerHTML = cur ? `${esc(cur[state.lang])} · <span class="la">${esc(cur.src)}</span>${page}${cur.relation ? ` — ${esc(cur.relation[state.lang])}` : ""}${printed}` : "";
}
function applyExemplum(id) {
  const ex = PRAESETS.find(e => e.id === id);
  if (!ex) return;
  Object.assign(state, { style: ex.style, metrum: ex.metrum, tone: ex.tone, mensura: ex.mensura ?? "duple", text: ex.text, view: null, active: 0 });
  if (ex.style === "floridus") state.underlay = ex.underlay ?? "syllabatim";
  if (ex.seed != null) state.seed = ex.seed;
  $("txt").value = state.text;
  lines = parseText(state.text, state.metrum);
  // Kircher's printed choice of permutation (and rhythm) per line, mapped onto the rod and column of that line
  state.choices = (ex.choices ?? []).map((c, i) => (c && lines[i] && !lines[i].error ? { ...rodOf(lines[i]), v: c.v, r: c.r } : undefined));
  recompute();
}

function renderControls() {
  renderExempla();
  document.querySelectorAll("#stylus .btn").forEach(b => b.classList.toggle("on", b.dataset.st === state.style));
  $("metrum").innerHTML = Object.entries(METRA).map(([k, M]) => {
    const ok = metrumOk(k);
    const rod = florid() ? (METRA_FLORIDA[k] ? ` — Pinax ${METRA_FLORIDA[k]} (Synt. II)` : "") : M.pinax ? ` — Pinax ${M.pinax}` : " — Pinax I/II";
    const why = florid() && !METRA_FLORIDA[k] ? L(" (Syntagma II nemá)", " (not in Syntagma II)") : L(" (data chybí)", " (no data)");
    return `<option value="${k}" ${k === state.metrum ? "selected" : ""} ${ok ? "" : "disabled"}>${M.la}${rod}${ok ? "" : why}</option>`;
  }).join("");
  $("underlay").hidden = $("underlay-lab").hidden = !florid();
  document.querySelectorAll("#underlay .btn").forEach(b => b.classList.toggle("on", b.dataset.u === state.underlay));
  const legal = legalTones();
  $("tonus").innerHTML = TONES.map(t => {
    const ok = legal.includes(t.n);
    return `<option value="${t.n}" ${t.n === state.tone ? "selected" : ""} ${ok ? "" : "disabled"}>${ROMAN[t.n - 1]} · ${t.name}${t.system === "mollis" ? " ♭" : ""}${ok ? "" : L(" — tyč nepovoluje", " — not allowed by the rod")}</option>`;
  }).join("");
  $("exemplum").hidden = !EXEMPLA[state.metrum];
  const T = TONES[state.tone - 1];
  $("affect").innerHTML = `<span class="la">${T.la}</span> — ${T[state.lang]}`;
  const usedB = florid() ? [...new Set(S.phrases.filter(p => p.tone !== S.tone).map(p => p.tone))] : [];
  $("tonusB").hidden = $("tonusB-lab").hidden = !usedB.length;
  if (usedB.length) $("tonusB").innerHTML = `<option value="">${L("automaticky", "automatic")} (${ROMAN[usedB[0] - 1]})</option>` +
    TONES.filter(t => t.n !== state.tone).map(t => `<option value="${t.n}" ${t.n === state.toneB ? "selected" : ""}>${ROMAN[t.n - 1]} · ${t.name}${t.system === "mollis" ? " ♭" : ""}</option>`).join("");
  $("ambitus").innerHTML = [["optimus", L("Optimus — celá linka najednou", "Optimus — whole line at once")],
    ["proximus", L("Proximus — nejbližší k předchozímu", "Proximus — nearest to the previous")]]
    .map(([v, t]) => `<option value="${v}" ${v === state.range ? "selected" : ""}>${t}</option>`).join("");
  document.querySelectorAll("#mensura .btn").forEach(b => {
    b.classList.toggle("on", b.dataset.m === S.mensura);
    b.disabled = florid() && b.dataset.m !== "duple";
  });
  document.querySelectorAll("#claves .btn").forEach(b => b.classList.toggle("on", b.dataset.c === state.clefs));
  document.querySelectorAll("#editio .btn").forEach(b => b.classList.toggle("on", (b.dataset.e === "1") === state.emend));
  document.querySelectorAll("#ficta .btn").forEach(b => b.classList.toggle("on", (b.dataset.f === "1") === state.ficta));
}

/* ------------------------------------------------------------------ II. arca */

// Tones allowed by every rod the current text uses (Kircher prints the list at the head of each column).
function legalTones() {
  if (florid()) {
    // a tone is legal if every rod in use has at least one column that allows it (the engine then uses those columns)
    const rods = [...new Set(S.phrases.filter(p => !p.borrowed).map(p => p.pinax))];
    if (!rods.length && METRA_FLORIDA[state.metrum]) rods.push(METRA_FLORIDA[state.metrum]);
    return TONES.map(t => t.n).filter(n => rods.every(r => floridTones(r).includes(n)));
  }
  const rods = [...new Set(S.phrases.map(p => p.pinax))];
  if (!rods.length) rods.push(state.metrum === "prosa" ? "I" : METRA[state.metrum].pinax);
  return TONES.map(t => t.n).filter(n => rods.every(r => (LEGAL_TONES[r] ?? []).includes(n)));
}
function renderTones() {
  const legal = legalTones();
  let h = "<thead><tr><th></th>" + TONES.map(t =>
    `<th class="${t.n === state.tone ? "sel" : ""}${legal.includes(t.n) ? "" : " ill"}" data-t="${t.n}" title="Tonus ${ROMAN[t.n - 1]} · ${t.name} — ${t.la} (${t[state.lang]})${legal.includes(t.n) ? L(" — klepnutím zvolíš", " — click to choose") : L(" — tyč jej nepovoluje", " — not allowed by the rod")}" style="cursor:${legal.includes(t.n) ? "pointer" : "default"}">${ROMAN[t.n - 1]}</th>`).join("") + "</tr></thead><tbody>";
  h += `<tr class="sys"><th></th>` + TONES.map(t => `<td class="${t.n === state.tone ? "sel" : ""}" title="${t.system === "mollis" ? L("mollis — s bé v předznamenání", "mollis — with a flat in the signature") : L("durus — bez předznamenání", "durus — no signature")}">${t.system === "mollis" ? "♭" : "♮"}</td>`).join("") + "</tr>";
  for (let d = 1; d <= 8; d++) {
    h += `<tr><th>${d}</th>` + TONES.map(t => {
      const name = t.scale[(d - 1) % 7];
      const sig = t.system === "mollis" && name[0] === "B" ? "Bb" : name[0];
      return `<td class="${t.n === state.tone ? "sel" : ""}${name !== sig ? " ficta" : ""}" data-d="${d}" data-t="${t.n}">${acc(name)}</td>`;
    }).join("") + "</tr>";
  }
  $("tonorum").innerHTML = h + "</tbody>";
  $("tonorum").querySelectorAll("thead th[data-t]").forEach(th => th.onclick = () => {
    const n = +th.dataset.t; if (!legal.includes(n)) return; state.tone = n; recompute();
  });
}
function flashDigits(digits, t = state.tone) {
  document.querySelectorAll("#tonorum td.hit").forEach(e => e.classList.remove("hit"));
  for (const d of digits) document.querySelectorAll(`#tonorum td[data-t="${t}"][data-d="${d}"]`).forEach(e => e.classList.add("hit"));
}

function viewOf() {
  if (state.view && (state.view.pinax[0] === "F") === florid()) return state.view;
  const p = S.phrases.find(q => q.index === state.active);
  if (florid()) return p ? { pinax: "F" + p.pinax, col: p.col } : { pinax: "F" + (METRA_FLORIDA[state.metrum] ?? "I"), col: 0 };
  return p ? { pinax: p.pinax, col: p.col } : { pinax: state.metrum === "prosa" ? "II" : METRA[state.metrum].pinax, col: 0 };
}
function renderRack() {
  const { pinax } = viewOf();
  const rods = florid() ? RODS_FLORIDI.map(([n, lab]) => ["F" + n, lab, n]) : RODS.map(([n, lab]) => [n, lab, n]);
  $("rack").classList.toggle("florid", florid());
  $("syntagma-tag").textContent = florid() ? "Syntagma II · Floridus" : "Syntagma I · Simplex";
  $("rack").innerHTML = rods.map(([n, lab, shown]) => {
    const on = rodExists(n);
    return `<div class="rod${n === pinax ? " pulled" : ""}${on ? "" : " off"}" tabindex="${on ? 0 : -1}" role="option" aria-selected="${n === pinax}" data-n="${n}" title="${on ? `Pinax ${shown}${florid() ? " floridus" : ""} — ${lab}. ${L("Klepnutím tyč vytáhneš a prohlédneš si její tabulky.", "Click to pull the rod out and see its tables.")}` : L("v další fázi", "later phase")}"><span class="lab">${lab}</span><span class="rn">${shown}</span></div>`;
  }).join("");
  $("rack").querySelectorAll(".rod").forEach(r => {
    const go = () => {
      const n = r.dataset.n; if (!rodExists(n)) return;
      const cols = n[0] === "F" ? FLORIDI[n.slice(1)].columns.length : PINAKES[n].length;
      state.view = { pinax: n, col: Math.min(viewOf().col, cols - 1) }; renderRack(); renderPinax();
    };
    r.onclick = go;
    r.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
  });
}

function mensuralGlyph(d, x, y, gap = 8) {
  // white mensural notation: breve = open square with side strokes, semibreve = open lozenge,
  // minim = lozenge + stem, semiminim = blackened, fusa = blackened + flag; rests are bars on the staff.
  const v = typeof d === "string" ? parseRperm(d)[0] : d;
  let s = "";
  if (v.rest) {
    if (v.base === "Br") return `<rect x="${x - 2}" y="${y - gap}" width="4" height="${gap}" fill="currentColor"/>`;
    if (v.base === "Sb") return `<rect x="${x - 2}" y="${y - gap / 2}" width="4" height="${gap / 2}" fill="currentColor"/>`;
    if (v.base === "Mn") return `<rect x="${x - 2}" y="${y}" width="4" height="${gap / 2}" fill="currentColor"/>`;
    return `<path d="M${x - 1} ${y + gap / 2} L${x - 1} ${y - 1} L${x + 4} ${y - 1}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
  }
  if (v.base === "Br") s += `<rect x="${x - 6}" y="${y - 4}" width="12" height="8" fill="none" stroke="currentColor" stroke-width="1.6"/><line x1="${x - 6}" y1="${y - 6}" x2="${x - 6}" y2="${y + 6}" stroke="currentColor"/><line x1="${x + 6}" y1="${y - 6}" x2="${x + 6}" y2="${y + 6}" stroke="currentColor"/>`;
  else {
    const fill = v.base === "Sm" || v.base === "Fs" || v.base === "Sf" ? "currentColor" : "none";
    s += `<path d="M${x} ${y - 5.5} L${x + 4} ${y} L${x} ${y + 5.5} L${x - 4} ${y} Z" fill="${fill}" stroke="currentColor" stroke-width="1.5"/>`;
    if (v.base !== "Sb") s += `<line x1="${x}" y1="${y - 5.5}" x2="${x}" y2="${y - 22}" stroke="currentColor" stroke-width="1.2"/>`;
    if (v.base === "Fs" || v.base === "Sf") s += `<path d="M${x} ${y - 22} q6 3 7 9" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
    if (v.base === "Sf") s += `<path d="M${x} ${y - 17} q6 3 7 9" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
  }
  if (v.dotted) s += `<circle cx="${x + 9}" cy="${y}" r="1.6" fill="currentColor"/>`;
  return s;
}

function renderPinax() {
  if (florid()) return renderPinaxFloridus();
  const { pinax, col } = viewOf(), C = PINAKES[pinax][col], info = PINAX_INFO[pinax];
  const prose = pinax === "I" || pinax === "II";
  const ph = S.phrases.find(p => p.index === state.active);
  const cur = ph && ph.pinax === pinax && ph.col === col;
  let h = `<h3>${qm("pinax")} Pinax <span class="r">${pinax}</span> — <i style="font-family:var(--f-body);letter-spacing:0;font-size:14px">${info.la}</i> <span style="font-family:var(--f-ui);font-size:12px;letter-spacing:0">(MU II, p. ${info.page})</span></h3>`;
  h += `<div class="bar"><div class="cols">` + PINAKES[pinax].map((c, i) =>
    `<button type="button" class="colbtn${i === col ? " sel" : ""}${ph && ph.pinax === pinax && ph.col === i ? " cur" : ""}" data-col="${i}" title="${prose ? L(`Columna — sloupec pro frázi o ${c.syllables} slabikách`, `Columna — the column for a phrase of ${c.syllables} syllables`) : L(`Stropha ${ROMAN[i]} — sloupec pro ${i + 1}. verš sloky (${c.syllables} slabik)`, `Stropha ${ROMAN[i]} — the column for line ${i + 1} of the strophe (${c.syllables} syllables)`)}">${prose ? "Col." : "Stropha"} ${ROMAN[i]} (${c.syllables})</button>`).join("") +
    `</div><span class="sp"></span><button type="button" class="btn sm${state.scan ? " on" : ""}" id="scanbtn" title="${L("Originale — výřez téhož sloupce z tisku 1650 (e-rara, volné dílo); klepnutím na obrázek celá strana", "Originale — a crop of this column from the 1650 print (e-rara, public domain); click the image for the whole page")}">Originale</button></div>`;
  h += `<p class="browse-note">${qm("permutatio")} ${cur
    ? L(`Fráze „${esc(phraseText(ph))}“: klepnutím na permutaci nebo rytmus volíš rukou (manu); <b>Sors nova</b> vrátí los.`,
      `Phrase “${esc(phraseText(ph))}”: click a permutation or rhythm to choose by hand (manu); <b>Sors nova</b> returns to lots.`)
    : L("Prohlížíš sloupec mimo zvolenou frázi — volba rukou platí jen pro její sloupec.", "Browsing a column outside the chosen phrase — hand choice works only in its own column.")}
    ${L("Vlnovka = tisková chyba (", "Wavy underline = misprint (")}${state.emend ? L("zobrazena oprava", "emendation shown") : L("zobrazen tisk", "print shown")}).</p>`;
  h += `<div class="pinax-body${state.scan && C.box ? "" : " noscan"}"><div>`;
  h += `<div class="perms" style="--n:${C.syllables}">` + C.vperms.map((_, v) => {
    const { digits, print, errata } = getVperm(pinax, col, v, state.emend);
    const shown = state.emend ? digits : print;
    const diss = new Set(checkPerm(shown).map(x => x.pos));
    const sel = cur && ph.v === v;
    const bad = isCorrupt(pinax, col, v);
    return `<div class="perm${sel ? " sel" : ""}${cur ? " pick" : ""}${bad ? " corrupt" : ""}" data-v="${v}"${cur ? ` title="${L(`Permutatio ${v} — klepnutím ji zvolíš pro tuto frázi`, `Permutatio ${v} — click to choose it for this phrase`)}"` : ""}>${errata.length ? `<span class="flag" title="errata">err.</span>` : ""}${bad ? `<span class="flag" title="${L("Tisk porušen (bas z jiné permutace) — vynecháno z losu u opravených tabulek", "Print corrupt (bass from another permutation) — left out of the lot in the emended tables")}">corr.</span>` : ""}<div class="pn">Permutatio ${v}</div><table>` +
      shown.map((row, vi) => `<tr><td class="v">${VOICES[vi]}</td>` + row.map((d, pos) => {
        const e = errata.find(x => x.voice === VOICES[vi] && x.pos === pos);
        const t = e ? ` title="${L("tisk", "print")} ${e.print} → ${L("oprava", "emend.")} ${e.emend}"` : "";
        return `<td data-d="${d}" data-pos="${pos}" class="${e ? "err" : ""}${diss.has(pos) ? " diss" : ""}"${t}>${d}</td>`;
      }).join("") + "</tr>").join("") + "</table></div>";
  }).join("") + `</div>`;
  h += `<div class="rperms"><span class="pn" style="font-family:var(--f-caps);color:var(--rubric)">${MENSURAE[S.mensura].sign}</span>` + (C.rperms[S.mensura] ?? []).map((_, i) => {
    const R = getRperm(pinax, col, S.mensura, i, state.emend), vals = parseRperm(R.text), w = vals.length * 22 + 8;
    const tt = R.errata.length ? `${L("tisk", "print")}: ${R.print} → ${L("oprava", "emend.")}: ${R.errata[0].emend}` : R.text;
    return `<div class="rperm${cur && ph.r === i ? " sel" : ""}${cur ? " pick" : ""}${R.errata.length ? " err" : ""}" data-r="${i}" title="${L("Rytmus", "Rhythm")} R ${i}: ${tt}${cur ? L(" — klepnutím jej zvolíš", " — click to choose it") : ""}">${R.errata.length ? `<span class="flag" title="errata">err.</span>` : ""}<span class="pn">R ${i}</span><svg width="${w}" height="34" style="color:var(--ink)">` +
      vals.map((d, k) => mensuralGlyph(d, 12 + k * 22, 22)).join("") + `</svg></div>`;
  }).join("") + `</div></div>`;
  if (state.scan && C.box) {
    // Pinax V prints each strophe column twice (perms 0–9 left, 10–19 right): show both halves.
    const id = info.scanId, boxes = [C.box, C.box2].filter(Boolean), wpx = boxes.length > 1 ? 160 : 300;
    h += `<figure class="scan"><a href="${SCAN.iiif(id, "full", 2000)}" target="_blank" rel="noopener">` +
      boxes.map(b => `<img loading="lazy" alt="Pinax ${pinax}, ${prose ? "col." : "Stropha"} ${ROMAN[col]} — 1650" src="${SCAN.iiif(id, b.join(","), wpx)}"${boxes.length > 1 ? ` style="width:49%"` : ""}>`).join("") + `</a>` +
      `<figcaption>${L("Originál", "Original")}: MU II, p. ${info.page}, ${prose ? "col." : "Stropha"} ${ROMAN[col]} · e-rara, PDM</figcaption></figure>`;
  }
  h += `</div>`;
  const el = $("pinax");
  el.innerHTML = h;
  el.querySelectorAll(".colbtn").forEach(b => b.onclick = () => { state.view = { pinax, col: +b.dataset.col }; renderPinax(); });
  $("scanbtn").onclick = () => { state.scan = !state.scan; renderPinax(); };
  if (cur) {
    el.querySelectorAll(".perm").forEach(p => p.onclick = () => setChoice(ph.index, { v: +p.dataset.v }));
    el.querySelectorAll(".rperm").forEach(p => p.onclick = () => setChoice(ph.index, { r: +p.dataset.r }));
  }
  el.querySelectorAll(".perm td[data-pos]").forEach(td => {
    td.onmouseenter = () => {
      const cells = td.closest("table").querySelectorAll(`td[data-pos="${td.dataset.pos}"]`);
      flashDigits([...cells].map(c => c.dataset.d));
    };
    td.onmouseleave = () => flashDigits([]);
  });
}

// Syntagma II: every permutation is four short staves of notes with their digits beneath, as Kircher prints them.
function floridVoiceSvg(digits, rhythm, vi, rowErr) {
  const w = rhythm.length * 17 + 10;
  let s = `<svg width="${w}" height="44" style="color:var(--ink)" aria-hidden="true">`, d = 0;
  rhythm.forEach((val, k) => {
    const x = 9 + k * 17;
    s += mensuralGlyph(val, x, 24, 8);
    if (!val.rest) {
      const e = rowErr(d);
      s += `<text x="${x}" y="42" text-anchor="middle" data-vi="${vi}" data-pos="${d}" data-d="${digits[d]}" class="dg${e ? " err" : ""}">${e ? `<title>${L("tisk", "print")} ${e.print} → ${L("oprava", "emend.")} ${e.emend}</title>` : ""}${digits[d]}</text>`;
      d++;
    }
  });
  return s + "</svg>";
}
function renderPinaxFloridus() {
  const { pinax: key, col } = viewOf(), pinax = key.slice(1), R = FLORIDI[pinax], C = R.columns[col];
  const ph = S.phrases.find(p => p.index === state.active);
  const cur = ph && ph.pinax === pinax && ph.col === col;
  let h = `<h3>${qm("pinax")} Pinax <span class="r">${pinax}</span> <span style="font-family:var(--f-ui);font-size:12px;letter-spacing:0">Syntagma II · stylus floridus</span>${R.la ? ` — <i style="font-family:var(--f-body);letter-spacing:0;font-size:14px">${esc(R.la)}</i>` : ""} <span style="font-family:var(--f-ui);font-size:12px;letter-spacing:0">(MU II, p. ${R.pages.join("–")})</span></h3>`;
  h += `<div class="bar"><div class="cols">` + R.columns.map((c, i) =>
    `<button type="button" class="colbtn${i === col ? " sel" : ""}${ph && ph.pinax === pinax && ph.col === i ? " cur" : ""}" data-col="${i}" title="${L(`${esc(c.label)} — sloupec pro ${i + 1}. verš sloky`, `${esc(c.label)} — the column for line ${i + 1} of the strophe`)}${c.tones?.length ? ` · Toni ${c.tones.map(t => ROMAN[t - 1]).join(", ")}` : ""}">${esc(c.label)}</button>`).join("") +
    `</div><span class="sp"></span><button type="button" class="btn sm${state.scan ? " on" : ""}" id="scanbtn" title="${L("Originale — výřez téhož sloupce z tisku 1650 (e-rara, volné dílo); klepnutím na obrázek celá strana", "Originale — a crop of this column from the 1650 print (e-rara, public domain); click the image for the whole page")}">Originale</button></div>`;
  const tones = C.tones?.length ? `Toni ${C.tones.map(t => ROMAN[t - 1]).join(". ")}.` : "";
  h += `<p class="browse-note">${qm("permutatio")} ${tones ? `<b>${tones}</b> ` : ""}${cur
    ? L(`Verš „${esc(phraseText(ph))}“: klepnutím na permutaci ji zvolíš rukou (manu); <b>Sors nova</b> vrátí los. Každý hlas má vlastní rytmus — hlasy nastupují postupně a zdobí melismaty.`,
      `Line “${esc(phraseText(ph))}”: click a permutation to choose it by hand (manu); <b>Sors nova</b> returns to lots. Every voice has its own rhythm — the voices enter one after another and ornament with melismas.`)
    : L("Prohlížíš sloupec mimo zvolený verš — volba rukou platí jen pro jeho sloupec.", "Browsing a column outside the chosen line — hand choice works only in its own column.")}
    ${L("Vlnovka = tisková chyba (", "Wavy underline = misprint (")}${state.emend ? L("zobrazena oprava", "emendation shown") : L("zobrazen tisk", "print shown")}).</p>`;
  h += `<div class="pinax-body${state.scan && C.box ? "" : " noscan"}"><div class="perms florid">` + C.perms.map((_, v) => {
    const P = getFloridPerm(pinax, col, v, state.emend);
    const bad = P.errata.some(e => e.corrupt), sel = cur && ph.v === v;
    const rows = VOICES.map((V, vi) => {
      const shown = state.emend || P.print[vi].length !== P.rhythms[vi].filter(x => !x.rest).length ? P.digits[vi] : P.print[vi];
      const errs = P.errata.filter(e => e.voice === V && !e.corrupt);
      const rowErr = pos => errs.find(e => e.pos === pos) ?? errs.find(e => e.digits || e.rhythm);
      return `<tr><td class="v">${V}</td><td>${floridVoiceSvg(shown, P.rhythms[vi], vi, rowErr)}</td></tr>`;
    }).join("");
    return `<div class="perm${sel ? " sel" : ""}${cur ? " pick" : ""}${bad ? " corrupt" : ""}" data-v="${v}"${cur ? ` title="${L(`Permutatio ${v} — klepnutím ji zvolíš pro tento verš`, `Permutatio ${v} — click to choose it for this line`)}"` : ""}>${P.errata.length ? `<span class="flag" title="errata">${bad ? "corr." : "err."}</span>` : ""}<div class="pn">Permutatio ${v}</div><table>${rows}</table></div>`;
  }).join("") + `</div>`;
  if (state.scan && C.box) {
    h += `<figure class="scan"><a href="${SCAN.iiif(C.scanId, "full", 2000)}" target="_blank" rel="noopener"><img loading="lazy" alt="Pinax ${pinax} floridus, ${esc(C.label)} — 1650" src="${SCAN.iiif(C.scanId, C.box.join(","), 300)}"></a>` +
      `<figcaption>${L("Originál", "Original")}: MU II, p. ${C.page}, ${esc(C.label)} · e-rara, PDM</figcaption></figure>`;
  }
  h += `</div>`;
  const el = $("pinax");
  el.innerHTML = h;
  el.querySelectorAll(".colbtn").forEach(b => b.onclick = () => { state.view = { pinax: key, col: +b.dataset.col }; renderPinax(); });
  $("scanbtn").onclick = () => { state.scan = !state.scan; renderPinax(); };
  if (cur) el.querySelectorAll(".perm").forEach(p => p.onclick = () => setChoice(ph.index, { v: +p.dataset.v }));
  el.querySelectorAll(".perm text.dg").forEach(t => {
    t.onmouseenter = () => flashDigits([t.dataset.d]);
    t.onmouseleave = () => flashDigits([]);
  });
}

/* ------------------------------------------------------------------ III. musica */

const CLEF_REF = { C: stepOf(["c", 4]), F: stepOf(["f", 3]), G: stepOf(["g", 4]) };
let modernToken = 0, scoreX = new Map(), scoreW = 0;
function renderScore() {
  document.querySelectorAll("#notatio .btn").forEach(b => b.classList.toggle("on", b.dataset.n === state.notation));
  renderMensural();
  const modern = state.notation === "modern" && S.phrases.length > 0, el = $("modern");
  $("score").style.display = modern ? "none" : "block";
  el.hidden = !modern;
  if (!modern) return;
  const token = ++modernToken;
  if (!el.firstChild) el.innerHTML = `<p class="loading">${L("Načítám sazbu Verovio…", "Loading the Verovio engraver…")}</p>`;
  renderModern(el, toMEI(S, { title: scoreTitle() })).catch(err => {
    if (token === modernToken) el.innerHTML = `<p class="warn">${L("Moderní notaci se nepodařilo vysázet", "The modern notation could not be engraved")}: ${esc(err.message ?? err)}</p>`;
  });
}
function renderMensural() {
  const svg = $("score"), gap = 8, staffH = 4 * gap, sysTop = 30, vSpace = 96, left = 92;
  // One column per onset in any voice (in simple style all voices share them; in florid style they differ).
  const starts = new Map();
  for (const V of VOICES) for (const n of S.voices[V].notes) {
    const e = starts.get(n.start) ?? { ticks: Infinity, phrase: n.phrase };
    e.ticks = Math.min(e.ticks, n.ticks); e.phrase = Math.min(e.phrase, n.phrase);
    starts.set(n.start, e);
  }
  const xOf = new Map(); let x = left + 66, prevPhrase = null;
  const seps = [];
  for (const t of [...starts.keys()].sort((a, b) => a - b)) {
    const e = starts.get(t);
    if (prevPhrase != null && e.phrase !== prevPhrase) { seps.push(x - 4); x += 16; }
    prevPhrase = e.phrase;
    xOf.set(t, x); x += 22 + (Math.min(e.ticks, 1920) / 480) * 9;
  }
  const W = Math.max(x + 24, 420), H = sysTop + 4 * vSpace - 12;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", "100%");
  svg.style.maxWidth = Math.round(W * 1.45) + "px"; svg.style.minWidth = W + "px"; svg.style.display = "block";
  const T = TONES[state.tone - 1];
  scoreX = xOf; scoreW = W;
  // playback cursor: a gilt band behind the notes sounding now (moved by highlight())
  let s = `<rect id="cursor" class="cursor" x="0" y="${sysTop - 30}" width="22" height="${H - sysTop + 30}" visibility="hidden"/>`;
  s += `<g style="color:#2a1c13" fill="none" stroke="currentColor">`;
  VOICES.forEach((V, vi) => {
    const top = sysTop + vi * vSpace, bottom = top + staffH, clef = CLEFS[state.clefs][V];
    const ly = bottom - (clef.line - 1) * gap, ref = CLEF_REF[clef.shape];
    const yOf = st => ly - (st - ref) * gap / 2;
    for (let l = 0; l < 5; l++) s += `<line x1="${left}" x2="${W - 14}" y1="${top + l * gap}" y2="${top + l * gap}" stroke-width=".9"/>`;
    s += `<line x1="${W - 14}" x2="${W - 14}" y1="${top}" y2="${bottom}" stroke-width="2"/>`;
    s += `<text x="${left - 8}" y="${top + 20}" text-anchor="end" fill="currentColor" stroke="none" style="font:15px 'IM Fell English SC',serif">${VOICE_NAMES[V]}</text>`;
    if (clef.shape === "C") s += `<rect x="${left + 8}" y="${ly - 8}" width="3" height="16" fill="currentColor" stroke="none"/><rect x="${left + 14}" y="${ly - 7}" width="6" height="5" fill="currentColor" stroke="none"/><rect x="${left + 14}" y="${ly + 2}" width="6" height="5" fill="currentColor" stroke="none"/>`;
    else if (clef.shape === "F") s += `<rect x="${left + 8}" y="${ly - 9}" width="3" height="18" fill="currentColor" stroke="none"/><path d="M${left + 14} ${ly - 7} l5 3 l-5 3 z M${left + 14} ${ly + 1} l5 3 l-5 3 z" fill="currentColor" stroke="none"/>`;
    else s += `<text x="${left + 7}" y="${ly + 6}" fill="currentColor" stroke="none" style="font:italic 24px 'IM Fell English',serif">G</text>`;
    if (T.system === "mollis") {
      let by = null;
      for (let o = 6; o >= 1 && by == null; o--) { const y = yOf(stepOf(["b", o])); if (y >= top - 0.1 && y <= bottom + 0.1) by = y; }
      if (by != null) s += `<text x="${left + 26}" y="${by + 4}" fill="currentColor" stroke="none" style="font:17px 'IM Fell English',serif">♭</text>`;
    }
    s += `<text x="${left + 36}" y="${top + 21}" fill="currentColor" stroke="none" style="font:21px 'IM Fell English',serif">${MENSURAE[S.mensura].sign}</text>`;
    S.voices[V].notes.forEach((n, k) => {
      const nx = xOf.get(n.start);
      if (n.value.tok === "fill") return; // an implicit rest to the end of a florid phrase: not printed
      if (n.rest) { s += `<g fill="currentColor" stroke="none">${mensuralGlyph(n.value, nx, top + 2 * gap, gap)}</g>`; return; }
      const y = yOf(n.step);
      for (let ll = bottom + gap; ll <= y + 0.1; ll += gap) s += `<line x1="${nx - 8}" x2="${nx + 8}" y1="${ll}" y2="${ll}"/>`;
      for (let ll = top - gap; ll >= y - 0.1; ll -= gap) s += `<line x1="${nx - 8}" x2="${nx + 8}" y1="${ll}" y2="${ll}"/>`;
      const p = S.phrases.find(q => q.index === n.phrase);
      const colName = p.style === "floridus" ? FLORIDI[p.pinax].columns[p.col].label : ROMAN[p.col];
      const tip = `${VOICE_NAMES[V]} · ${n.digit} → ${pitchName(n.step, n.acc)} · Pinax ${p.pinax}${p.style === "floridus" ? " floridus" : ""}/${esc(colName)} perm. ${p.v}${n.out ? " · extra ambitum" : ""}`;
      s += `<g class="nh" data-v="${V}" data-k="${k}"><title>${tip}</title>${mensuralGlyph(n.value, nx, y)}</g>`;
      const written = n.ficta == null && n.acc !== signatureAcc(state.tone, letterOf(n.step));
      if (written) s += `<text x="${nx - 13}" y="${y + 5}" text-anchor="middle" fill="currentColor" stroke="none" style="font:15px 'IM Fell English',serif">${n.acc < 0 ? "♭" : n.acc > 0 ? "♯" : "♮"}</text>`;
      if (n.ficta != null) {
        const sign = n.ficta < 0 ? "♭" : n.ficta > 0 ? "♯" : "♮";
        s += `<text x="${nx}" y="${Math.min(top - 10, y - 26)}" text-anchor="middle" fill="${state.ficta ? "#8e1f17" : "#9c8a72"}" stroke="none" style="font:13px 'IM Fell English',serif">${state.ficta ? sign : `(${sign})`}</text>`;
      }
      if (n.digit !== n.printDigit) s += `<text x="${nx + 7}" y="${y - 7}" fill="#8e1f17" stroke="none" style="font:12px 'IM Fell English',serif"><title>${L("tisk", "print")} ${n.printDigit} → ${n.digit}</title>*</text>`;
      if (n.out) s += `<circle cx="${nx}" cy="${y}" r="9" stroke="#8e1f17" stroke-dasharray="2 2" stroke-width=".8"/>`;
      if (n.text != null) s += `<text x="${nx}" y="${bottom + 20}" text-anchor="${n.lyricAnchor ?? "middle"}" fill="currentColor" stroke="none" style="font:italic 13px 'IM Fell English',serif">${esc(n.text)}</text>`;
    });
    for (const sx of seps) s += `<line x1="${sx}" x2="${sx}" y1="${top}" y2="${bottom}" stroke-width=".7" stroke-dasharray="2 3"/>`;
  });
  svg.innerHTML = s + "</g>";
  $("sors").innerHTML = `${L("Los", "Lot")}: <b>${hex(state.seed)}</b> · ` + S.phrases.map(p => p.style === "floridus"
    ? `Pinax ${p.pinax}<i>fl.</i>/${ROMAN[p.col]} perm. <b>${p.v}</b>${p.manualV ? "ᵐ" : ""}`
    : `Pinax ${p.pinax}/${ROMAN[p.col]} perm. <b>${p.v}</b>${p.manualV ? "ᵐ" : ""} R <b>${p.r}</b>${p.manualR ? "ᵐ" : ""}`).join(" · ") +
    ` · Tonus <b>${ROMAN[state.tone - 1]}</b>${S.phrases.some(p => p.tone && p.tone !== S.tone) ? ` (B: <b>${[...new Set(S.phrases.filter(p => p.tone !== S.tone).map(p => ROMAN[p.tone - 1]))].join(", ")}</b>)` : ""} · Mensura ${MENSURAE[S.mensura].sign}${florid() ? " · Stylus floridus" : ""}`;
  const w = [];
  for (const e of S.errors) w.push(e.kind === "nofloridus"
    ? L(`Pro metrum ${METRA[e.metrum].la} nemá Syntagma II (florid) žádnou tyč — přepni na Simplex nebo zvol jiné metrum.`, `Syntagma II (florid) has no rod for ${METRA[e.metrum].la} — switch to Simplex or choose another metre.`)
    : e.kind === "count"
    ? L(`Řádek ${e.phrase + 1} má ${e.n} slabik, sloupec žádá ${e.expected} — nezhudebněn.`, `Line ${e.phrase + 1} has ${e.n} syllables, the column needs ${e.expected} — not set.`)
    : L(`Řádek ${e.phrase + 1} se nezhudební (${e.kind === "short" ? "1 slabika" : `${e.n} slabik`}).`, `Line ${e.phrase + 1} is not set (${e.kind === "short" ? "1 syllable" : `${e.n} syllables`}).`));
  for (const x of S.warnings) {
    if (x.kind === "tone") w.push(L(`Tonus ${ROMAN[x.tone - 1]} Kircher pro Pinax ${x.pinax} nepovoluje.`, `Kircher does not allow tone ${ROMAN[x.tone - 1]} for Pinax ${x.pinax}.`));
    if (x.kind === "mensura" && x.pinax === "Syntagma II") w.push(L(`Florid sloh (Syntagma II) zná jen menzuru C — ${MENSURAE[x.mensura].sign} nepoužita.`, `The florid style (Syntagma II) has duple time only — ${MENSURAE[x.mensura].sign} not used.`));
    else if (x.kind === "mensura") w.push(L(`Pinax ${x.pinax} nemá rytmy pro ${MENSURAE[x.mensura].sign} — použita menzura C.`, `Pinax ${x.pinax} has no rhythms for ${MENSURAE[x.mensura].sign} — C used.`));
  }
  if (!S.phrases.length && !S.errors.some(e => e.kind === "nofloridus")) w.push(L("Není co zhudebnit — napiš aspoň jednu frázi o 2–6 slabikách.", "Nothing to set — write at least one phrase of 2–6 syllables."));
  $("warn").textContent = w.join(" ");
  $("midi").disabled = $("mei").disabled = !S.phrases.length;
}

/* ------------------------------------------------------------------ IV. ratio, fontes */

function renderRatio() {
  $("ratio").innerHTML = S.trace.map(t => `<li><b>${t.head}.</b> ${t[state.lang]}<span class="src">${t.src}</span></li>`).join("");
}
function renderFontes() {
  $("fontes").innerHTML = SOURCES.map(s => `<li>${s.cite} — <a href="${s.url}" target="_blank" rel="noopener">${new URL(s.url).host}</a>${s.note ? ` <span class="lic">(${s.note})</span>` : ""}</li>`).join("");
}

/* ------------------------------------------------------------------ playback: small additive positive organ */

let ctx = null, voicesOn = [], timers = [];
function play() {
  stop();
  if (!S.phrases.length) return;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  const sec = 60 / (MENSURAE[S.mensura].qpm * PPQ), t0 = ctx.currentTime + 0.12;
  const master = ctx.createGain(); master.gain.value = 0.1; master.connect(ctx.destination);
  for (const V of VOICES) for (const n of S.voices[V].notes) {
    if (n.rest) continue;
    const t = t0 + n.start * sec, dur = n.ticks * sec, f = 440 * 2 ** ((n.midi - 69) / 12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.03);
    g.gain.setValueAtTime(1, t + Math.max(0.04, dur - 0.06)); g.gain.linearRampToValueAtTime(0, t + dur - 0.01);
    g.connect(master);
    for (const [h, a] of [[1, 1], [2, 0.45], [3, 0.18], [4, 0.12]]) {
      const o = ctx.createOscillator(), ga = ctx.createGain();
      o.frequency.value = f * h; ga.gain.value = a; o.connect(ga).connect(g); o.start(t); o.stop(t + dur);
      voicesOn.push(o);
    }
  }
  const lead = (t0 - ctx.currentTime) * 1000;
  const onsets = [...new Set(VOICES.flatMap(V => S.voices[V].notes.filter(n => !n.rest).map(n => n.start)))].sort((a, b) => a - b);
  for (const t of onsets) timers.push(setTimeout(() => highlight(t), lead + t * sec * 1000));
  timers.push(setTimeout(clearHighlight, lead + S.totalTicks * sec * 1000 + 200));
}
// Light up what sounds at time t: in simple style the four voices move together, in florid style each on its own.
function highlight(t) {
  const sounding = VOICES.map(V => {
    const k = S.voices[V].notes.findIndex(n => !n.rest && n.start <= t && t < n.start + n.ticks);
    return { V, k, n: S.voices[V].notes[k] };
  }).filter(x => x.n);
  if (!sounding.length) return;
  const phrase = Math.min(...sounding.map(x => x.n.phrase));
  if (phrase !== state.active || state.view) { state.active = phrase; state.view = null; renderLines(); renderRack(); renderPinax(); }
  document.querySelectorAll(".score .nh.now, .perm .now, .modern .now").forEach(e => e.classList.remove("now"));
  moveCursor(Math.max(...sounding.map(x => x.n.start)));
  for (const { V, k, n } of sounding) {
    document.querySelectorAll(`.score .nh[data-v="${V}"][data-k="${k}"]`).forEach(e => e.classList.add("now"));
    document.querySelectorAll(`.modern [id^="n-${V}-${k}-"]`).forEach(e => e.classList.add("now"));
    if (n.phrase !== state.active) continue;
    const vi = VOICES.indexOf(V);
    if (florid()) document.querySelectorAll(`.perm.sel text[data-vi="${vi}"][data-pos="${n.pos}"]`).forEach(e => e.classList.add("now"));
    else document.querySelectorAll(`.perm.sel tr:nth-child(${vi + 1}) td[data-pos="${n.syl}"]`).forEach(e => e.classList.add("now"));
  }
  flashDigits(sounding.map(x => x.n.digit), S.phrases.find(p => p.index === phrase)?.tone ?? state.tone);
}
// Move the gilt band to the latest onset and keep it in view inside the score's own scroll box (not the page).
function moveCursor(t) {
  const cur = $("cursor"), x = scoreX.get(t);
  if (!cur || x == null) return;
  cur.setAttribute("x", x - 11); cur.setAttribute("visibility", "visible");
  const paper = $("score").parentElement, scale = $("score").getBoundingClientRect().width / scoreW, px = x * scale;
  if (px < paper.scrollLeft + 40 || px > paper.scrollLeft + paper.clientWidth - 60)
    paper.scrollTo({ left: Math.max(0, px - paper.clientWidth * 0.3), behavior: "smooth" });
}
function clearHighlight() {
  document.querySelectorAll(".now").forEach(e => e.classList.remove("now"));
  $("cursor")?.setAttribute("visibility", "hidden");
  flashDigits([]);
}
function stop() {
  voicesOn.forEach(o => { try { o.stop(); } catch { /* already stopped */ } });
  voicesOn = []; timers.forEach(clearTimeout); timers = []; clearHighlight();
}

function scoreTitle() {
  return S.phrases.length ? S.phrases[0].syllables.map((s, i) => (i && s.wordStart ? " " : "") + s.text).join("") : "Arca musarithmica";
}
function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function downloadMei() {
  save(new Blob([toMEI(S, { title: scoreTitle() })], { type: "application/mei+xml" }),
    `arca-musarithmica-${ROMAN[state.tone - 1]}-${(state.seed >>> 0).toString(16)}.mei`);
}

function downloadMidi() {
  const blob = new Blob([toMidi(S)], { type: "audio/midi" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `arca-musarithmica-${ROMAN[state.tone - 1]}-${(state.seed >>> 0).toString(16)}.mid`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ------------------------------------------------------------------ wiring */

function applyLang() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-cs]").forEach(e => { e.innerHTML = e.dataset[state.lang]; });
  document.querySelectorAll("[data-cs-title]").forEach(e => { e.title = state.lang === "cs" ? e.dataset.csTitle : e.dataset.enTitle; });
  document.querySelectorAll("[data-lang]").forEach(b => b.classList.toggle("on", b.dataset.lang === state.lang));
}
function renderAll() {
  renderControls(); renderLines(); renderTones(); renderRack(); renderPinax(); renderScore(); renderRatio(); renderCylinder();
}

// The other machines of the collection, from machines.json at the site root (absent when this folder is
// served on its own: then the footer simply has no list).
async function renderMachines(self, base) {
  const box = document.getElementById("machines");
  if (!box) return;
  try {
    const r = await fetch(`${base}machines.json`);
    if (!r.ok) return;
    const others = (await r.json()).filter(m => m.id !== self);
    const lang = document.documentElement.lang === "en" ? "en" : "cs";
    const q = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    box.innerHTML = `<span aria-hidden="true">·</span> <a href="${base}" data-cs="Machinae mirabiles — sbírka strojů" data-en="Machinae mirabiles — the collection">${lang === "cs" ? "Machinae mirabiles — sbírka strojů" : "Machinae mirabiles — the collection"}</a>: ` +
      others.map(m => `<a href="${base}${q(m.path)}" data-cs="${q(m.title.cs)} (${m.year})" data-en="${q(m.title.en)} (${m.year})">${q(m.title[lang])} (${m.year})</a>`).join(", ");
  } catch { /* no list */ }
}

function init() {
  state.text = $("txt").value;
  readHash();
  $("txt").value = state.text;
  applyLang(); renderFontes(); renderMachines("arca", "../");
  const help = initHelp(() => state.lang);
  initCylinder({ getScore: () => S, L });
  let deb = null;
  $("txt").addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(() => { state.text = $("txt").value; recompute(); }, 180); });
  document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { help.close(); state.lang = b.dataset.lang; applyLang(); writeHash(); renderAll(); });
  $("tonus").onchange = e => { state.tone = +e.target.value; state.toneB = null; recompute(); };
  $("tonusB").onchange = e => { state.toneB = e.target.value ? +e.target.value : null; recompute(); };
  $("ambitus").onchange = e => { state.range = e.target.value; recompute(); };
  document.querySelectorAll("#stylus .btn").forEach(b => b.onclick = () => {
    if (state.style === b.dataset.st) return;
    state.style = b.dataset.st; state.choices = []; state.view = null;
    if (florid()) {
      state.mensura = "duple";
      if (!floridAvailable(state.metrum)) { state.metrum = "archilochicum"; state.text = EXEMPLA.archilochicum; $("txt").value = state.text; }
    } else if (!metrumAvailable(state.metrum)) state.metrum = "prosa";
    recompute();
    // the florid and the simple rods allow different tones: move to the first legal one if needed
    const legal = legalTones();
    if (legal.length && !legal.includes(state.tone)) { state.tone = legal[0]; recompute(); }
  });
  document.querySelectorAll("#underlay .btn").forEach(b => b.onclick = () => { state.underlay = b.dataset.u; recompute(); });
  $("metrum").onchange = e => {
    state.metrum = e.target.value; state.choices = []; state.view = null;
    if (EXEMPLA[state.metrum] && parseText(state.text, state.metrum).some(p => p.error)) { state.text = EXEMPLA[state.metrum]; $("txt").value = state.text; }
    recompute();
  };
  $("exempla").onchange = e => { if (e.target.value) applyExemplum(e.target.value); };
  $("exemplum").onclick = () => { if (!EXEMPLA[state.metrum]) return; state.text = EXEMPLA[state.metrum]; $("txt").value = state.text; state.choices = []; recompute(); };
  document.querySelectorAll("#mensura .btn").forEach(b => b.onclick = () => { state.mensura = b.dataset.m; recompute(); });
  document.querySelectorAll("#claves .btn").forEach(b => b.onclick = () => { state.clefs = b.dataset.c; recompute(); });
  document.querySelectorAll("#editio .btn").forEach(b => b.onclick = () => { state.emend = b.dataset.e === "1"; recompute(); });
  document.querySelectorAll("#ficta .btn").forEach(b => b.onclick = () => { state.ficta = b.dataset.f === "1"; recompute(); });
  $("play").onclick = play;
  $("stop").onclick = stop;
  $("again").onclick = () => {
    const r = new Uint32Array(1); crypto.getRandomValues(r);
    state.seed = r[0]; state.choices = []; recompute();
  };
  $("midi").onclick = downloadMidi;
  $("mei").onclick = downloadMei;
  document.querySelectorAll("#notatio .btn").forEach(b => b.onclick = () => { state.notation = b.dataset.n; writeHash(); renderScore(); });
  recompute();
}
init();
