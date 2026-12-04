import {
  COMBINATIONS, TERMS, parseProposition, parseConjunction, describe, vanished, formatConj,
} from "./logic.js";
import { KEY, press, pressAll, neutral, keysForEquation, queryKeys, converseNeeded } from "./machine.js";
import { faceSVG, faceReadSVG, mechSVG, faceOffset, mechOffset, leversOf } from "./view.js";
import {
  modern, readFace, readings, consequent, sameUnder, support, freeTerm, litM, conjM, notM, factor, factorM,
} from "./reading.js";
import { EXAMPLES } from "./data/examples.js";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const state = {
  lang: "cs",
  pos: neutral(),
  premises: [],            // {text, keys, struck: [labels]}
  buffer: null,            // the premise being played: {subj: [[letters]], pred: [[letters]], side, keys}
  label: null,             // the text typed by the user, for the premise list
  queue: [], playing: false,
  struckBy: COMBINATIONS.map(() => null),
  names: ["", "", "", ""],
  readOn: false,           // the automatic reading of the face is shown (and follows every key)
};
const L = (cs, en) => (state.lang === "cs" ? cs : en);

// ---------------------------------------------------------------- language
function applyLang() {
  document.documentElement.lang = state.lang;
  $$("[data-cs]").forEach(el => {
    const v = el.dataset[state.lang];
    if (v == null) return;
    if (v.includes("<")) el.innerHTML = v; else el.textContent = v;
  });
  $$("[data-cs-title]").forEach(el => { el.title = el.dataset[`${state.lang}Title`]; });
  $$("[data-lang]").forEach(b => b.classList.toggle("on", b.dataset.lang === state.lang));
  drawMachine();
  renderAll();
}

// ---------------------------------------------------------------- drawing
function drawMachine() {
  $("#face").innerHTML = faceSVG(L);
  $("#mech").innerHTML = mechSVG(L);
  $$("#face .key").forEach(k => {
    k.addEventListener("click", () => enqueue([k.dataset.key], true));
    k.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enqueue([k.dataset.key], true); } });
  });
  showPositions(false);
}

function showPositions(animate = true) {
  document.body.classList.toggle("no-anim", !animate);
  state.pos.forEach((p, i) => {
    const slip = document.getElementById(`slip-${i}`);
    if (slip) slip.style.transform = `translateY(${faceOffset(p)}px)`;
    const f = document.getElementById(`mfront-${i}`), b = document.getElementById(`mback-${i}`);
    if (f) f.style.transform = `translateY(${mechOffset(p)}px)`;
    if (b) b.style.transform = `translateY(${-mechOffset(p)}px)`;
    const pair = document.getElementById(`pair-${i}`);
    if (pair) pair.dataset.pos = p;
    const n = document.getElementById(`mpos-${i}`);
    if (n) n.textContent = p;
  });
  if (!animate) requestAnimationFrame(() => document.body.classList.remove("no-anim"));
}

function flash(keyId, moves) {
  const key = document.querySelector(`#face .key[data-key="${keyId}"]`);
  key?.classList.add("down");
  setTimeout(() => key?.classList.remove("down"), Math.min(300, delay() * 0.6));
  leversOf(keyId).forEach(id => {
    const el = document.querySelector(`#mech [data-lever="${id}"]`);
    const lab = document.querySelector(`#mech [data-row="${id}"]`);
    [el, lab].forEach(x => x?.classList.add("hot"));
    setTimeout(() => [el, lab].forEach(x => x?.classList.remove("hot")), Math.max(400, delay() * 0.9));
  });
  moves.forEach(([i]) => {
    const pair = document.getElementById(`pair-${i}`);
    pair?.classList.add("moved");
    setTimeout(() => pair?.classList.remove("moved"), Math.max(400, delay() * 0.9));
  });
}

// ---------------------------------------------------------------- playing keys
const delay = () => Number($("#speed").value);

function enqueue(keys, byHand = false, label = null) {
  if (byHand && state.playing) return;
  state.queue.push(...keys.map(k => ({ k, label })));
  if (!state.playing) step();
}

function step() {
  const next = state.queue.shift();
  if (!next) { state.playing = false; document.body.classList.remove("playing"); renderReadout(); return; }
  state.playing = true; document.body.classList.add("playing");
  state.label = next.label;
  doKey(next.k);
  setTimeout(step, state.queue.length ? delay() : 0);
}

