// The punched-card loom: state, the clock, the panels and cs/en. Drawings are in view.js, the mechanism in
// machine.js, the formal model in weave.js, the eras and designs in data/.
import { PHASES, parseCard, cardString, validate, loomPeriod } from "./weave.js";
import { HOOKS as N, TIES, liftOf, newState, kinematics, advance, pick, back, rewind } from "./machine.js";
import { drawSection, drawWarp, drawMealy, drawCycle, drawCard400 } from "./view.js";
import { ERAS, SOURCES } from "./data/eras.js";
import { DESIGNS } from "./data/designs.js";
import { T } from "./i18n.js";

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const PH_SEC = 0.7; // seconds per phase at 1×

const design = id => DESIGNS.find(d => d.id === id);
const ui = { lang: "cs", era: "jacquard", tie: "straight", preset: "twill", k: 7, hl: null, playing: false, speed: 1, timer: null };
const s = newState(design("twill").cards.map(parseCard));
const L = () => T[ui.lang];
const era = () => ERAS[ui.era];
const tie = () => TIES[ui.tie];

// ---------------------------------------------------------------- drawing
function ctx() { return { k: kinematics(s), era: era(), L: L(), hl: ui.hl, tie: tie(), s, onHook: setHl }; }

function validation() { return validate(s.deck, tie(), { maxFloat: ui.k, cyclic: era().endless }); }

/** Warp-float errors by hook (an end's error belongs to the hook it hangs on). */
function errorCells(v) {
  const m = s.deck.length, cells = new Set();
  for (const e of v.errors) {
    if (e.kind === "weft") for (let h = 0; h < N; h++) cells.add(`${e.pick}:${h}`);
    if (e.kind === "warp") for (let j = 0; j < Math.min(e.length, m); j++) cells.add(`${(e.pick + j) % m}:${tie()[e.end]}`);
  }
  return cells;
}

function renderPatrona(v) {
  const bad = errorCells(v), box = $("#patrona");
  box.style.gridTemplateColumns = `auto repeat(${N}, 22px)`;
  let html = `<span class="n"></span>` + Array.from({ length: N }, (_, h) => `<span class="hd${ui.hl === h ? " hl" : ""}">${h + 1}</span>`).join("");
  s.deck.forEach((c, i) => {
    const cur = i === s.card;
    html += `<span class="n${cur ? " cur" : ""}">${cur ? "▸ " : ""}${i + 1}</span>`;
    c.forEach((b, h) => {
      html += `<button type="button" class="c${b ? " on" : ""}${cur ? " cur" : ""}${ui.hl === h ? " hl" : ""}${bad.has(`${i}:${h}`) ? " err" : ""}" data-i="${i}" data-h="${h}" aria-pressed="${!!b}" aria-label="${L().card} ${i + 1}, ${L().hooks} ${h + 1}"></button>`;
    });
  });
  box.innerHTML = html;
  box.querySelectorAll("button.c").forEach(b => {
    b.onclick = () => { s.deck[+b.dataset.i][+b.dataset.h] ^= 1; ui.preset = null; renderPresets(); renderAll(); };
    b.onmouseenter = () => setHl(+b.dataset.h); b.onmouseleave = () => setHl(null);
  });
  $("#chain").innerHTML = s.deck.map((c, i) =>
    `<div class="card${i === s.card ? " cur" : ""}" title="${i + 1}: ${cardString(c)}"><i class="peg"></i>${c.map(b => `<i class="${b ? "h" : ""}"></i>`).join("")}<i class="peg"></i></div>`).join("") +
    `<span class="loop">${era().endless ? "↺" : "⊣"}</span>`;
}

function renderExplain() {
  const k = kinematics(s), e = era(), c = liftOf(k.card, e), t = tie();
  const hooks = c.map((b, h) => (b ? h + 1 : null)).filter(Boolean);
  const ends = t.map((h, i) => (c[h] ? i + 1 : null)).filter(Boolean);
  const endsStr = ends.length > 10 ? `${ends.slice(0, 8).join(", ")}, …` : ends.join(", ") || "—";
  $("#explain").innerHTML = L().explain(s.card, s.deck.length, cardString(k.card), L().lifts(e.holeLifts), hooks.join(", "), endsStr, ends.length, t.length, ui.tie);
}

