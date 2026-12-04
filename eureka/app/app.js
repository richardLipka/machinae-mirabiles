import { SLOTS } from "./data/lexicon.js";
import { VERSES, PRINTED_SCANSION } from "./data/verses.js";
import {
  TOTAL, SIZES, STAVE_COUNT, numberOf, positionsFor, verseText, scan, wordAt, expectedFirstRepeat, chanceOfRepeat,
} from "./verse.js";
import { cycle, CYCLE, DURATION, PHASES, randomPositions } from "./machine.js";
import { frontSVG, staveSVG, staveOffset } from "./view.js";
import { drawKaleido } from "./kaleido.js";
import * as sound from "./sound.js";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = n => n.toLocaleString(state.lang === "cs" ? "cs-CZ" : "en-GB");

const state = {
  lang: "cs",
  positions: SLOTS.map(() => 0),   // where the drums stand
  byHand: false,                   // the drums were set by hand: the next verse takes them as they are
  running: false, phase: "stop", t: 0, events: [], next: 0, last: 0, number: null,
  verse: null,                     // the positions of the last verse completed
  shown: [],                       // drop of every stave now
  record: [],                      // {n, text, time}
  lastStave: null,
};
const L = (cs, en) => (state.lang === "cs" ? cs : en);
const speed = () => Number($("#speed").value);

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
  drawFront();
  renderAll();
}

// ---------------------------------------------------------------- the front and its staves
function drawFront() {
  $("#front").innerHTML = frontSVG(L);
  state.shown.forEach((d, i) => setStave(i, d, false));
}
function setStave(i, drop, animate = true) {
  state.shown[i] = drop;
  const g = document.getElementById(`stave-${i}`);
  if (!g) return;
  g.style.transitionDuration = animate ? `${Math.max(0.08, 0.55 / speed())}s` : "0s";
  g.style.transform = `translateY(${staveOffset(drop)}px)`;
}

// ---------------------------------------------------------------- the cycle
function compose() {
  if (state.running) return;
  const pos = state.byHand ? [...state.positions] : randomPositions();
  state.byHand = false;
  state.pending = pos;
  state.number = numberOf(pos);
  state.events = cycle(pos);
  state.next = 0; state.t = 0; state.last = performance.now();
  state.running = true;
  document.body.classList.add("running");
  $("#abort").hidden = false;
  $("#compose").disabled = true;
  clearTimeout(state.again);
  state.timer = setTimeout(tick, 0);
}

// a timer, not requestAnimationFrame: the machine keeps its minute even in a background tab
function tick() {
  if (!state.running) return;
  const now = performance.now();
  const dt = Math.min(1, (now - state.last) / 1000);
  state.last = now;
  state.t += dt * speed();
  while (state.next < state.events.length && state.events[state.next].t <= state.t) fire(state.events[state.next++]);
  if (state.phase === "conception") drawKaleido($("#kaleido"), state.number, (1 - state.t / DURATION.conception) * 2.4);
  $("#progress").style.width = `${Math.min(100, (state.t / CYCLE) * 100)}%`;
  if (state.running) state.timer = setTimeout(tick, 30);
}

function fire(e) {
  switch (e.type) {
    case "phase":
      state.phase = e.phase;
      if (e.phase === "composition") {
        drawKaleido($("#kaleido"), state.number, 0);
        if ($("#sound").checked && speed() === 1) sound.playAnthem(DURATION.composition);
      }
      renderPhases();
      break;
    case "drum":
      state.positions[e.slot] = e.pos;
      renderReel(e.slot, true);
      break;
    case "drop":
      setStave(e.i, e.drop);
      state.lastStave = e;
      renderStave();
      if ($("#sound").checked) sound.click(0.04);
      break;
    case "verse":
      state.verse = [...state.pending];
      state.record.unshift({ n: state.number, text: verseText(state.verse), time: new Date() });
      renderVerse(); renderRecord(); renderNumbers();
      break;
    case "bell":
      if ($("#sound").checked) sound.bell();
      break;
    case "lift":
      setStave(e.i, 0);
      if ($("#sound").checked && e.i % 3 === 0) sound.click(0.025);
      break;
    case "end":
      finish();
      if ($("#continuous").checked) state.again = setTimeout(compose, 400 / speed());
      break;
  }
}

function finish() {
  state.running = false;
  clearTimeout(state.timer);
  document.body.classList.remove("running");
  $("#abort").hidden = true;
  $("#compose").disabled = false;
  renderPhases();
}

