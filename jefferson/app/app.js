// The wheel cypher in two eras: Jefferson's (before 1802) and Bazeries' (1891). State, the panels and cs/en.
// The model is in cipher.js (and bazeries.js for Bazeries' wheels, key and conventions), the drawings in view.js.
import {
  SEED, makeWheels, rng, numericalOrder, randomOrder, isOrder, normalize, blocks, setLine, row,
  rows, makeScorer, recogniserCurve, factorial, attack, cribCandidates,
} from "./cipher.js";
import { BAZ_WHEELS, TABLES, N_BAZ, keyOrder, encodeText, decodeText } from "./bazeries.js";
import * as EN from "./data/english.js";
import * as FR from "./data/french.js";
import { drawCylinder, drawCurve } from "./view.js";
import { T } from "./i18n.js";

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const mod = (a, n) => ((a % n) + n) % n;
// 6.0 · 10¹⁷
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sci = big => { const [m, e] = Number(big).toExponential(1).split("e+"); return `${m} · 10${[...e].map(d => SUP[+d]).join("")}`; };
const rand = rng(Date.now() % 2147483647);

// ---------------------------------------------------------------- the two devices
const DEVICES = {
  jefferson: {
    id: "jefferson", n: 36, sides: 26, crib: 16, score: makeScorer(EN.UNI, EN.BIG), sample: EN.SAMPLE,
    lengths: [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36],
    // letters only; figures are counted and left out
    prep: t => { const x = normalize(t); return { letters: x.letters, figures: x.figures, numbers: 0 }; },
    cipherLetters: t => normalize(t).letters,
    presets: [
      { id: "tj", cs: "Jeffersonův příklad", en: "Jefferson's example", text: "your favor of the twenty second is recieved" },
      { id: "lagado", cs: "Gulliver v Lagadu", en: "Gulliver at Lagado", text: "the first professor I saw was in a very large room with forty pupils about him" },
      { id: "cz", cs: "česky", en: "in Czech", text: "Zítra ráno vyjedeme do Prahy, zprávu doručte jen panu ministrovi." },
    ],
  },
  bazeries: {
    id: "bazeries", n: N_BAZ, sides: 25, crib: 12, score: makeScorer(FR.UNI, FR.BIG), sample: FR.SAMPLE,
    lengths: [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20],
    // accents dropped, W as VV, numbers and the full stop by the K convention
    prep: t => { const x = encodeText(t); return { letters: x.letters, figures: 0, numbers: x.numbers }; },
    cipherLetters: t => normalize(t).letters.replace(/w/g, "vv"),
    presets: [
      { id: "fig", cs: "obrázek na s. 252", en: "the figure on p. 252", text: "Je suis indéchiffrable" },
      { id: "army", cs: "s čísly", en: "with numbers", text: "Le 7e corps partira demain à 5 heures avec 2500 hommes. Attendez les ordres." },
      { id: "verne", cs: "Verne", en: "Verne", text: "Ainsi donc Phileas Fogg avait gagné son pari. Il avait accompli en quatre-vingts jours ce voyage autour du monde!" },
    ],
  },
};
const KEYWORD = "BATAILLON";   // Bazeries' example (p. 254)

const fresh = id => ({
  order: id === "bazeries" ? keyOrder(KEYWORD) : numericalOrder(DEVICES[id].n), rot: new Array(DEVICES[id].n).fill(0),
  view: 0, plain: DEVICES[id].presets[0].text, cipherIn: "", block: { enc: 0, dec: 0 }, enc: [], dec: [],
  sel: null, set: null, pick: null, keyMsg: "", keyWord: KEYWORD, mode: "enc", status: "idle", statusArg: [],
});
const KEPT = Object.keys(fresh("jefferson"));
const store = {};

const ui = {
  lang: "cs", dev: "jefferson", seed: SEED, wheels: makeWheels(SEED), turning: -1, timer: null, sortRows: false,
  ...fresh("jefferson"),
};
const D = () => DEVICES[ui.dev];
const S = () => D().sides;
const L = () => T[ui.lang];