function renderValidator(v) {
  const m = s.deck.length, dead = new Set();
  for (const e of v.errors) if (e.kind === "warp")
    for (let j = 0; j < Math.min(e.length, m); j++) dead.add(`${(e.pick + j) % m}:${tie()[e.end]}`);
  const lifted = s.deck.map(c => liftOf(c, era()));
  let html = `<span></span><span class="hint">${L().floatHead}</span>`;
  for (let h = 0; h < N; h++) {
    html += `<span class="${ui.hl === h ? "hl" : ""}">${h + 1}</span><span class="bar">` + lifted.map((c, i) =>
      `<i class="${dead.has(`${i}:${h}`) ? "x" : c[h] ? "u" : "d"}${i === s.card ? " cur" : ""}"></i>`).join("") + `</span>`;
  }
  $("#floats").innerHTML = html;
  const lines = [], seen = new Set();
  for (const e of v.errors) {
    const h = e.kind === "warp" ? tie()[e.end] : null;
    const key = e.kind === "warp" ? `w${h}` : e.kind === "weft" ? `f${e.pick}` : "a";
    if (seen.has(key)) continue;
    seen.add(key);
    const msg = e.kind === "weft" ? L().vWeft(e, N) : e.kind === "warp" ? L().vWarp(e, N, h)
      : L().vApart([...new Set(e.ends.map(x => tie()[x] + 1))].sort((a, b) => a - b).join(", "), e.picks.map(x => x + 1).join(", "));
    lines.push(`<li class="bad" tabindex="0" data-h="${h ?? ""}" data-p="${e.kind === "apart" ? "" : e.pick}">${esc(msg)}</li>`);
  }
  $("#verdict").innerHTML = lines.length ? lines.join("") : `<li class="ok">${esc(L().verdictOk)}</li>`;
  $("#verdict").querySelectorAll("li.bad").forEach(li => {
    li.onclick = () => {
      stop();
      if (li.dataset.p !== "") { s.card = +li.dataset.p % m; s.phase = 0; s.u = 0; s.ended = false; }
      ui.hl = li.dataset.h !== "" ? +li.dataset.h : ui.hl;
      renderAll();
    };
  });
}

function renderWord() {
  const cards = s.deck.map((c, i) => (i === s.card ? `[${c.join("")}]` : c.join("")));
  $("#word").textContent = era().endless ? `( ${cards.join(" ")} )^ω` : `${cards.join(" ")} ⊣`;
}

function renderAll() {
  const c = ctx(), v = validation();
  drawSection($("#section"), c);
  drawWarp($("#warp"), c);
  drawMealy($("#mealy"), c);
  drawCycle($("#cycle"), c);
  drawCard400($("#card400"), c);
  renderPatrona(v); renderExplain(); renderValidator(v); renderWord();
  const ph = PHASES[s.phase];
  $("#phasedesc").textContent = `${L().phase[ph]}: ${L().phaseLong[ph]}`;
  $("#statevec").textContent = L().state(s.deck.length, PHASES.length * loomPeriod(s.deck.length));
  $("#status").textContent = s.ended ? L().ended : L().status(s.card, s.deck.length, L().phase[ph]);
}

// ---------------------------------------------------------------- the clock
function tick() {
  s.u += 0.04 * ui.speed / PH_SEC;
  while (s.u >= 1 && !s.ended) { s.u -= 1; advance(s, era(), tie()); }
  if (s.ended) stop();
  renderAll();
  if (ui.playing) ui.timer = setTimeout(tick, 40);
}
function play() {
  if (ui.playing) { stop(); return; }
  if (s.ended) rewind(s);
  ui.playing = true;
  $("#play").textContent = "Stop";
  clearTimeout(ui.timer);
  tick();
}
function stop() {
  ui.playing = false;
  clearTimeout(ui.timer);
  $("#play").textContent = ui.lang === "cs" ? "Tkát" : "Weave";
}
function setHl(h) { if (ui.hl === h) return; ui.hl = h; renderAll(); }
function loadDesign(id) {
  stop();
  const d = design(id);
  ui.preset = id; ui.tie = d.tie; $("#tie").value = d.tie;
  Object.assign(s, newState(d.cards.map(parseCard)));
  renderPresets(); renderAll();
}