function abort() {
  clearTimeout(state.again);
  if (!state.running) return;
  sound.stopAll();
  state.shown.forEach((_, i) => setStave(i, 0));
  state.phase = "stop";
  $("#progress").style.width = "0%";
  finish();
}

// ---------------------------------------------------------------- panels
function renderAll() {
  renderPhases(); renderReels(); renderStave(); renderVerse(); renderFormula(); renderExempla(); renderNumbers(); renderRecord(); renderFontes();
}

const PHASE_NAME = {
  conception: ["pojetí verše", "conception"],
  composition: ["skládání · hymna", "composition · the anthem"],
  pause: ["pauza · opište si verš", "pause · copy the verse"],
  decomposition: ["zvonek · rozkládání", "bell · decomposition"],
  stop: ["stop", "stop"],
};
const PHASE_HINT = {
  conception: ["Kaleidoskop tvoří obrazec: v tom okamžiku je verš „pojat“ a bubny dostanou svá čísla.", "The kaleidoscope forms its figure: at that moment the verse is “conceived” and the drums receive their numbers."],
  composition: ["Válec hraje hymnu. Bubny se otočí na svá slova a lišty jedna po druhé padají na dráty.", "The cylinder plays the anthem. The drums turn to their words and the staves fall one by one onto the wires."],
  pause: ["Ticho. Verš stojí v okně dost dlouho, aby se dal opsat.", "Silence. The verse stands in the window long enough to be copied."],
  decomposition: ["Zvonek ohlásí rozklad; za nápěvu „Fly not yet“ se lišty jedna po druhé vracejí do abecedy (nápěv zatím nerekonstruujeme).", "A bell announces the decomposition; to the air “Fly not yet” the staves return one by one to the alphabet (the air is not reconstructed yet)."],
  stop: ["Stroj stojí, dokud nechcete další verš — nebo dokud není vytažen stop.", "The machine stands until another verse is wanted — or until the stop is withdrawn."],
};
function renderPhases() {
  const cur = PHASES.indexOf(state.phase);
  $("#phases").innerHTML = PHASES.map((p, i) => `<li class="${i === cur ? "on" : i < cur && state.running ? "done" : ""}">${esc(L(...PHASE_NAME[p]))}</li>`).join("");
  const num = state.number ? `<b>${L("Verš č.", "Verse no.")} ${fmt(state.number)}</b> ${L("z", "of")} ${fmt(TOTAL)}. ` : "";
  $("#status").innerHTML = num + esc(L(...PHASE_HINT[state.phase]));
}

// the drums as reels: the word in the middle row is the one set
const ROW = 30;
function renderReels() {
  $("#reels").innerHTML = SLOTS.map((s, k) => `<div class="reel-box">
      <div class="reel-head"><b>${k + 1}</b> <span>${esc(s.metre[state.lang])}</span></div>
      <button type="button" class="arrow" data-k="${k}" data-d="-1" aria-label="${L("předchozí slovo", "previous word")}">▲</button>
      <div class="reel"><ul id="reel-${k}">${s.words.map((w, i) => `<li data-i="${i}" class="${w.flag ? "flag" : ""}">${esc(w.w)}</li>`).join("")}</ul></div>
      <button type="button" class="arrow" data-k="${k}" data-d="1" aria-label="${L("další slovo", "next word")}">▼</button>
      <div class="reel-foot">${SIZES[k]} ${L("slov", "words")}</div>
    </div>`).join("");
  SLOTS.forEach((_, k) => renderReel(k, false));
  $$("#reels .arrow").forEach(b => b.onclick = () => {
    abort();       // setting a drum by hand stops the machine
    const k = +b.dataset.k;
    state.positions[k] = (state.positions[k] + +b.dataset.d + SIZES[k]) % SIZES[k];
    state.byHand = true;
    renderReel(k, true);
    $("#status").innerHTML = esc(L(`Bubny nastaveny ručně: ${verseText(state.positions)} Stiskněte „Sestavit verš“.`, `Drums set by hand: ${verseText(state.positions)} Press “Compose a verse”.`));
  });
  $$("#reels li").forEach(li => li.onclick = () => {
    abort();
    const k = +li.parentElement.id.slice(5);
    state.positions[k] = +li.dataset.i; state.byHand = true; renderReel(k, true);
    $("#status").innerHTML = esc(L(`Bubny nastaveny ručně: ${verseText(state.positions)} Stiskněte „Sestavit verš“.`, `Drums set by hand: ${verseText(state.positions)} Press “Compose a verse”.`));
  });
}
function renderReel(k, animate) {
  const ul = document.getElementById(`reel-${k}`);
  if (!ul) return;
  ul.style.transitionDuration = animate ? `${Math.max(0.15, 0.9 / speed())}s` : "0s";
  ul.style.transform = `translateY(${ROW - state.positions[k] * ROW}px)`;
  [...ul.children].forEach((li, i) => li.classList.toggle("sel", i === state.positions[k]));
}