// ---------------------------------------------------------------- the texts and their blocks
const encText = () => D().prep(ui.plain);
const decLetters = () => D().cipherLetters(ui.cipherIn);
const encBlocks = () => blocks(encText().letters, D().n);
const decBlocks = () => blocks(decLetters(), D().n);
const curBlocks = () => (ui.mode === "enc" ? encBlocks() : decBlocks());
const curIdx = () => Math.min(ui.block[ui.mode], Math.max(0, curBlocks().length - 1));
const curBlock = () => curBlocks()[curIdx()] || "";
// the line is "set" when it still spells the current block
const isSet = () => ui.set && ui.set.mode === ui.mode && ui.set.j === curIdx() && curBlock() &&
  row(ui.wheels, ui.order, ui.rot, 0, curBlock().length) === curBlock();
const activeLen = () => (curBlock().length || D().n);

// Bazeries (p. 256): a remainder of "cinq ou six lettres", or a line with many letters standing for numbers,
// is best copied from the line just above or below the fork. "Many" is ours: a third of the line or more.
function shortWhy(j = curIdx(), mode = ui.mode) {
  if (ui.dev !== "bazeries") return null;
  const bs = mode === "enc" ? encBlocks() : decBlocks(), b = bs[j];
  if (!b) return null;
  if (b.length <= 6) return "len";
  if (mode === "enc") {
    const all = encText().letters, from = j * D().n, to = from + b.length;
    let inNum = 0;
    for (const m of all.matchAll(/kk[a-q]+kk/g)) inNum += Math.max(0, Math.min(to, m.index + m[0].length) - Math.max(from, m.index));
    if (inNum * 3 >= b.length) return "num";
  }
  return null;
}
const nearLines = why => (why ? [1, S() - 1] : []);

function setStatus(key, ...arg) { ui.status = key; ui.statusArg = arg; }

// ---------------------------------------------------------------- turning the wheels
function stopTurning() { clearTimeout(ui.timer); ui.timer = null; ui.turning = -1; }

// "I turn the 1st. wheel till the letter y. presents itself …": one wheel after another, a step at a time
function setLineAnimated() {
  stopTurning();
  const b = curBlock();
  if (!b) return;
  const target = setLine(ui.wheels, ui.order, b, ui.rot), n = S(), half = n / 2;
  ui.view = 0; ui.sel = null; ui.set = null;
  let i = 0;
  const tick = () => {
    while (i < b.length && ui.rot[i] === target[i]) i++;
    if (i >= b.length) {
      ui.turning = -1; ui.timer = null;
      ui.set = { mode: ui.mode, j: curIdx() };
      setStatus(ui.mode === "enc" ? "setEnc" : "setDec");
      renderAll();
      return;
    }
    // a wheel turns in up to three moves, the shorter way round
    ui.turning = i;
    const d = mod(target[i] - ui.rot[i], n), step = Math.ceil((d <= half ? d : n - d) / 3);
    ui.rot[i] = d <= half ? mod(ui.rot[i] + Math.min(step, d), n) : mod(ui.rot[i] - Math.min(step, n - d), n);
    setStatus("turning", i);
    renderCylinder(); renderStatus();
    ui.timer = setTimeout(tick, 24);
  };
  tick();
}

function setLineNow(j, mode = ui.mode) {
  const b = (mode === "enc" ? encBlocks() : decBlocks())[j];
  ui.rot = setLine(ui.wheels, ui.order, b, ui.rot);
  ui.set = { mode, j };
}

function turnWheel(i, by) {
  stopTurning();
  ui.rot[i] = mod(ui.rot[i] + by, S());
  ui.sel = null;
  if (ui.set && !isSet()) { ui.set = null; setStatus("moved"); }
  renderAll();
}

// ---------------------------------------------------------------- choosing a line
function choose(r) {
  if (r === 0) return;
  if (!isSet()) { ui.sel = r; renderAll(); return; }
  const j = curIdx(), text = row(ui.wheels, ui.order, ui.rot, r, curBlock().length);
  ui.sel = r;
  if (ui.mode === "enc") { ui.enc[j] = { k: r, c: text }; setStatus("chosenEnc", r, j); }
  else { ui.dec[j] = { r, p: text }; setStatus("chosenDec", r, j); }
  renderAll();
}

