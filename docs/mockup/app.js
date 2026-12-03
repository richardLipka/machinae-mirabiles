// Arca musarithmica — mockup UI. All music logic lives in core.js; this file only draws and wires.
import {
  compose, parseText, toMidi, METRA, metrumAvailable, getVperm, getRperm, isCorrupt, checkPerm, parseRperm, pitchName, stepOf,
  hex, esc, phraseText, ROMAN, VOICES, VOICE_NAMES, MENSURAE, PPQ,
} from "./core.js";
import { PINAKES } from "./data/tables.js";
import { TONES, LEGAL_TONES, CLEFS, SCAN, PINAX_INFO, SOURCES } from "./data/meta.js";
import { initCylinder, render as renderCylinder } from "./cylview.js";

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
  archilochicum: "Ve-ni Cre-`a-tor `Spi-ri-tus,\n`Men-tes tu-`o-rum `vi-si-ta,\n`Im-ple su-`per-na `gra-ti-a\nQuae tu cre-`a-sti `pec-to-ra.",
  // Single lines: the "Forma metri" printed in the margin of the rod (MU II, pp. 85, 93).
  anacreonticum: "O `ter qua-`ter-que `fe-lix",
  phalaecium: "O `Vir-go glo-ri-`o-sa `Ma-ter `De-i",
  sapphicum: "Ut que-ant `la-xis re-so-`na-re `fi-bris\n`Mi-ra ge-`sto-rum `fa-mu-li tu-`o-rum,\n`Sol-ve pol-`lu-ti `la-bi-i re-`a-tum,\n`Sanc-te Io-`han-nes.",
};
const acc = n => n.replace(/^([A-G])b$/, "$1♭").replace("#", "♯");
const L = (cs, en) => (state.lang === "cs" ? cs : en);
const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

const state = {
  lang: "cs", text: "", metrum: "prosa", tone: 1, mensura: "duple", seed: 0x5eed, range: "optimus", clefs: "naturalis",
  emend: true, ficta: true, choices: [], active: 0, view: null, scan: true,
};
let S = null, lines = [];

/* ------------------------------------------------------------------ state ↔ URL */

function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.has("x")) state.text = h.get("x");
  if (METRA[h.get("mt")] && metrumAvailable(h.get("mt"))) state.metrum = h.get("mt");
  const t = +h.get("t"); if (t >= 1 && t <= 12) state.tone = t;
  if (MENSURAE[h.get("m")]) state.mensura = h.get("m");
  if (/^[0-9a-f]{1,8}$/i.test(h.get("s") ?? "")) state.seed = parseInt(h.get("s"), 16);
  if (["optimus", "proximus"].includes(h.get("r"))) state.range = h.get("r");
  if (CLEFS[h.get("c")]) state.clefs = h.get("c");
  if (h.has("e")) state.emend = h.get("e") !== "0";
  if (h.has("f")) state.ficta = h.get("f") !== "0";
  if (h.get("l") === "en") state.lang = "en";
  state.choices = [];
  for (const item of (h.get("ch") ?? "").split("|").filter(Boolean)) {
    const [i, pinax, col, v, r] = item.split(":");
    if (!PINAKES[pinax]) continue;
    state.choices[+i] = { pinax, col: +col, v: v === "" ? undefined : +v, r: r === "" ? undefined : +r };
  }
}
function writeHash() {
  const h = new URLSearchParams({
    s: (state.seed >>> 0).toString(16), mt: state.metrum, t: state.tone, m: state.mensura, r: state.range, c: state.clefs,
    e: state.emend ? 1 : 0, f: state.ficta ? 1 : 0, l: state.lang, x: state.text,
  });
  const ch = state.choices.map((c, i) => (c ? [i, c.pinax, c.col, c.v ?? "", c.r ?? ""].join(":") : "")).filter(Boolean).join("|");
  if (ch) h.set("ch", ch);
  history.replaceState(null, "", "#" + h.toString());
}

/* ------------------------------------------------------------------ compose */