function renderStave() {
  const e = state.lastStave ?? { letter: "H", drop: 8, i: 0 };
  $("#stave").innerHTML = staveSVG(L, e.letter, e.drop);
  $("#stave-now").innerHTML = state.lastStave
    ? L(`Lišta ${e.i + 1} ze ${STAVE_COUNT}: ${e.letter ? `písmeno <b>${e.letter}</b>, pád o ${e.drop} ${e.drop < 5 ? "pole" : "polí"}` : "mezera — slovo je kratší než jeho místo"}.`,
      `Stave ${e.i + 1} of ${STAVE_COUNT}: ${e.letter ? `letter <b>${e.letter}</b>, a fall of ${e.drop} spaces` : "blank — the word is shorter than its place"}.`)
    : L("Příklad: písmeno H je osmé v abecedě, lišta padá o osm polí.", "Example: H is the eighth letter, so the stave falls eight spaces.");
}

// the verse: scansion by feet, the words with a gloss underneath, the notes on its words
const FOOT = { D: ["daktyl", "dactyl"], S: ["spondej", "spondee"] };
function renderVerse() {
  const box = $("#verse");
  if (!state.verse) {
    box.innerHTML = `<p class="empty">${esc(L("Zatím žádný verš. Stiskněte „Sestavit verš“, nastavte bubny ručně, nebo zvolte verš z roku 1845.", "No verse yet. Press “Compose a verse”, set the drums by hand, or pick a verse of 1845."))}</p>`;
    return;
  }
  const p = state.verse, sc = scan(p);
  const words = p.map((pos, s) => wordAt(s, pos));
  const feet = sc.feet.map((f, n) => {
    const syl = sc.syllables.slice(f.from, f.to).map((x, j) => {
      const idx = f.from + j;
      const cut = sc.caesura === idx ? `<span class="caesura" title="${L("hlavní přestávka (penthemimeres)", "main caesura (penthemimeral)")}">‖</span>` : "";
      const join = idx > 0 && sc.syllables[idx - 1].word === x.word && !cut ? "join" : "";
      return `${cut}<span class="syl ${join}"><span class="q">${x.long ? "—" : "⏑"}</span><span class="t">${esc(x.text)}</span></span>`;
    }).join("");
    return `<span class="ft"><span class="syls">${syl}</span><span class="fname">${n + 1}. ${esc(L(...FOOT[f.type]))}</span></span>`;
  }).join("");
  const printed = VERSES.find(v => v.words.join(" ") === words.map(w => w.w).join(" "));
  const notes = words.filter(w => w.note).map(w => `<li><b>${esc(w.w)}</b> — ${esc(w.note[state.lang])}</li>`).join("");
  box.innerHTML = `
    <p class="latin">${esc(verseText(p))}</p>
    <p class="meta">${L("Verš č.", "Verse no.")} <b>${fmt(numberOf(p))}</b> ${L("z", "of")} ${fmt(TOTAL)}${printed ? ` · <span class="tag">${esc(L(`otištěn r. 1845: ${printed.src}`, `printed in 1845: ${printed.src}`))}</span>` : ""}</p>
    <div class="scansion" aria-label="${L("skandování", "scansion")}">${feet}</div>
    <p class="printed-sc">${esc(L("Skandování otištěné r. 1845:", "The scansion printed in 1845:"))} <span>${PRINTED_SCANSION}</span></p>
    <div class="gloss">${words.map((w, s) => `<div class="g ${w.flag ? "flag" : ""}"><span class="lw">${esc(w.w)}${w.flag ? ` <sup title="${esc(w.note?.[state.lang] ?? "")}">!</sup>` : ""}</span><span class="tr">${esc(w[state.lang])}</span><span class="role">${s + 1}. ${esc(SLOTS[s].role[state.lang])}</span></div>`).join("")}</div>
    <p class="hint small">${esc(L("Glosa je slovo od slova; verš stroje dává smysl jen volně — to je jeho povaha (Nuttall: „správný v gramatice a prozódii, i když někdy dvojznačný ve smyslu“).",
      "The gloss is word for word; the machine’s verse makes sense only loosely — that is its nature (Nuttall: “correct in grammar and prosody, though sometimes equivocal in sense”)."))}</p>
    ${notes ? `<ul class="notes">${notes}</ul>` : ""}`;
}