function doKey(keyId) {
  const before = state.pos;
  const { pos, moves } = press(before, keyId);
  state.pos = pos;
  record(keyId, moves);
  flash(keyId, moves);
  showPositions(true);
  $("#trace").innerHTML = explain(keyId, moves);
  renderAll();
}

// building the premise as Jevons would write it, from the keys pressed
function record(keyId, moves) {
  const key = KEY[keyId];
  if (keyId === "finis") {
    state.premises = []; state.buffer = null; state.label = null;
    state.struckBy = COMBINATIONS.map(() => null);
    return;
  }
  if (!state.buffer) state.buffer = { subj: [[]], pred: [[]], side: "S", keys: [] };
  const b = state.buffer;
  b.keys.push(keyId);
  if (key.letter) {
    const arr = key.side === "S" ? b.subj : b.pred;
    const cur = arr[arr.length - 1];
    if (!cur.includes(key.letter)) cur.push(key.letter);
    if (key.side === "P") b.side = "P";
  } else if (key.op === "or") {
    (key.side === "S" ? b.subj : b.pred).push([]);
  } else if (key.op === "copula") {
    b.side = "P"; b.copula = true;
  } else if (key.op === "stop") {
    const text = bufferText(b);
    if (b.copula || b.pred.some(c => c.length)) {
      const struck = moves.filter(([, , to]) => to === 4).map(([i]) => i);
      const n = state.premises.length;
      struck.forEach(i => { state.struckBy[i] = n; });
      state.premises.push({ text, label: state.label, keys: b.keys, subj: b.subj, pred: b.pred, struck: struck.map(i => COMBINATIONS[i].label) });
    }
    state.buffer = null;
  }
}

const sideText = side => side.filter(c => c.length).map(c => c.join("")).join(" ·|· ");
function bufferText(b) {
  const s = sideText(b.subj), p = sideText(b.pred);
  if (!b.copula && !p) return s ? `${s} ?` : "";
  return `${s || "…"} = ${p || "…"}`;
}

function explain(keyId, moves) {
  const key = KEY[keyId];
  const n = (from, to) => moves.filter(([, f, t]) => f === from && t === to).length;
  const list = (from, to) => moves.filter(([, f, t]) => f === from && t === to).map(([i]) => COMBINATIONS[i].label).join(", ");
  const name = key.letter
    ? `${key.side === "S" ? L("Podmět", "Subject") : L("Přísudek", "Predicate")} <b>${key.letter}</b>`
    : `<b>${{ finis: "Finis", copula: "Is (copula)", stop: "Full Stop", or: `Or (${key.side === "S" ? L("podmět", "subject") : L("přísudek", "predicate")})` }[key.op]}</b>`;
  let what;
  if (key.letter && key.side === "S") what = n(1, 2)
    ? L(`tyče bez ${key.letter} jdou z polohy 1 do 2 — premisa o nich nic neříká (${n(1, 2)}: ${list(1, 2)})`, `rods without ${key.letter} go from 1 to 2 — the premise says nothing of them (${n(1, 2)}: ${list(1, 2)})`)
    : L("páka nezachytila žádný kolík (žádná tyč bez tohoto písmene v poloze 1)", "the lever caught no pin (no rod without this letter in position 1)");
  else if (key.letter) what = n(1, 3)
    ? L(`tyče v podmětu, ale bez ${key.letter}, jdou z 1 do 3 (${n(1, 3)}: ${list(1, 3)})`, `rods in the subject but without ${key.letter} go from 1 to 3 (${n(1, 3)}: ${list(1, 3)})`)
    : L("páka nezachytila žádný kolík", "the lever caught no pin");
  else if (key.op === "copula") what = n(3, 1) ? L(`vrací 3 → 1 (${n(3, 1)})`, `returns 3 → 1 (${n(3, 1)})`) : L("nic se nepohne (jednoduchý podmět)", "nothing moves (simple subject)");
  else if (key.op === "stop") what = L(`odložené 2 → 1 (${n(2, 1)}); protiřečící 3 → 4 a jsou vyřazeny natrvalo (${n(3, 4)}${n(3, 4) ? ": " + list(3, 4) : ""})`, `parked 2 → 1 (${n(2, 1)}); contradictory 3 → 4, struck out for good (${n(3, 4)}${n(3, 4) ? ": " + list(3, 4) : ""})`);
  else if (key.op === "or" && key.side === "P") what = L(`kdo vyhověl, jde stranou 1 → 2 (${n(1, 2)}); ostatní dostanou novou šanci 3 → 1 (${n(3, 1)})`, `those that satisfied it step aside 1 → 2 (${n(1, 2)}); the others get a new chance 3 → 1 (${n(3, 1)})`);
  else if (key.op === "or") what = L(`další možnost podmětu: 2 → 1 (${n(2, 1)}), 1 → 3 (${n(1, 3)})`, `next alternative of the subject: 2 → 1 (${n(2, 1)}), 1 → 3 (${n(1, 3)})`);
  else what = L("všechny tyče zpět do polohy 1 — tabula rasa", "every rod back to position 1 — tabula rasa");
  return `${name}: ${what}.`;
}