// any line but the set one, or (Bazeries' rule) one of the two next to the fork
const lotLine = why => (why ? (rand() < 0.5 ? 1 : S() - 1) : 1 + Math.floor(rand() * (S() - 1)));

function bestLine(why) {
  const b = curBlock(), cands = why === "len" ? nearLines(why) : Array.from({ length: S() - 1 }, (_, i) => i + 1);
  let best = cands[0], bs = -Infinity;
  for (const r of cands) { const s = D().score(row(ui.wheels, ui.order, ui.rot, r, b.length)); if (s > bs) { bs = s; best = r; } }
  return best;
}

function encipherAll() {
  stopTurning();
  const bs = encBlocks();
  ui.enc = bs.map((b, j) => { setLineNow(j, "enc"); const k = lotLine(shortWhy(j, "enc")); return { k, c: row(ui.wheels, ui.order, ui.rot, k, b.length) }; });
  ui.block.enc = Math.max(0, bs.length - 1);
  ui.sel = ui.enc.length ? ui.enc[ui.enc.length - 1].k : null;
  setStatus("chosenEnc", ui.sel, ui.block.enc);
  renderAll();
}

function decipherAll() {
  stopTurning();
  const bs = decBlocks();
  ui.dec = bs.map((b, j) => { ui.block.dec = j; setLineNow(j, "dec"); const r = bestLine(shortWhy(j, "dec")); return { r, p: row(ui.wheels, ui.order, ui.rot, r, b.length) }; });
  ui.block.dec = Math.max(0, bs.length - 1);
  ui.sel = ui.dec.length ? ui.dec[ui.dec.length - 1].r : null;
  setStatus("chosenDec", ui.sel, ui.block.dec);
  renderAll();
}

// ---------------------------------------------------------------- the key
function newKey(order) {
  stopTurning();
  ui.order = order;
  ui.enc = []; ui.dec = []; ui.set = null; ui.sel = null; ui.pick = null;
  ui.rot = new Array(D().n).fill(0);
  ui.keyMsg = L().keyChanged;
  setStatus("idle");
  renderAll();
}

function pickWheel(i) {
  if (ui.pick === null) { ui.pick = i; ui.keyMsg = L().swapHint(i); renderKey(); return; }
  const o = [...ui.order];
  [o[ui.pick], o[i]] = [o[i], o[ui.pick]];
  if (ui.pick === i) { ui.pick = null; ui.keyMsg = ""; renderKey(); return; }
  newKey(o);
}

// ---------------------------------------------------------------- the device in use
function useDevice(id, { keepHash = false } = {}) {
  if (!DEVICES[id]) id = "jefferson";
  stopTurning();
  store[ui.dev] = Object.fromEntries(KEPT.map(k => [k, ui[k]]));
  Object.assign(ui, store[id] || fresh(id));
  ui.dev = id;
  ui.wheels = id === "bazeries" ? BAZ_WHEELS : makeWheels(ui.seed);
  document.body.dataset.dev = id;
  $("#plain").value = ui.plain;
  $("#cipherIn").value = ui.cipherIn;
  $("#keyWord").value = ui.keyWord;
  for (const x of ["#atkCipher", "#crib"]) $(x).dataset.user = "";
  if (!keepHash) history.replaceState(null, "", id === "bazeries" ? "#bazeries" : location.pathname + location.search);
  renderAll();
}

// The figure of p. 252: the wheels in their numerical order, the line JE SUIS INDECHIFFRABLE.
function showFigure() {
  if (ui.dev !== "bazeries") useDevice("bazeries");
  ui.mode = "enc"; ui.plain = DEVICES.bazeries.presets[0].text; $("#plain").value = ui.plain;
  ui.order = numericalOrder(N_BAZ); ui.enc = []; ui.dec = []; ui.block.enc = 0; ui.pick = null; ui.keyMsg = "";
  setLineNow(0, "enc"); ui.view = 0; ui.sel = null;
  setStatus("setEnc");
  renderAll();
  $("#cylinder").scrollIntoView({ behavior: "smooth", block: "center" });
}