function renderFormula() {
  $("#formula").innerHTML = `<div class="tscroll"><table class="formula"><tr><th>#</th><th>${L("místo ve verši", "place in the verse")}</th><th>${L("metrum", "metre")}</th><th>${L("slova na bubnu", "words on the drum")}</th></tr>` +
    SLOTS.map((s, k) => `<tr><td class="n">${k + 1}</td><td>${esc(s.role[state.lang])}</td><td class="m">${s.foot.map(q => (q ? "—" : "⏑")).join(" ")}<br><small>${esc(s.metre[state.lang])}</small></td>
      <td class="words">${s.words.map(w => `<span class="w ${w.flag ? "flag" : ""}" ${w.note ? `title="${esc(w.note[state.lang])}"` : ""}>${esc(w.w)}</span>`).join(" ")}</td></tr>`).join("") +
    `</table></div><p class="product">${SIZES.join(" × ")} = <b>${fmt(TOTAL)}</b> ${L("veršů", "verses")}</p>
    <p class="hint small">${esc(L("Slova s vykřičníkem mají chybu v kvantitě, nejsou klasická, nebo nepatří gramaticky na své místo; podržte nad nimi myš. Chyby v kvantitě viděl u stroje už W. B. Hodgson roku 1845.",
      "Words marked ! have an error of quantity, are not classical, or do not fit their place grammatically; hover for the note. W. B. Hodgson already saw “errors in quantity” in 1845."))}</p>`;
}