// ---------------------------------------------------------------- panels
function renderAll() {
  renderRecord(); renderPremises(); renderReading(); renderSlate(); renderQueryStatus(); renderReadout();
}

// ---------------------------------------------------------------- the record above the machine
// Every premise played, as Jevons wrote it and in modern notation; the premise or query being played last.
const isQuery = b => !b.copula && !b.pred.some(c => c.length);
// the typed proposition, when it differs from what was played (a converted identity), not just by "is"/"="
const norm = t => t.replace(/\s(?:is|je)\s|→/gi, " = ").replace(/\s+/g, " ").trim();
const fromLabel = p => p.label && norm(p.label) !== norm(p.text);
const modernHTML = m => `${esc(m.raw)}${m.simple ? ` <span class="eq">≡ ${esc(m.simple)}</span>` : ""}`;
function renderRecord() {
  const head = `<tr><th></th><th>${L("Jevons (1870)", "Jevons (1870)")}</th><th>${L("moderní zápis", "modern notation")}</th></tr>`;
  const rows = state.premises.map((p, n) => `<tr><td class="n">${n + 1}.</td>
    <td class="jev">${jevText(p.text)}${fromLabel(p) ? ` <span class="from">${esc(L("z", "from"))} ${jevText(p.label)}</span>` : ""}</td>
    <td class="mod">${modernHTML(modern(p.subj, p.pred))}</td></tr>`);
  const b = state.buffer;
  if (b) {
    const subj = sideText(b.subj);
    rows.push(isQuery(b)
      ? `<tr class="live"><td class="n">?</td><td class="jev">${jevText(subj || "…")} <span class="from">${L("dotaz", "query")}</span></td>
          <td class="mod">${esc(L("dotaz", "query"))}: ${esc(b.subj.filter(c => c.length).map(conjM).join(" ∨ ") || "…")}</td></tr>`
      : `<tr class="live"><td class="n">${state.premises.length + 1}.</td><td class="jev">${jevText(bufferText(b))}<span class="caret">▌</span></td>
          <td class="mod">${esc(modern(b.subj, b.pred).raw)}</td></tr>`);
  }
  $("#record").innerHTML = head + (rows.length ? rows.join("")
    : `<tr><td></td><td colspan="2" class="empty">${L("Záznam je prázdný: zahrajte premisu na klávesách, zadejte ji v panelu II nebo zvolte příklad.", "The record is empty: play a premise on the keys, type it in panel II or pick an example.")}</td></tr>`);
}

function renderPremises() {
  $("#premises").innerHTML = state.premises.length
    ? state.premises.map((p, n) => `<li><span class="jev">${esc(p.text)}</span>${fromLabel(p) ? ` <span class="from">(${esc(L("z", "from"))} ${esc(p.label)})</span>` : ""}
        <span class="struck">${p.struck.length ? `${L("škrtá", "strikes out")}: ${p.struck.map(jev).join(", ")}` : L("nic neškrtá", "strikes out nothing")}</span></li>`).join("")
    : `<li class="empty">${L("Zatím žádné. Hrajte na klávesy, zadejte premisu nebo zvolte příklad.", "None yet. Play the keys, type a premise or pick an example.")}</li>`;
}

// letters in Jevons's style: negatives in italics
const jev = s => s.split("").map(ch => (/[a-d]/.test(ch) ? `<i>${ch}</i>` : ch)).join("");
const jevText = s => esc(s).replace(/\b([A-Da-d]+)\b/g, m => jev(m));