// ---------------------------------------------------------------- static parts
function renderEras() {
  $(".eras").innerHTML = Object.entries(ERAS).map(([id, e]) =>
    `<button type="button" role="tab" aria-selected="${id === ui.era}" data-era="${id}">${e.who}<small>${e.place} ${e.year}</small></button>`).join("");
  $(".eras").querySelectorAll("button").forEach(b => b.onclick = () => {
    ui.era = b.dataset.era; s.ended = false; stop(); renderEras(); renderAll();
  });
  $("#era-note").textContent = era()[ui.lang];
  $("#era-caveat").textContent = era().caveat[ui.lang];
}
function renderPresets() {
  const box = $(".presets");
  box.innerHTML = DESIGNS.map(d =>
    `<button type="button" class="chip${d.id === ui.preset ? " on" : ""}${d.faulty ? " bad" : ""}" data-p="${d.id}">${esc(d.name[ui.lang])}</button>`).join("");
  box.querySelectorAll("button").forEach(b => b.onclick = () => loadDesign(b.dataset.p));
  const d = design(ui.preset);
  $("#design-src").innerHTML = d ? (d.url ? `<a href="${d.url}" target="_blank" rel="noopener">${esc(d.src[ui.lang])}</a>` : esc(d.src[ui.lang]))
    : esc(ui.lang === "cs" ? "Vlastní řetěz." : "Your own chain.");
}
function renderFontes() {
  $("#fontes").innerHTML = Object.values(SOURCES).map(f => `<li><a href="${f.url}" target="_blank" rel="noopener">${esc(f.text)}</a></li>`).join("");
  $("#card400-text").innerHTML = L().card400();
  $("#classes").innerHTML = L().classes.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("");
}

// Public-domain images on Wikimedia Commons (research.md §6); the museum photographs are only linked.
const IMAGES = {
  falcon: ["1/16", "Book Illustration, Jacquard Weaving and Designing, Falcon Loom of 1728, Figure 12, 1895 (CH 68766143).jpg"],
  portrait: ["f/f8", "A la mémoire de J.M. Jacquard.jpg"],
};
function renderImages() {
  for (const [id, [dir, file]] of Object.entries(IMAGES)) {
    const name = encodeURIComponent(file.replace(/ /g, "_"));
    // 500 px is one of Wikimedia's standard thumbnail widths (others are refused)
    $(`#img-${id}`).src = `https://upload.wikimedia.org/wikipedia/commons/thumb/${dir}/${name}/500px-${name}`;
    $(`#img-${id}-a`).href = `https://commons.wikimedia.org/wiki/File:${name}`;
  }
}

function applyLang() {
  document.documentElement.lang = ui.lang;
  $$("[data-cs]").forEach(n => { n.textContent = n.dataset[ui.lang]; });
  $$("[data-cs-title]").forEach(n => { n.title = n.dataset[`${ui.lang}Title`]; });
  $$("[data-lang-block]").forEach(n => { n.hidden = n.dataset.langBlock !== ui.lang; });
  $$("[data-lang]").forEach(b => b.classList.toggle("on", b.dataset.lang === ui.lang));
  $("#play").textContent = ui.playing ? "Stop" : ui.lang === "cs" ? "Tkát" : "Weave";
  renderEras(); renderPresets(); renderFontes(); renderAll();
  renderMachines("jacquard", "../");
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

function init() {
  $$("[data-lang]").forEach(b => b.onclick = () => { ui.lang = b.dataset.lang; applyLang(); });
  $("#play").onclick = play;
  $("#step").onclick = () => { stop(); advance(s, era(), tie()); renderAll(); };
  $("#pick").onclick = () => { stop(); pick(s, era(), tie()); renderAll(); };
  $("#back").onclick = () => { stop(); back(s); renderAll(); };
  $("#clear").onclick = () => { s.woven = []; renderAll(); };
  $("#speed").onchange = e => { ui.speed = +e.target.value; };
  $("#tie").onchange = e => { ui.tie = e.target.value; s.woven = []; renderAll(); };
  $("#k").oninput = e => { ui.k = +e.target.value; $("#kout").textContent = e.target.value; renderAll(); };
  $("#addcard").onclick = () => { s.deck.splice(s.card + 1, 0, Array(N).fill(0)); ui.preset = null; renderPresets(); renderAll(); };
  $("#delcard").onclick = () => {
    if (s.deck.length < 2) return;
    s.deck.splice(s.card, 1); s.card = Math.min(s.card, s.deck.length - 1); ui.preset = null; renderPresets(); renderAll();
  };
  renderImages();
  applyLang();
}
init();