function renderExempla() {
  $("#exempla").innerHTML = VERSES.map(v => `<li><button type="button" class="ex" data-v="${v.id}">${esc(v.printed ?? v.text)}</button>
      <span class="src"><a href="${v.page}" target="_blank" rel="noopener">${esc(v.src)}</a>, ${L("verš", "verse")} ${v.n}</span>
      ${v.emend ? `<span class="emend">${esc(v.emend[state.lang])}</span>` : ""}</li>`).join("");
  $$("#exempla .ex").forEach(b => b.onclick = () => {
    abort();
    const v = VERSES.find(x => x.id === b.dataset.v);
    state.positions = positionsFor(v.words);
    state.byHand = true;
    SLOTS.forEach((_, k) => renderReel(k, true));
    compose();
    $("#front").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function renderNumbers() {
  const FULL = 15 * 16 * 16 * 18 * 19 * 20;
  const days = TOTAL / 1440;
  const seen = new Set(state.record.map(r => r.n));
  $("#numbers").innerHTML = `
    <div class="tscroll"><table class="nums">
      <tr><td>${L("Slova z roku 1845 (tato simulace)", "The words of 1845 (this simulation)")}</td><td>${SIZES.join(" × ")}</td><td><b>${fmt(TOTAL)}</b></td></tr>
      <tr><td>${L("Dochovaný stroj (Blandford 1963, Sharples 2023)", "The surviving machine (Blandford 1963, Sharples 2023)")}</td><td>15 × 16 × 16 × 18 × 19 × 20</td><td><b>${fmt(FULL)}</b></td></tr>
      <tr><td>${L("Peterovy tabulky „Artificial Versifying“ (1677), bez přehazování míst", "Peter’s tables, “Artificial Versifying” (1677), without permuting places")}</td><td>9⁶</td><td><b>${fmt(531441)}</b></td></tr>
    </table></div>
    <p>${L(`Rok 1845 slíbil „několik milionů obměn“ a tvrdil, že stroj se od dokončení nikdy neopakoval. Při verši za minutu (1 440 denně) by slova z roku 1845 vystačila na ${fmt(Math.round(days))} dní, kdyby se neopakovala.`,
      `In 1845 the machine was said to be “capable of several millions of changes” and never to have repeated itself since its completion. At a verse a minute (1,440 a day), the words of 1845 would last ${fmt(Math.round(days))} days without a repeat.`)}</p>
    <p>${L("Jenže bubny volí náhodně, a pak přichází narozeninový paradox: první opakování se čeká mnohem dřív.", "But the drums choose at random, and then the birthday paradox applies: the first repeat comes much sooner.")}</p>
    <div class="tscroll"><table class="nums">
      <tr><th></th><th>${L("první opakování asi po", "first repeat after about")}</th><th>${L("šance na opakování za týden (10 000 veršů)", "chance of a repeat within a week (10,000 verses)")}</th></tr>
      <tr><td>${fmt(TOTAL)}</td><td>${fmt(Math.round(expectedFirstRepeat(TOTAL)))} ${L("veršů (necelý den)", "verses (under a day)")}</td><td>${(chanceOfRepeat(10000, TOTAL) * 100).toFixed(2)} %</td></tr>
      <tr><td>${fmt(FULL)}</td><td>${fmt(Math.round(expectedFirstRepeat(FULL)))} ${L("veršů (asi 4½ dne)", "verses (about 4½ days)")}</td><td>${(chanceOfRepeat(10000, FULL) * 100).toFixed(0)} %</td></tr>
    </table></div>
    <p class="hint small">${L(`Často citovaných „86 milionů“ nemá oporu v pramenech — ILN 1845 uvádí „asi 86 kol“. V této relaci složeno ${fmt(state.record.length)} veršů, z toho ${fmt(state.record.length - seen.size)} opakování.`,
      `The often quoted “86 million” has no support in the sources — the ILN of 1845 gives “about 86 wheels”. In this session ${fmt(state.record.length)} verses have been composed, ${fmt(state.record.length - seen.size)} of them repeats.`)}</p>`;
}

function renderRecord() {
  $("#record").innerHTML = state.record.length
    ? state.record.map(r => `<li><span class="rn">${fmt(r.n)}</span> <i>${esc(r.text)}</i></li>`).join("")
    : `<li class="empty">${esc(L("Zatím nic. Každý dokončený verš se zapíše sem.", "Nothing yet. Every finished verse is written here."))}</li>`;
}

function renderFontes() {
  const F = [
    ["The Eureka, The Illustrated London News, 19 July 1845, p. 37 (engraving and description)", "https://archive.org/details/sim_illustrated-london-news_1845-07-19_7_168/page/n4/mode/1up"],
    ["A Latin Hexameter Machine, The Athenæum no. 921, 21 June 1845, p. 621 (nine verses, scansion)", "https://archive.org/details/sim_athenaeum-uk_1845-06-21_921/page/n20/mode/1up"],
    ["P. A. Nuttall, The Eureka, The Athenæum no. 922, 28 June 1845, p. 638 (four verses, the six places)", "https://archive.org/details/sim_athenaeum-uk_1845-06-28_922/page/n13/mode/1up"],
    ["J. Clark, Eureka; A. J. Cooley, The Latin Hexameter Machine, The Athenæum no. 923, 5 July 1845, pp. 669–670", "https://archive.org/details/sim_athenaeum-uk_1845-07-05_923"],
    ["J. M. D. Meiklejohn, Life and Letters of W. B. Hodgson, 1883, pp. 51–52", "https://archive.org/details/lifelettersofwil00meikuoft"],
    ["P. Sharples, The Eureka Latin Verse Machine, IEEE Annals of the History of Computing 45(1), 2023 (arXiv)", "https://arxiv.org/abs/2301.05570"],
    ["D. W. Blandford, The Eureka, Greece & Rome 10(1), 1963, pp. 71–78", "https://www.cambridge.org/core/journals/greece-and-rome/article/eureka/2854D7A570EB5FEABE3EF2A7F8FABD74"],
    [L("Alfred Gillett Trust, Street — dochovaný stroj", "Alfred Gillett Trust, Street — the surviving machine"), "https://alfredgilletttrust.org/collections/latin-verse-machine/"],
    ["Poetry by Numbers, University of Exeter (2015)", "https://poetrybynumbers.exeter.ac.uk/eureka/"],
  ];
  $("#fontes").innerHTML = F.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("");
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
  if (navigator.language && !navigator.language.startsWith("cs")) state.lang = "en";
  $$("[data-lang]").forEach(b => b.onclick = () => { state.lang = b.dataset.lang; applyLang(); });
  $("#compose").onclick = compose;
  $("#abort").onclick = abort;
  $("#cutaway").onchange = e => document.body.classList.toggle("cutaway", e.target.checked);
  $("#speed").onchange = () => { if (speed() !== 1) sound.stopAll(); };
  $("#sound").onchange = e => { if (!e.target.checked) sound.stopAll(); };
  $("#copy").onclick = async () => {
    const text = state.record.slice().reverse().map(r => r.text).join("\n");
    try { await navigator.clipboard.writeText(text); $("#copy").textContent = L("Zkopírováno", "Copied"); } catch { /* no clipboard */ }
    setTimeout(() => { $("#copy").textContent = L("Kopírovat", "Copy"); }, 1500);
  };
  $("#clear").onclick = () => { state.record = []; renderRecord(); renderNumbers(); };
  state.shown = Array.from({ length: STAVE_COUNT }, () => 0);
  applyLang();
  drawKaleido($("#kaleido"), 1, 0);
  renderMachines("eureka", "../");
}

init();