function words(conjStr) {
  if (!state.names.some(Boolean)) return "";
  return conjStr.split(" ·|· ").map(c => c.split("").map(ch => {
    const k = TERMS.indexOf(ch.toUpperCase());
    const name = state.names[k] || ch.toUpperCase();
    return ch === ch.toUpperCase() ? name : L(`ne-${name}`, `not-${name}`);
  }).join(" · ")).join(L(" nebo ", " or "));
}

function renderReading() {
  const settled = state.pos.map(p => p !== 4);
  const gone = vanished(settled);
  const w = $("#vanished");
  w.hidden = !gone.length;
  if (gone.length) w.innerHTML = L(
    `Z čela zmizelo písmeno ${gone.map(jev).join(", ")}: premisy si odporují — takový termín by nemohl existovat (Principles 1877, s. 111).`,
    `The letter ${gone.map(jev).join(", ")} has vanished from the face: the premises contradict each other — such a term could not exist (Principles 1877, p. 111).`);
  const letters = TERMS.flatMap(T => [T, T.toLowerCase()]);
  $("#reading").innerHTML = `<tr><th>${L("termín", "term")}</th><th>${L("zbylé kombinace", "combinations left")}</th><th>${L("zjednodušeno", "simplified")}</th></tr>` +
    letters.map(l => {
      const d = describe(settled, l);
      const wd = d.empty ? "" : words(d.simple);
      return `<tr class="${d.empty ? "gone" : ""}"><td class="t"><button type="button" class="qbtn" data-q="${l}">${jev(l)}</button></td>
        <td class="full">${d.empty ? "—" : d.full.split(" ·|· ").map(jev).join(" ·|· ")}</td>
        <td class="simple">${d.empty ? L("nic — spor", "nothing — contradiction") : `${jev(l)} = ${d.simple.split(" ·|· ").map(jev).join(" ·|· ")}`}${wd ? `<div class="words">${esc(wd)}</div>` : ""}</td></tr>`;
    }).join("");
  $$("#reading .qbtn").forEach(b => b.onclick = () => query(b.dataset.q));
}

const MEANING = {
  1: ["na čele", "on the face"],
  2: ["mimo podmět", "outside the subject"],
  3: ["v podmětu, ne v přísudku", "in the subject, not in the predicate"],
  4: ["vyřazena", "struck out"],
};
function renderSlate() {
  $("#slate").innerHTML = `<tr><th>${L("kombinace", "combination")}</th><th>${L("poloha", "position")}</th><th>${L("škrtla ji premisa", "struck by premise")}</th></tr>` +
    COMBINATIONS.map((c, i) => {
      const p = state.pos[i], n = state.struckBy[i];
      return `<tr class="p${p}"><td class="combo">${jev(c.label)}</td><td><span class="pos p${p}">${p}</span> ${L(...MEANING[p])}</td>
        <td>${n != null && state.premises[n] ? `${n + 1}. ${jevText(state.premises[n].text)}` : ""}</td></tr>`;
    }).join("");
}

function renderQueryStatus() {
  const inQuery = !state.buffer?.copula && state.buffer && state.buffer.subj.some(c => c.length) && !state.buffer.pred.some(c => c.length);
  $("#q-status").innerHTML = inQuery
    ? L(`Dotaz ${jev(sideText(state.buffer.subj))}: na čele zůstal jeho popis. <b>Full Stop</b> čelo obnoví.`, `Query ${jev(sideText(state.buffer.subj))}: the face shows its description. <b>Full Stop</b> restores the face.`)
    : "";
}

// ---------------------------------------------------------------- reading the face automatically
// What the operator did by eye: which columns show letters, what they share, what follows and from which
// premises. Shown below the machine, drawn over the face, and kept up to date while it is switched on.
const nameOf = l => {
  const k = TERMS.indexOf(l.toUpperCase());
  const n = state.names[k] || l.toUpperCase();
  return l === l.toUpperCase() ? n : L(`ne-${n}`, `not-${n}`);
};
const conjWords = c => c.map(nameOf).join(L(" a ", " and "));
function sayWords(term, cons) {
  const subj = [...term].map(nameOf).join(L(" a ", " and "));
  if (!cons.length) return L(`nic není ${subj}`, `nothing is ${subj}`);
  const { common, alts } = factor(cons);
  const many = alts.length > 1 && alts.some(a => a.length > 1);
  const tail = alts.map(a => (many && a.length > 1 ? `(${conjWords(a)})` : conjWords(a))).join(L(" nebo ", " or "));
  const what = !common.length ? tail
    : !tail ? conjWords(common)
      : `${conjWords(common)} ${L("a zároveň", "and also")} ${alts.length > 1 ? `(${tail})` : tail}`;
  return L(`co je ${subj}, je ${what}`, `whatever is ${subj} is ${what}`);
}
const modernTerm = (term, cons) => (cons.length ? `${conjM([...term])} → ${factorM(cons)}` : notM([[...term]]));
const listCombos = idx => idx.map(i => jev(COMBINATIONS[i].label)).join(", ");
const settledNow = () => state.pos.map(p => p !== 4);
const premiseFaces = () => state.premises.map(p => pressAll(p.keys).map(q => q !== 4));
const splitDesc = d => d.simple.split(" ·|· ").map(c => [...c]);
const jevDesc = d => d.simple.split(" ·|· ").map(jev).join(" ·|· ");