// ---------------------------------------------------------------- rendering
function renderCylinder() {
  const Lx = L();
  drawCylinder($("#cylinder"), {
    wheels: ui.wheels, order: ui.order, rot: ui.rot, view: ui.view, len: activeLen(), sel: ui.sel, turning: ui.turning,
    near: nearLines(shortWhy()), kind: ui.dev, L: { ...Lx, ...Lx.parts[ui.dev] },
    onLetter: (i, r) => turnWheel(i, r), onWheel: (i, d) => turnWheel(i, d),
  });
}

function renderStatus() {
  const s = L().status[ui.status], arg = ["setEnc", "setDec"].includes(ui.status) ? [D()] : ui.statusArg;
  const why = shortWhy();
  $("#status").textContent = (typeof s === "function" ? s(...arg) : s) + (why && ui.status !== "turning" ? ` ${L().short(why)}` : "");
  // the step of the source text that is being done
  let step = { idle: "key", turning: "set", setEnc: "copy", chosenEnc: "copy", setDec: "read", chosenDec: "read", moved: "set" }[ui.status];
  if (why && step !== "key" && step !== "set") step = "rest";
  $$(".jt [data-step]").forEach(n => n.classList.toggle("now", n.dataset.step === step));
}

// the letters that go on the cylinder, numbers and stops in their K frames
const kMark = s => esc(s).replace(/kk[a-q]+kk|k(?:ai|[a-j])k/g, m => `<b class="kc">${m}</b>`);

function renderWork() {
  const enc = ui.mode === "enc", d = D();
  $("#encPane").hidden = !enc; $("#decPane").hidden = enc;
  $("#tabEnc").setAttribute("aria-selected", enc); $("#tabDec").setAttribute("aria-selected", !enc);
  const t = enc ? encText() : { letters: decLetters(), figures: 0, numbers: 0 }, bs = blocks(t.letters, d.n), j = curIdx();
  $(enc ? "#encInfo" : "#decInfo").textContent = t.letters.length ? L().letters(d, t.letters.length, bs.length, t.figures, t.numbers) : L().noText;
  $(enc ? "#encBlock" : "#decBlock").textContent = bs.length ? L().block(j, bs.length) : "–";
  if (enc) $("#encStream").innerHTML = ui.dev === "bazeries" ? kMark(t.letters) : "";
  $("#presets").innerHTML = d.presets.map(p => `<button type="button" class="chip${d.prep(p.text).letters === t.letters && enc ? " on" : ""}" data-p="${p.id}">${esc(p[ui.lang])}</button>`).join("");
  $$("#presets [data-p]").forEach(b => b.onclick = () => { ui.plain = d.presets.find(p => p.id === b.dataset.p).text; $("#plain").value = ui.plain; textChanged(); });
  const outBlocks = (list, key) => bs.map((_, i) => list[i]
    ? `<span class="blk${i === j ? " cur" : ""}" data-j="${i}" title="+${list[i][key === "c" ? "k" : "r"]}">${list[i][key]}</span>`
    : `<span class="blk miss${i === j ? " cur" : ""}" data-j="${i}">${L().pending}</span>`).join(" ");
  if (enc) $("#encOut").innerHTML = outBlocks(ui.enc, "c");
  else {
    $("#decOut").innerHTML = outBlocks(ui.dec, "p");
    const read = ui.dec.filter(Boolean).map(x => x.p).join("");
    $("#decText").innerHTML = ui.dev === "bazeries" && read ? `<span class="lbl">${esc(L().decoded)}</span> ${esc(decodeText(read))}` : "";
  }
  $$(".out .blk").forEach(s => s.onclick = () => { ui.block[ui.mode] = +s.dataset.j; ui.sel = null; renderAll(); });
  $("#send").disabled = !ui.enc.length || ui.enc.some(x => !x) || ui.enc.length < encBlocks().length;
}