function effectiveChoices() {
  return lines.map((ph, i) => {
    const c = state.choices[i];
    if (!c || ph.error || c.pinax !== ph.pinax || c.col !== ph.col) return undefined;
    return { v: c.v, r: c.r };
  });
}
function recompute() {
  lines = parseText(state.text, state.metrum);
  S = compose({ phrases: lines, metrum: state.metrum, tone: state.tone, mensura: state.mensura },
    { range: state.range, clefs: state.clefs, emend: state.emend, ficta: state.ficta, choices: effectiveChoices() }, state.seed);
  if (!S.phrases.some(p => p.index === state.active)) state.active = S.phrases[0]?.index ?? 0;
  writeHash();
  renderAll();
}
function setChoice(i, part) {
  const ph = S.phrases.find(p => p.index === i);
  if (!ph) return;
  const prev = state.choices[i]?.pinax === ph.pinax && state.choices[i]?.col === ph.col ? state.choices[i] : {};
  state.choices[i] = { pinax: ph.pinax, col: ph.col, v: part.v ?? prev.v, r: part.r ?? prev.r };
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
      const warn = ph.penultWarn ? ` <span class="man">${L(`metrum žádá ${ph.penultWarn === "long" ? "dlouhou" : "krátkou"} předposlední`, `the metre wants a ${ph.penultWarn} penultimate`)}</span>` : "";
      meta = verse + L(`${ph.n} ${plural(ph.n, "slabika", "slabiky", "slabik")} · předposlední`, `${ph.n} syllables · penultimate`) +
        ` <b>${ph.penultLong ? "longa" : "brevis"}</b> → <b>Pinax ${p.pinax}</b>, ${colName} <b>${ROMAN[p.col]}</b> · perm. ${p.v}, R ${p.r}${man}${warn}`;
    }
    return `<li data-i="${i}" class="${i === state.active ? "active" : ""}${ph.error ? " bad" : ""}" tabindex="0">${syl}<div class="meta">${meta}</div></li>`;
  }).join("");
  ul.querySelectorAll("li").forEach(li => {
    const go = () => { const i = +li.dataset.i; if (lines[i].error) return; state.active = i; state.view = null; renderLines(); renderRack(); renderPinax(); };
    li.onclick = go;
    li.onkeydown = e => { if (e.key === "Enter") go(); };
  });
}

function renderControls() {
  $("metrum").innerHTML = Object.entries(METRA).map(([k, M]) => {
    const ok = metrumAvailable(k);
    return `<option value="${k}" ${k === state.metrum ? "selected" : ""} ${ok ? "" : "disabled"}>${M.la}${M.pinax ? ` — Pinax ${M.pinax}` : " — Pinax I/II"}${ok ? "" : L(" (data chybí)", " (no data)")}</option>`;
  }).join("");
  const legal = legalTones();
  $("tonus").innerHTML = TONES.map(t => {
    const ok = legal.includes(t.n);
    return `<option value="${t.n}" ${t.n === state.tone ? "selected" : ""} ${ok ? "" : "disabled"}>${ROMAN[t.n - 1]} · ${t.name}${t.system === "mollis" ? " ♭" : ""}${ok ? "" : L(" — tyč nepovoluje", " — not allowed by the rod")}</option>`;
  }).join("");
  $("exemplum").hidden = !EXEMPLA[state.metrum];
  const T = TONES[state.tone - 1];
  $("affect").innerHTML = `<span class="la">${T.la}</span> — ${T[state.lang]}`;
  $("ambitus").innerHTML = [["optimus", L("Optimus — celá linka najednou", "Optimus — whole line at once")],
    ["proximus", L("Proximus — nejbližší k předchozímu", "Proximus — nearest to the previous")]]
    .map(([v, t]) => `<option value="${v}" ${v === state.range ? "selected" : ""}>${t}</option>`).join("");
  document.querySelectorAll("#mensura .btn").forEach(b => b.classList.toggle("on", b.dataset.m === state.mensura));
  document.querySelectorAll("#claves .btn").forEach(b => b.classList.toggle("on", b.dataset.c === state.clefs));
  document.querySelectorAll("#editio .btn").forEach(b => b.classList.toggle("on", (b.dataset.e === "1") === state.emend));
  document.querySelectorAll("#ficta .btn").forEach(b => b.classList.toggle("on", (b.dataset.f === "1") === state.ficta));
}

/* ------------------------------------------------------------------ II. arca */