function renderReadout() {
  const box = $("#readout"), ov = document.getElementById("read-ov");
  if (!state.readOn) { box.hidden = true; if (ov) ov.innerHTML = ""; return; }
  box.hidden = false;
  if (state.playing) { if (ov) ov.innerHTML = ""; box.classList.add("stale"); return; }
  box.classList.remove("stale");
  const r = readFace(state.pos, state.buffer);
  if (ov) ov.innerHTML = faceReadSVG(r, state.struckBy, L);
  const hide = L("Skrýt čtení", "Hide the reading");
  box.innerHTML = `<button type="button" class="close" id="read-close" title="${hide}" aria-label="${hide}">×</button>`
    + (r.mode === "open" ? readOpen() : r.mode === "query" ? readQuery(r) : readWhole(r));
  $("#read-close").onclick = () => { state.readOn = false; renderReadout(); };
  $$("#readout [data-q]").forEach(b => b.onclick = () => query(b.dataset.q));
  $$("#readout [data-stop]").forEach(b => b.onclick = () => enqueue(["stop"]));
}

function readOpen() {
  const p = jevText(bufferText(state.buffer) || "…");
  return `<h3>${L("Premisa se právě hraje", "A premise is being played")}</h3>
    <p>${L(`Na klávesách je rozehraná premisa <b>${p}</b>. Tyče v polohách 2 a 3 jsou dočasně mimo štěrbiny, takže čelo teď neukazuje výsledek.`,
    `A premise is half played on the keys: <b>${p}</b>. The rods in positions 2 and 3 are out of the slits for the moment, so the face shows no result now.`)}</p>
    <p><button type="button" class="btn sm" data-stop>Full Stop</button> ${L("premisu ukončí; čtení se pak obnoví samo.", "ends the premise; the reading then comes back by itself.")}</p>`;
}

