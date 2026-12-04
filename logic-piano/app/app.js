import {
  COMBINATIONS, TERMS, parseProposition, parseConjunction, describe, vanished, formatConj,
} from "./logic.js";
import { KEY, press, neutral, keysForEquation, queryKeys, converseNeeded } from "./machine.js";
import { faceSVG, mechSVG, faceOffset, mechOffset, leversOf } from "./view.js";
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
  if (!next) { state.playing = false; document.body.classList.remove("playing"); return; }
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
      state.premises.push({ text, label: state.label, keys: b.keys, struck: struck.map(i => COMBINATIONS[i].label) });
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
  renderBuffer(); renderPremises(); renderReading(); renderSlate(); renderQueryStatus();
}

function renderBuffer() {
  $("#buffer").textContent = state.buffer ? (bufferText(state.buffer) || "…") : "—";
}

function renderPremises() {
  $("#premises").innerHTML = state.premises.length
    ? state.premises.map((p, n) => `<li><span class="jev">${esc(p.text)}</span>${p.label && p.label !== p.text ? ` <span class="from">(${esc(L("z", "from"))} ${esc(p.label)})</span>` : ""}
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
  renderQueryButtons(); renderExamples(); renderNames(); renderFontes();
  applyLang();
  renderMachines("logic-piano", "../");
}

init();