function renderRows() {
  const enc = ui.mode === "enc", len = activeLen(), set = isSet(), d = D(), near = nearLines(shortWhy());
  $("#rowsHead").textContent = `3 · ${enc ? L().rowsHeadEnc : L().rowsHeadDec}`;
  const all = rows(ui.wheels, ui.order, ui.rot, len).map((text, r) => ({ r, text, s: d.score(text) }));
  const others = all.slice(1), lo = Math.min(...others.map(x => x.s)), hi = Math.max(...all.map(x => x.s));
  const best = others.reduce((a, b) => (b.s > a.s ? b : a)).r;
  const list = ui.sortRows ? [all[0], ...others.sort((a, b) => b.s - a.s)] : all;
  const chosen = enc ? ui.enc[curIdx()]?.k : ui.dec[curIdx()]?.r;
  $("#rows").innerHTML = list.map(x => {
    const w = hi > lo ? Math.max(2, ((x.s - lo) / (hi - lo)) * 100) : 0;
    const cls = [x.r === 0 ? "setline" : "", x.r === ui.sel ? "sel" : "", set && x.r === chosen ? "chosen" : "", !enc && x.r === best ? "best" : "", near.includes(x.r) ? "near" : ""].join(" ");
    return `<li class="${cls}" data-r="${x.r}" ${x.r ? 'tabindex="0" role="button"' : ""}><span class="rn">${L().line(d, x.r)}</span><span class="tx">${x.text}</span><span class="bar"><i style="width:${w.toFixed(0)}%"></i></span>${!enc && x.r === best ? `<span class="bt" title="${L().best}">★</span>` : ""}</li>`;
  }).join("");
  $$("#rows li[data-r]").forEach(li => {
    const r = +li.dataset.r;
    if (!r) return;
    li.onclick = () => choose(r);
    li.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(r); } };
  });
}