function readWhole(r) {
  const settled = settledNow();
  const n = r.visible.length, m = r.struck.length;
  let h = `<h3>${L("Co je vidět na čele", "What the face shows")}</h3>`;
  h += `<p>${L(`Písmena ukazuje <b>${n} z 16</b> sloupců (orámované, ▼): `, `<b>${n} of 16</b> columns show letters (framed, ▼): `)}<span class="combos">${listCombos(r.visible)}</span>. ${L(
    "Každý z nich je jeden druh věcí — kombinace čtyř termínů —, který premisy připouštějí.",
    "Each of them is one kind of thing — a combination of the four terms — that the premises allow.")}</p>`;
  if (m) {
    const by = new Map();
    r.struck.forEach(i => { const k = state.struckBy[i]; if (!by.has(k)) by.set(k, []); by.get(k).push(i); });
    h += `<p>${L(`<b>${m}</b> sloupců je prázdných: tyto kombinace premisy vylučují. Číslo nad sloupcem říká, která premisa ho vyřadila:`,
      `<b>${m}</b> columns are blank: the premises exclude these combinations. The number above a column tells which premise struck it out:`)}</p><ul class="struck-by">`
      + [...by].sort((a, b) => (a[0] ?? 99) - (b[0] ?? 99)).map(([k, idx]) => `<li><span class="num">${k == null ? "×" : k + 1}</span> ${
        k != null && state.premises[k] ? jevText(state.premises[k].text) : L("bez premisy", "no premise")}: ${listCombos(idx)}</li>`).join("") + `</ul>`;
  } else {
    h += `<p>${L("Žádný sloupec není prázdný: premisy zatím nic nevylučují, možná je každá kombinace.", "No column is blank: the premises exclude nothing yet, every combination is possible.")}</p>`;
  }
  const gone = vanished(settled);
  if (gone.length) h += `<p class="warn">${L(
    `Písmeno ${gone.map(jev).join(", ")} nezůstalo v žádném sloupci (vpravo u štěrbiny je jen jeho protějšek): premisy si odporují, nebo takový termín vylučují (Principles 1877, s. 111).`,
    `The letter ${gone.map(jev).join(", ")} is left in no column (right of the slit only its contrary): the premises contradict each other or exclude such a term (Principles 1877, p. 111).`)}</p>`;
  const rs = readings(settled);
  const faces = premiseFaces();
  h += `<h4>${L("Co z toho plyne — čtení termínů (§42)", "What follows — reading the terms (§42)")}</h4>`;
  if (!rs.length) h += `<p class="hint">${L("Premisy zatím žádný termín neomezují.", "The premises do not restrict any term yet.")}</p>`;
  else {
    h += `<div class="tscroll"><table class="concl"><tr><th>Jevons</th><th>${L("moderně", "modern")}</th><th>${L("slovy", "in words")}</th><th>${L("z premis", "from premises")}</th></tr>`
      + rs.map(({ letter }) => {
        const d = describe(settled, letter);
        const cons = d.empty ? [] : consequent(letter, splitDesc(d));
        const sup = support(faces, sameUnder(settled, letter));
        const isNew = sup && sup.length > 1;
        return `<tr class="${isNew ? "new" : ""}${d.empty ? " gone" : ""}"><td class="jev"><button type="button" class="qbtn" data-q="${letter}" title="${L("dotaz", "query")} ${letter}">${jev(letter)}</button> = ${d.empty ? "0" : jevDesc(d)}</td>
          <td class="mod">${esc(cons ? modernTerm(letter, cons) : litM(letter))}</td>
          <td class="words">${esc(cons ? sayWords(letter, cons) : "")}</td>
          <td class="src">${sup ? sup.map(j => j + 1).join(", ") : "—"}${isNew ? ` <span class="tag">${L("nový závěr", "new conclusion")}</span>` : ""}</td></tr>`;
      }).join("") + `</table></div>`;
    h += `<p class="hint small">${L(
      "„Nový závěr“ neříká žádná premisa sama: plyne teprve z jejich spojení — to je inference, kterou stroj provedl. „0“ = takový termín nemůže existovat. Písmeno v prvním sloupci položí na stroji dotaz.",
      "A “new conclusion” is said by no premise alone: it follows only from them together — this is the inference the machine has made. “0” = no such term can exist. The letter in the first column puts the query on the machine.")}</p>`;
  }
  const free = TERMS.filter((T, k) => freeTerm(settled, k));
  if (free.length && free.length < 4 && m) h += `<p class="hint small">${L(
    `O ${free.length > 1 ? "termínech" : "termínu"} ${free.join(", ")} premisy nic neříkají (ke každému sloupci s ním je vidět i týž sloupec s jeho záporem), proto v tabulce chybí.`,
    `The premises say nothing of ${free.join(", ")} (every column with it has the same column with its negative beside it on the face), so it is not in the table.`)}</p>`;
  return h;
}