// Tones allowed by every rod the current text uses (Kircher prints the list at the head of each column).
function legalTones() {
  const rods = [...new Set(S.phrases.map(p => p.pinax))];
  if (!rods.length) rods.push(state.metrum === "prosa" ? "I" : METRA[state.metrum].pinax);
  return TONES.map(t => t.n).filter(n => rods.every(r => (LEGAL_TONES[r] ?? []).includes(n)));
}
function renderTones() {
  const legal = legalTones();
  let h = "<thead><tr><th></th>" + TONES.map(t =>
    `<th class="${t.n === state.tone ? "sel" : ""}${legal.includes(t.n) ? "" : " ill"}" data-t="${t.n}" title="${t.name} — ${t.la}" style="cursor:${legal.includes(t.n) ? "pointer" : "default"}">${ROMAN[t.n - 1]}</th>`).join("") + "</tr></thead><tbody>";
  h += `<tr class="sys"><th></th>` + TONES.map(t => `<td class="${t.n === state.tone ? "sel" : ""}" title="${t.system}">${t.system === "mollis" ? "♭" : "♮"}</td>`).join("") + "</tr>";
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
function flashDigits(digits) {
  document.querySelectorAll("#tonorum td.hit").forEach(e => e.classList.remove("hit"));
  for (const d of digits) document.querySelectorAll(`#tonorum td[data-t="${state.tone}"][data-d="${d}"]`).forEach(e => e.classList.add("hit"));
}

function viewOf() {
  if (state.view) return state.view;
  const p = S.phrases.find(q => q.index === state.active);
  return p ? { pinax: p.pinax, col: p.col } : { pinax: state.metrum === "prosa" ? "II" : METRA[state.metrum].pinax, col: 0 };
}
function renderRack() {
  const { pinax } = viewOf();
  $("rack").innerHTML = RODS.map(([n, lab]) => {
    const on = !!PINAKES[n];
    return `<div class="rod${n === pinax ? " pulled" : ""}${on ? "" : " off"}" tabindex="${on ? 0 : -1}" role="option" aria-selected="${n === pinax}" data-n="${n}" title="${on ? "" : L("v další fázi", "later phase")}"><span class="lab">${lab}</span><span class="rn">${n}</span></div>`;
  }).join("");
  $("rack").querySelectorAll(".rod").forEach(r => {
    const go = () => { if (!PINAKES[r.dataset.n]) return; state.view = { pinax: r.dataset.n, col: viewOf().col }; renderRack(); renderPinax(); };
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
    const fill = v.base === "Sm" || v.base === "Fs" ? "currentColor" : "none";
    s += `<path d="M${x} ${y - 5.5} L${x + 4} ${y} L${x} ${y + 5.5} L${x - 4} ${y} Z" fill="${fill}" stroke="currentColor" stroke-width="1.5"/>`;
    if (v.base !== "Sb") s += `<line x1="${x}" y1="${y - 5.5}" x2="${x}" y2="${y - 22}" stroke="currentColor" stroke-width="1.2"/>`;
    if (v.base === "Fs") s += `<path d="M${x} ${y - 22} q6 3 7 9" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
  }
  if (v.dotted) s += `<circle cx="${x + 9}" cy="${y}" r="1.6" fill="currentColor"/>`;
  return s;
}

function renderPinax() {
  const { pinax, col } = viewOf(), C = PINAKES[pinax][col], info = PINAX_INFO[pinax];
  const prose = pinax === "I" || pinax === "II";
  const ph = S.phrases.find(p => p.index === state.active);
  const cur = ph && ph.pinax === pinax && ph.col === col;
  let h = `<h3>Pinax <span class="r">${pinax}</span> — <i style="font-family:var(--f-body);letter-spacing:0;font-size:14px">${info.la}</i> <span style="font-family:var(--f-ui);font-size:12px;letter-spacing:0">(MU II, p. ${info.page})</span></h3>`;
  h += `<div class="bar"><div class="cols">` + PINAKES[pinax].map((c, i) =>
    `<button type="button" class="colbtn${i === col ? " sel" : ""}${ph && ph.pinax === pinax && ph.col === i ? " cur" : ""}" data-col="${i}">${prose ? "Col." : "Stropha"} ${ROMAN[i]} (${c.syllables})</button>`).join("") +
    `</div><span class="sp"></span><button type="button" class="btn sm${state.scan ? " on" : ""}" id="scanbtn" title="${L("Výřez z tisku 1650 (e-rara, IIIF)", "Crop from the 1650 print (e-rara, IIIF)")}">Originale</button></div>`;
  h += `<p class="browse-note">${cur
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
    return `<div class="perm${sel ? " sel" : ""}${cur ? " pick" : ""}${bad ? " corrupt" : ""}" data-v="${v}">${errata.length ? `<span class="flag" title="errata">err.</span>` : ""}${bad ? `<span class="flag" title="${L("Tisk porušen (bas z jiné permutace) — vynecháno z losu u opravených tabulek", "Print corrupt (bass from another permutation) — left out of the lot in the emended tables")}">corr.</span>` : ""}<div class="pn">Permutatio ${v}</div><table>` +
      shown.map((row, vi) => `<tr><td class="v">${VOICES[vi]}</td>` + row.map((d, pos) => {
        const e = errata.find(x => x.voice === VOICES[vi] && x.pos === pos);
        const t = e ? ` title="${L("tisk", "print")} ${e.print} → ${L("oprava", "emend.")} ${e.emend}"` : "";
        return `<td data-d="${d}" data-pos="${pos}" class="${e ? "err" : ""}${diss.has(pos) ? " diss" : ""}"${t}>${d}</td>`;
      }).join("") + "</tr>").join("") + "</table></div>";
  }).join("") + `</div>`;
  h += `<div class="rperms"><span class="pn" style="font-family:var(--f-caps);color:var(--rubric)">${MENSURAE[S.mensura].sign}</span>` + (C.rperms[S.mensura] ?? []).map((_, i) => {
    const R = getRperm(pinax, col, S.mensura, i, state.emend), vals = parseRperm(R.text), w = vals.length * 22 + 8;
    const tt = R.errata.length ? `${L("tisk", "print")}: ${R.print} → ${L("oprava", "emend.")}: ${R.errata[0].emend}` : R.text;
    return `<div class="rperm${cur && ph.r === i ? " sel" : ""}${cur ? " pick" : ""}${R.errata.length ? " err" : ""}" data-r="${i}" title="${tt}">${R.errata.length ? `<span class="flag" title="errata">err.</span>` : ""}<span class="pn">R ${i}</span><svg width="${w}" height="34" style="color:var(--ink)">` +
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

/* ------------------------------------------------------------------ III. musica */

const CLEF_REF = { C: stepOf(["c", 4]), F: stepOf(["f", 3]), G: stepOf(["g", 4]) };
function renderScore() {
  const svg = $("score"), gap = 8, staffH = 4 * gap, sysTop = 30, vSpace = 96, left = 92;
  const skel = S.voices.C.notes; // all voices share onsets and rests in simple style
  const xs = []; let x = left + 66, prevPhrase = skel[0]?.phrase;
  const seps = [];
  skel.forEach((n, k) => {
    if (n.phrase !== prevPhrase) { seps.push(x - 4); x += 16; prevPhrase = n.phrase; }
    xs.push(x); x += 22 + (n.ticks / 480) * 9;
  });
  const W = Math.max(x + 24, 420), H = sysTop + 4 * vSpace - 12;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", "100%");
  svg.style.maxWidth = Math.round(W * 1.45) + "px"; svg.style.minWidth = W + "px"; svg.style.display = "block";
  const T = TONES[state.tone - 1];
  let s = `<g style="color:#2a1c13" fill="none" stroke="currentColor">`;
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
    s += `<text x="${left + 36}" y="${top + 21}" fill="currentColor" stroke="none" style="font:21px 'IM Fell English',serif">${MENSURAE[state.mensura].sign}</text>`;
    S.voices[V].notes.forEach((n, k) => {
      const nx = xs[k];
      if (n.rest) { s += `<g fill="currentColor" stroke="none">${mensuralGlyph(n.value, nx, top + 2 * gap, gap)}</g>`; return; }
      const y = yOf(n.step);
      for (let ll = bottom + gap; ll <= y + 0.1; ll += gap) s += `<line x1="${nx - 8}" x2="${nx + 8}" y1="${ll}" y2="${ll}"/>`;
      for (let ll = top - gap; ll >= y - 0.1; ll -= gap) s += `<line x1="${nx - 8}" x2="${nx + 8}" y1="${ll}" y2="${ll}"/>`;
      const p = S.phrases.find(q => q.index === n.phrase);
      const tip = `${VOICE_NAMES[V]} · ${n.digit} → ${pitchName(n.step, n.acc)} · Pinax ${p.pinax}/${ROMAN[p.col]} perm. ${p.v}${n.out ? " · extra ambitum" : ""}`;
      s += `<g class="nh" data-k="${k}"><title>${tip}</title>${mensuralGlyph(n.value, nx, y)}</g>`;
      if (n.ficta != null) {
        const sign = n.ficta < 0 ? "♭" : n.ficta > 0 ? "♯" : "♮";
        s += `<text x="${nx}" y="${Math.min(top - 10, y - 26)}" text-anchor="middle" fill="${state.ficta ? "#8e1f17" : "#9c8a72"}" stroke="none" style="font:13px 'IM Fell English',serif">${state.ficta ? sign : `(${sign})`}</text>`;
      }
      if (n.digit !== n.printDigit) s += `<text x="${nx + 7}" y="${y - 7}" fill="#8e1f17" stroke="none" style="font:12px 'IM Fell English',serif"><title>${L("tisk", "print")} ${n.printDigit} → ${n.digit}</title>*</text>`;
      if (n.out) s += `<circle cx="${nx}" cy="${y}" r="9" stroke="#8e1f17" stroke-dasharray="2 2" stroke-width=".8"/>`;
      s += `<text x="${nx}" y="${bottom + 20}" text-anchor="middle" fill="currentColor" stroke="none" style="font:italic 13px 'IM Fell English',serif">${esc(n.text)}</text>`;
    });
    for (const sx of seps) s += `<line x1="${sx}" x2="${sx}" y1="${top}" y2="${bottom}" stroke-width=".7" stroke-dasharray="2 3"/>`;
  });
  svg.innerHTML = s + "</g>";
  $("sors").innerHTML = `${L("Los", "Lot")}: <b>${hex(state.seed)}</b> · ` + S.phrases.map(p =>
    `Pinax ${p.pinax}/${ROMAN[p.col]} perm. <b>${p.v}</b>${p.manualV ? "ᵐ" : ""} R <b>${p.r}</b>${p.manualR ? "ᵐ" : ""}`).join(" · ") +
    ` · Tonus <b>${ROMAN[state.tone - 1]}</b> · Mensura ${MENSURAE[state.mensura].sign}`;
  const w = [];
  for (const e of S.errors) w.push(e.kind === "count"
    ? L(`Řádek ${e.phrase + 1} má ${e.n} slabik, sloupec žádá ${e.expected} — nezhudebněn.`, `Line ${e.phrase + 1} has ${e.n} syllables, the column needs ${e.expected} — not set.`)
    : L(`Řádek ${e.phrase + 1} se nezhudební (${e.kind === "short" ? "1 slabika" : `${e.n} slabik`}).`, `Line ${e.phrase + 1} is not set (${e.kind === "short" ? "1 syllable" : `${e.n} syllables`}).`));
  for (const x of S.warnings) {
    if (x.kind === "tone") w.push(L(`Tonus ${ROMAN[x.tone - 1]} Kircher pro Pinax ${x.pinax} nepovoluje.`, `Kircher does not allow tone ${ROMAN[x.tone - 1]} for Pinax ${x.pinax}.`));
    if (x.kind === "mensura") w.push(L(`Pinax ${x.pinax} nemá rytmy pro ${MENSURAE[x.mensura].sign} — použita menzura C.`, `Pinax ${x.pinax} has no rhythms for ${MENSURAE[x.mensura].sign} — C used.`));
  }
  if (!S.phrases.length) w.push(L("Není co zhudebnit — napiš aspoň jednu frázi o 2–6 slabikách.", "Nothing to set — write at least one phrase of 2–6 syllables."));
  $("warn").textContent = w.join(" ");
  $("midi").disabled = !S.phrases.length;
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
  S.voices.C.notes.forEach((n, k) => { if (!n.rest) timers.push(setTimeout(() => highlight(k), lead + n.start * sec * 1000)); });
  timers.push(setTimeout(clearHighlight, lead + S.totalTicks * sec * 1000 + 200));
}
function highlight(k) {
  const n = S.voices.C.notes[k];
  if (n.phrase !== state.active || state.view) { state.active = n.phrase; state.view = null; renderLines(); renderRack(); renderPinax(); }
  document.querySelectorAll(".score .nh.now, .perm td.now").forEach(e => e.classList.remove("now"));
  document.querySelectorAll(`.score .nh[data-k="${k}"]`).forEach(e => e.classList.add("now"));
  document.querySelectorAll(`.perm.sel td[data-pos="${n.syl}"]`).forEach(e => e.classList.add("now"));
  flashDigits(VOICES.map(V => S.voices[V].notes[k].digit));
}
function clearHighlight() {
  document.querySelectorAll(".now").forEach(e => e.classList.remove("now"));
  flashDigits([]);
}
function stop() {
  voicesOn.forEach(o => { try { o.stop(); } catch { /* already stopped */ } });
  voicesOn = []; timers.forEach(clearTimeout); timers = []; clearHighlight();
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

function init() {
  state.text = $("txt").value;
  readHash();
  $("txt").value = state.text;
  applyLang(); renderFontes();
  initCylinder({ getScore: () => S, L });
  let deb = null;
  $("txt").addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(() => { state.text = $("txt").value; recompute(); }, 180); });
  document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { state.lang = b.dataset.lang; applyLang(); writeHash(); renderAll(); });
  $("tonus").onchange = e => { state.tone = +e.target.value; recompute(); };
  $("ambitus").onchange = e => { state.range = e.target.value; recompute(); };
  $("metrum").onchange = e => {
    state.metrum = e.target.value; state.choices = []; state.view = null;
    if (EXEMPLA[state.metrum] && parseText(state.text, state.metrum).some(p => p.error)) { state.text = EXEMPLA[state.metrum]; $("txt").value = state.text; }
    recompute();
  };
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
  recompute();
}
init();