function renderKey() {
  const d = D();
  $("#order").innerHTML = ui.order.map((w, i) => `<button type="button" class="wh${ui.pick === i ? " pick" : ""}" data-i="${i}" title="${L().pos} ${i + 1}"><small>${i + 1}</small>${w}</button>`).join("");
  $$("#order .wh").forEach(b => b.onclick = () => pickWheel(+b.dataset.i));
  if (document.activeElement !== $("#ordText")) $("#ordText").value = ui.order.join(" ");
  $("#keyMsg").textContent = ui.keyMsg;
  const f = factorial(d.n);
  $("#keyCount").textContent = L().keyCount(d, f.toLocaleString(ui.lang === "cs" ? "cs" : "en"), Math.log10(Number(f)).toFixed(7));
  $("#ordNumN").textContent = d.n;
  if (ui.dev === "bazeries") {
    // his table of p. 254: the word repeated to twenty letters, the numbers under it
    const w = ui.keyWord.toLowerCase().normalize("NFD").replace(/[^a-z]/g, ""), o = keyOrder(ui.keyWord);
    const s = w ? w.repeat(Math.ceil(N_BAZ / w.length)).slice(0, N_BAZ).toUpperCase() : "";
    const same = o && o.every((v, i) => v === ui.order[i]);
    $("#keyTable").innerHTML = o ? `<tr><th>${L().wordRow}</th>${[...s].map(c => `<td>${c}</td>`).join("")}</tr><tr><th>${L().numRow}</th>${o.map(v => `<td>${v}</td>`).join("")}</tr>` : "";
    $("#keyTable").classList.toggle("stale", !same);
    $("#alpha").innerHTML = `<tbody>${TABLES.map(t => `<tr title="${esc(t.fr)}"><th>${t.n}${t.letter ? ` <small>${t.letter}</small>` : ""}</th>${[...t.alpha].map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`;
    $("#mottoes").innerHTML = TABLES.map(t => `<li value="${t.n}">${t.letter ? `<b>${t.letter}</b> ` : ""}<i>${esc(t.fr)}</i></li>`).join("");
  } else {
    $("#alpha").innerHTML = `<tbody>${ui.wheels.map((a, w) => `<tr><th>${w + 1}</th>${[...a].map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }
}

const curves = {};
function renderCurve() {
  const d = D();
  if (!curves[ui.dev + ui.seed]) curves[ui.dev + ui.seed] = recogniserCurve(ui.wheels, d.score, d.sample, { lengths: d.lengths, samples: 160 });
  const n = curBlock().length;
  drawCurve($("#curve"), curves[ui.dev + ui.seed], { now: n || null, L: L() });
  $("#curveNow").textContent = n ? L().curveNow(n) : "";
}

// The attack takes the current cipher block and a guessed beginning; the true key is the one in use.
function renderAttack() {
  const d = D(), c = d.cipherLetters($("#atkCipher").value), crib = d.prep($("#crib").value).letters;
  const box = $("#offsets");
  if (!c || !crib) { $("#atkMsg").textContent = L().attackNone; box.innerHTML = ""; $("#atkSum").textContent = ""; $("#cands").innerHTML = ""; $("#atkCandHead").textContent = ""; return; }
  $("#atkMsg").textContent = crib.length > c.length ? L().attackShort : "";
  const res = attack(ui.wheels, c, crib), Lc = Math.min(c.length, crib.length);
  box.innerHTML = res.map(x => `<div class="off${x.ways ? " fit" : ""}"><b>+${x.k}</b><span>${L().attackRow(x.k, x.empty, x.ways)}</span></div>`).join("");
  const fits = res.filter(x => x.ways);
  let all = 1n;
  for (let i = 0; i < Lc; i++) all *= BigInt(d.n - i);
  $("#atkSum").textContent = L().attackSum(fits.map(x => x.k), Lc, fits[0]?.ways || 0, sci(all));
  if (fits.length === 1) {
    const cands = cribCandidates(ui.wheels, c.slice(0, Lc), crib.slice(0, Lc), fits[0].k);
    $("#atkCandHead").textContent = L().attackCand;
    $("#cands").innerHTML = cands.map((ws, i) => `<div><b>${i + 1}</b> <span class="pl">${crib[i]}→${c[i]}</span> ${ws.map(w => `<span class="${w === ui.order[i] ? "true" : ""}">${w}</span>`).join(" ")}</div>`).join("");
  } else { $("#atkCandHead").textContent = ""; $("#cands").innerHTML = ""; }
}

function syncAttackInputs() {
  // by default: the first block of the cipher just made and the first letters of its message
  const c = ui.enc[0]?.c || "";
  if (!$("#atkCipher").dataset.user) $("#atkCipher").value = c;
  if (!$("#crib").dataset.user) $("#crib").value = encText().letters.slice(0, D().crib);
}

function renderAll() {
  renderCylinder(); renderStatus(); renderWork(); renderRows(); renderKey(); renderCurve();
  syncAttackInputs(); renderAttack();
  $$("[data-device]").forEach(b => b.setAttribute("aria-selected", b.dataset.device === ui.dev));
}

function applyLang() {
  document.documentElement.lang = ui.lang;
  $$("[data-cs]").forEach(n => { n.textContent = n.dataset[ui.lang]; });
  $$("[data-cs-title]").forEach(n => { n.title = n.dataset[`${ui.lang}Title`]; });
  $$("[data-lang-block]").forEach(n => { n.hidden = n.dataset.langBlock !== ui.lang; });
  $$("[data-lang]").forEach(b => b.classList.toggle("on", b.dataset.lang === ui.lang));
  if (ui.keyMsg) ui.keyMsg = "";
  renderAll();
  renderMachines("jefferson", "../");
}

// ---------------------------------------------------------------- the collection footer
async function renderMachines(self, base) {
  const box = document.getElementById("machines");
  if (!box) return;
  try {
    const r = await fetch(`${base}machines.json`);
    if (!r.ok) return;
    const others = (await r.json()).filter(m => m.id !== self);
    const lang = document.documentElement.lang === "en" ? "en" : "cs";
    box.innerHTML = `<span aria-hidden="true">·</span> <a href="${base}">${lang === "cs" ? "Machinae mirabiles — sbírka strojů" : "Machinae mirabiles — the collection"}</a>: ` +
      others.map(m => `<a href="${base}${esc(m.path)}">${esc(m.title[lang])} (${m.year})</a>`).join(", ");
  } catch { /* no list */ }
}

function textChanged() {
  stopTurning();
  ui.plain = $("#plain").value;
  ui.enc = []; ui.block.enc = 0; ui.set = null; ui.sel = null;
  setStatus("idle");
  renderAll();
}

function init() {
  $$("[data-lang]").forEach(b => b.onclick = () => { ui.lang = b.dataset.lang; applyLang(); });
  $$("[data-device]").forEach(b => b.onclick = () => { if (b.dataset.device !== ui.dev) useDevice(b.dataset.device); });
  $$("[data-mode]").forEach(b => b.onclick = () => { stopTurning(); ui.mode = b.dataset.mode; ui.sel = null; setStatus(isSet() ? (ui.mode === "enc" ? "setEnc" : "setDec") : "idle"); renderAll(); });
  $("#plain").value = ui.plain;
  $("#plain").oninput = textChanged;
  $("#cipherIn").oninput = () => { stopTurning(); ui.cipherIn = $("#cipherIn").value; ui.dec = []; ui.block.dec = 0; ui.set = null; ui.sel = null; setStatus("idle"); renderAll(); };
  $$("[data-nav]").forEach(b => b.onclick = () => {
    const n = curBlocks().length;
    if (!n) return;
    stopTurning();
    ui.block[ui.mode] = mod(curIdx() + +b.dataset.nav, n); ui.sel = null;
    setStatus("idle");
    renderAll();
  });
  $("#encSet").onclick = setLineAnimated;
  $("#decSet").onclick = setLineAnimated;
  $("#encLot").onclick = () => { if (!curBlock()) return; if (!isSet()) setLineNow(curIdx()); choose(lotLine(shortWhy())); };
  $("#decBest").onclick = () => { if (!curBlock()) return; if (!isSet()) setLineNow(curIdx()); choose(bestLine(shortWhy())); };
  $("#encAll").onclick = encipherAll;
  $("#decAll").onclick = decipherAll;
  $("#send").onclick = () => {
    ui.cipherIn = ui.enc.map(x => x.c).join(" ");
    $("#cipherIn").value = ui.cipherIn;
    ui.mode = "dec"; ui.dec = []; ui.block.dec = 0; ui.set = null; ui.sel = null;
    ui.rot = ui.rot.map(() => Math.floor(rand() * S())); // the correspondent's cylinder lies as it lies
    setStatus("idle");
    renderAll();
  };
  $("#viewUp").onclick = () => { ui.view = mod(ui.view - 1, S()); renderCylinder(); };
  $("#viewDown").onclick = () => { ui.view = mod(ui.view + 1, S()); renderCylinder(); };
  $("#viewHome").onclick = () => { ui.view = 0; renderCylinder(); };
  $("#sortRows").onchange = e => { ui.sortRows = e.target.checked; renderRows(); };
  $("#ordNum").onclick = () => newKey(numericalOrder(D().n));
  $("#ordRand").onclick = () => newKey(randomOrder(rand, D().n));
  $("#ordApply").onclick = () => {
    const o = ($("#ordText").value.match(/\d+/g) || []).map(Number);
    if (!isOrder(o, D().n)) { ui.keyMsg = L().orderBad(D()); renderKey(); return; }
    newKey(o);
  };
  $("#keyWord").oninput = e => { ui.keyWord = e.target.value; renderKey(); };
  $("#keyWordApply").onclick = () => {
    const o = keyOrder(ui.keyWord);
    if (!o) { ui.keyMsg = L().wordBad; renderKey(); return; }
    newKey(o);
  };
  $("#showFigure").onclick = showFigure;
  $("#seed").onchange = e => {
    const v = Math.max(1, Math.min(999999, Math.floor(+e.target.value) || SEED));
    e.target.value = v;
    ui.seed = v; ui.wheels = makeWheels(v);
    newKey(ui.order);
  };
  for (const id of ["#atkCipher", "#crib"]) $(id).oninput = e => { e.target.dataset.user = e.target.value ? "1" : ""; renderAttack(); };
  window.addEventListener("hashchange", () => useDevice(location.hash === "#bazeries" ? "bazeries" : "jefferson", { keepHash: true }));
  document.body.dataset.dev = ui.dev;
  if (location.hash === "#bazeries") useDevice("bazeries", { keepHash: true });
  applyLang();
}
init();