function readQuery(r) {
  const settled = settledNow();
  const q = r.query.join("");
  let h = `<h3>${L(`Dotaz ${jev(q)} — co je vidět`, `Query ${jev(q)} — what the face shows`)}</h3>`;
  h += `<p>${L(`Klávesa podmětu ${jev(q)} odsunula do polohy 2 všechny tyče, které ${jev(q)} nemají (nad sloupcem ·). Na čele zůstaly jen kombinace s ${jev(q)}, které premisy připouštějí`,
    `The subject key ${jev(q)} sent every rod without ${jev(q)} to position 2 (· above the column). The face keeps only the combinations with ${jev(q)} that the premises allow`)}: ${r.visible.length ? `<span class="combos">${listCombos(r.visible)}</span>` : "—"}.</p>`;
  if (!r.visible.length) {
    h += `<p class="warn">${L(`Pod ${jev(q)} nezůstal žádný sloupec: podle premis nic takového nemůže existovat (${jev(q)} = 0).`, `No column is left under ${jev(q)}: by the premises there can be no such thing (${jev(q)} = 0).`)}</p>`;
  } else {
    h += `<p>${L("Čtěte štěrbinu po štěrbině; vpravo od okna je, co mají všechny viditelné sloupce společné:", "Read slit by slit; right of the window is what all the visible columns share:")}</p><ul class="rowread">`
      + TERMS.map((T, k) => {
        const v = r.rows[k];
        if (r.query.some(l => l.toUpperCase() === T)) return `<li><b>${jev(v)}</b> — ${L("klávesa dotazu", "the query key")}</li>`;
        if (v) return `<li><b>${jev(v)}</b> — ${L(`ve všech viditelných sloupcích ${jev(v)}`, `${jev(v)} in every visible column`)}: ${esc(sayWords(q, [[v]]))} <span class="mod">(${esc(`${conjM([...q])} → ${litM(v)}`)})</span></li>`;
        return `<li><b>?</b> — ${L(`jednou ${T}, jindy ${jev(T.toLowerCase())}: o ${T} u ${jev(q)} tento řádek sám nic neříká`, `${T} in some, ${jev(T.toLowerCase())} in others: this slit alone says nothing of ${T} for ${jev(q)}`)}</li>`;
      }).join("") + `</ul>`;
    const d = describe(settled, q);
    const cons = consequent(q, splitDesc(d));
    h += `<p class="sum">${L("Popis", "Description")}: <b>${jev(q)} = ${jevDesc(d)}</b>`
      + (cons ? ` · <span class="mod">${esc(modernTerm(q, cons))}</span> · <i>${esc(sayWords(q, cons))}</i>`
        : ` · ${L(`o ${jev(q)} z premis nic dalšího neplyne`, `nothing more follows of ${jev(q)} from the premises`)}`) + `</p>`;
    if (cons && cons.length > 1) h += `<p class="hint small">${L(
      "Kde se viditelné sloupce liší, dává čtení alternativy ·|· (nebo): sloupce se seskupí podle toho, co mají společné.",
      "Where the visible columns differ, the reading gives alternatives ·|· (or): the columns group by what they share.")}</p>`;
  }
  h += `<p><button type="button" class="btn sm" data-stop>Full Stop</button> ${L("vrátí skryté sloupce (§42).", "brings the hidden columns back (§42).")}</p>`;
  return h;
}

function query(text) {
  try {
    const conj = parseConjunction(text);
    const keys = [];
    if (state.buffer) keys.push("stop");          // close a query or premise left open
    keys.push(...queryKeys(conj));
    enqueue(keys, false, null);
  } catch (e) { $("#q-status").textContent = e.message; }
}

// ---------------------------------------------------------------- forms, examples, names
function playProposition(text, label = text) {
  const prop = parseProposition(text);
  const keys = [];
  if (state.buffer) keys.push("stop");
  keys.push(...keysForEquation(prop));
  enqueue(keys, false, label);
  return prop;
}

function renderExamples() {
  $("#examples").innerHTML = EXAMPLES.map(ex => `<li><button type="button" class="btn ex" data-ex="${ex.id}">${esc(ex[`title`][state.lang])}</button>
    <div class="ex-note">${jevText(ex.note[state.lang])}<br><a href="${ex.page}" target="_blank" rel="noopener">${esc(ex.src)}</a>
    · <span class="keys">${ex.premises.map(esc).join(" ; ")}</span></div></li>`).join("");
  $$("#examples .ex").forEach(b => b.onclick = () => {
    const ex = EXAMPLES.find(e => e.id === b.dataset.ex);
    if (state.playing) return;
    state.names = [...ex.names[state.lang]];
    renderNames();
    enqueue(["finis"]);
    ex.premises.forEach(p => playProposition(p));
  });
}

function renderNames() {
  $("#names").innerHTML = TERMS.map((T, k) => `<label><b>${T}</b> <input type="text" data-k="${k}" value="${esc(state.names[k])}" placeholder="${L("např.", "e.g.")} ${esc(L(["železo", "kov", "prvek", "látka"][k], ["iron", "metal", "element", "substance"][k]))}"></label>`).join("")
    + `<p class="hint small">${L("Jevons v článku používá holá písmena; jména jsou jen pro čtení výsledku.", "Jevons uses bare letters in the paper; the names only help reading the result.")}</p>`;
  $$("#names input").forEach(inp => inp.oninput = () => { state.names[+inp.dataset.k] = inp.value.trim(); renderReading(); });
}

function renderFontes() {
  const F = [
    ["W. S. Jevons, On the Mechanical Performance of Logical Inference, Phil. Trans. R. Soc. 160 (1870) 497–518, pl. XXXII–XXXIV", "https://archive.org/details/philtrans01714956"],
    ["W. S. Jevons, The Principles of Science, 1874, vol. I, pp. 119–130", "https://archive.org/details/principlesofscie01jevouoft"],
    ["W. S. Jevons, The Principles of Science, 2nd ed. 1877, pp. 93–113", "https://archive.org/details/ajn1869.0001.001.umich.edu"],
    ["W. S. Jevons, Pure Logic, 1864, ch. XI", "https://archive.org/details/purelogicorlogi00jevogoog"],
    ["W. S. Jevons, The Substitution of Similars, 1869 (logical abacus)", "https://archive.org/details/substitutionofsi00jevorich"],
    [L("History of Science Museum, Oxford, inv. 18230 — dochovaný stroj", "History of Science Museum, Oxford, inv. 18230 — the surviving machine"), "https://www.hsm.ox.ac.uk/collections-online#/item/hsm-catalogue-6547"],
    ["L. Barrett, M. Connell, Jevons and the Logic ‘Piano’, The Rutherford Journal 1 (2005)", "https://rutherfordjournal.org/article010103.html"],
    ["D. E. Dunning, Logical Piano Lessons, Computer History Museum, 2022", "https://computerhistory.org/blog/logical-piano-lessons/"],
    ["W. Aspray (ed.), Computing Before Computers, 1990, ch. 3 Logic Machines", "https://ed-thelen.org/comp-hist/CBC-Ch-03.pdf"],
    ["J. Venn, Symbolic Logic, 1881, ch. V", "https://archive.org/details/symboliclogic00venniala"],
  ];
  $("#fontes").innerHTML = F.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("");
}

function renderQueryButtons() {
  $("#query").innerHTML = TERMS.flatMap(T => [T, T.toLowerCase()])
    .map(l => `<button type="button" class="btn sm qk" data-q="${l}">${jev(l)}</button>`).join("");
  $$("#query .qk").forEach(b => b.onclick = () => query(b.dataset.q));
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

// ---------------------------------------------------------------- init
function init() {
  $$("[data-lang]").forEach(b => b.onclick = () => { state.lang = b.dataset.lang; applyLang(); renderExamples(); renderNames(); renderFontes(); });
  $("#cutaway").onchange = e => document.body.classList.toggle("cutaway", e.target.checked);
  $("#prop-form").onsubmit = e => {
    e.preventDefault();
    const text = $("#prop").value.trim();
    const err = $("#prop-err");
    err.hidden = true;
    if (!text || state.playing) return;
    try {
      const prop = playProposition(text);
      if (!prop.oneWay && converseNeeded(prop)) {
        err.hidden = false; err.className = "note";
        err.textContent = L("Rovnost se hraje dvakrát: jak stojí a obráceně (stroj čte premisu jen jedním směrem, §50).", "The identity is played twice: as it stands and converted (the machine reads a premise one way only, §50).");
      }
    } catch (ex) {
      err.hidden = false; err.className = "err";
      err.textContent = L(`Nerozumím: ${ex.message}. Použijte písmena A–D, a–d, „=“ nebo „is“ a ·|·.`, `Cannot read: ${ex.message}. Use the letters A–D, a–d, “=” or “is”, and ·|·.`);
    }
  };
  $$(".insert [data-ins]").forEach(b => b.onclick = () => {
    const inp = $("#prop");
    const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? s;
    inp.value = inp.value.slice(0, s) + b.dataset.ins + inp.value.slice(e);
    inp.focus(); inp.selectionStart = inp.selectionEnd = s + b.dataset.ins.length;
  });
  $("#q-form").onsubmit = e => { e.preventDefault(); const t = $("#q").value.trim(); if (t) query(t); };
  $("#restore").onclick = () => enqueue(["stop"]);
  $("#read-btn").onclick = () => {
    state.readOn = true;
    const b = state.buffer;
    // "run the computation": a premise left open is finished with Full Stop first (§41); a query stays
    if (b && !state.playing && (b.copula || b.pred.some(c => c.length))) enqueue(["stop"]);
    else renderReadout();
    $("#readout").scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  renderQueryButtons(); renderExamples(); renderNames(); renderFontes();
  applyLang();
  renderMachines("logic-piano", "../");
}

init();
