import { SLOTS, LOST_1845, SHARPLES_SIZES } from "./data/lexicon.js";
import { VERSES, CLARK, PRINTED_SCANSION } from "./data/verses.js";
import {
  TOTAL, SIZES, STAVE_COUNT, ALPHABET, numberOf, positionsFor, findWord, verseText, scan, wordAt, staveTargets,
  expectedFirstRepeat, chanceOfRepeat,
} from "./verse.js";
import { cycle, CYCLE, DURATION, PHASES, CYCLES_PER_WINDING, fallAt, randomPositions } from "./machine.js";
import { frontSVG, staveSVG, staveOffset } from "./view.js";
import { drawKaleido } from "./kaleido.js";
import * as sound from "./sound.js";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = n => n.toLocaleString(state.lang === "cs" ? "cs-CZ" : "en-GB");

const state = {
  lang: "cs",
  positions: randomPositions(),    // where the drums stand: the verse the next cycle will show
  upcoming: null,                  // where the drum kick at the end of the running cycle will leave them
  weight: CYCLES_PER_WINDING,      // cycles left before the weight is down
  running: false, phase: "stop", t: 0, events: [], next: 0, last: 0, number: null,
  drops: [],                       // the fall of every stave in the verse being composed
  verse: null,                     // the positions of the last verse completed
  shown: [],                       // the fall of every stave now
  record: [],                      // {n, text, time}
  lastStave: null,
};
const L = (cs, en) => (state.lang === "cs" ? cs : en);
const speed = () => Number($("#speed").value);
const EXEMPLA = [...VERSES, CLARK];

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
  state.shown.forEach((d, i) => setStave(i, d, false, true));
}
// a stave's fall in letter-spaces (fractions while it moves with the board)
function setStave(i, fall, animate = true, force = false) {
  if (state.shown[i] === fall && !animate && !force) return;
  state.shown[i] = fall;
  const g = document.getElementById(`stave-${i}`);
  if (!g) return;
  g.style.transitionDuration = animate ? `${Math.max(0.08, 0.55 / speed())}s` : "0s";
  g.style.transform = `translateY(${staveOffset(fall)}px)`;
}

// ---------------------------------------------------------------- the cycle
// The verse is the one the drums already stand on (set by the last drum kick, or by hand); at the end of the
// cycle the drums are kicked on to the next one.
function compose() {
  if (state.running) return;
  if (state.weight <= 0) { renderWeight(true); return; }
  const pos = [...state.positions];
  state.pending = pos;
  state.number = numberOf(pos);
  state.upcoming = randomPositions();
  state.drops = staveTargets(pos).map(x => x.drop);
  state.events = cycle(pos, state.upcoming);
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
  while (state.running && state.next < state.events.length && state.events[state.next].t <= state.t) fire(state.events[state.next++]);
  if (!state.running) return;
  state.drops.forEach((d, i) => setStave(i, Math.round(fallAt(state.t, d) * 20) / 20, false));
  if (state.phase === "conception") {
    const t0 = CYCLE - DURATION.conception;
    drawKaleido($("#kaleido"), numberOf(state.upcoming), Math.max(0, 1 - (state.t - t0) / DURATION.conception) * 2.4);
  }
  $("#progress").style.width = `${Math.min(100, (state.t / CYCLE) * 100)}%`;
  state.timer = setTimeout(tick, 30);
}

function fire(e) {
  switch (e.type) {
    case "phase":
      state.phase = e.phase;
      if (e.phase === "composition" && $("#sound").checked && speed() === 1) sound.playAnthem(DURATION.composition);
      renderPhases();
      break;
    case "land":
      if (!e.letter) break;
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
    case "pick":
      if ($("#sound").checked && state.drops[e.i] > 0) sound.click(0.02);
      break;
    case "kick":
      state.positions[e.slot] = e.pos;
      renderReel(e.slot, true);
      if ($("#sound").checked) sound.click(0.05);
      break;
    case "end":
      state.drops.forEach((_, i) => setStave(i, 0, false));
      state.weight--;
      finish();
      drawKaleido($("#kaleido"), numberOf(state.positions), 0);
      if ($("#continuous").checked && state.weight > 0) state.again = setTimeout(compose, 400 / speed());
      break;
  }
}

function finish() {
  state.running = false;
  clearTimeout(state.timer);
  document.body.classList.remove("running");
  $("#abort").hidden = true;
  renderPhases();
  renderWeight(state.weight === 0);
}

// the brake: the staves go back up; a drum kick that had begun is finished, so the drums show one verse
function abort() {
  clearTimeout(state.again);
  if (!state.running) return;
  sound.stopAll();
  state.shown.forEach((_, i) => setStave(i, 0));
  if (state.phase === "conception") {
    state.positions = [...state.upcoming];
    SLOTS.forEach((_, k) => renderReel(k, true));
  }
  state.drops = [];
  state.phase = "stop";
  $("#progress").style.width = "0%";
  finish();
}

// ---------------------------------------------------------------- panels
function renderAll() {
  renderPhases(); renderReels(); renderStave(); renderVerse(); renderFormula(); renderExempla(); renderNumbers(); renderRecord(); renderFontes();
  renderWeight();
}

const PHASE_NAME = {
  composition: ["skládání · hymna", "composition · the anthem"],
  pause: ["pauza · opište si verš", "pause · copy the verse"],
  decomposition: ["zvonek · rozkládání", "bell · decomposition"],
  conception: ["kopnutí bubnů · pojetí", "drum kick · conception"],
  stop: ["stop", "stop"],
};
const PHASE_HINT = {
  composition: ["Válec hraje hymnu. Deska, na které lišty visí, se spouští a lišty klesají všechny naráz; každá se zastaví na drátu svého písmene, takže písmena v oknech běží podle abecedy.",
    "The cylinder plays the anthem. The board the staves hang on moves down and they all sink together; each stops on the wire of its letter, so the letters run through the windows in alphabetical order."],
  pause: ["Ticho. Verš stojí v oknech dost dlouho, aby se dal opsat.", "Silence. The verse stands in the windows long enough to be copied."],
  decomposition: ["Zvonek ohlásí rozklad. Za nápěvu „Fly not yet“ (zatím nerekonstruovaného) deska stoupá a zvedá lišty zpět — nejdřív ty, které spadly nejníž, takže písmena mizí jedno po druhém.",
    "A bell announces the decomposition. To the air “Fly not yet” (not reconstructed yet) the board rises and lifts the staves back — first those that fell furthest, so the letters vanish one by one."],
  conception: ["Lišty jsou zpět v řadě a přijde „drum kick“: západka poháněná závažím roztočí každý buben a hvězdicové kolo ho zastaví. Tím je příští verš určen a kaleidoskop vytvoří jeho obrazec.",
    "The staves are back in line and the “drum kick” comes: a weight-driven pawl spins every drum and a star wheel stops it. The next verse is now fixed, and the kaleidoscope forms its figure."],
  stop: ["Stroj stojí. Bubny už stojí na příštím verši; ukáže ho další cyklus — hned, je-li vytažen stop.",
    "The machine stands. The drums already stand on the next verse; the next cycle will show it — at once, if the stop is withdrawn."],
};
function renderPhases() {
  const cur = PHASES.indexOf(state.phase);
  $("#phases").innerHTML = PHASES.map((p, i) => `<li class="${i === cur ? "on" : i < cur && state.running ? "done" : ""}">${esc(L(...PHASE_NAME[p]))}</li>`).join("");
  const now = state.running && state.phase !== "conception";
  const n = now ? state.number : numberOf(state.running ? state.upcoming : state.positions);
  const num = `<b>${L("Verš č.", "Verse no.")} ${fmt(n)}</b> ${L("z", "of")} ${fmt(TOTAL)}${now ? "" : L(" (příští)", " (next)")}. `;
  $("#status").innerHTML = num + esc(L(...PHASE_HINT[state.phase]));
}

// the driving weight: five cycles to a winding (Sharples 2023, after Jealous 1970)
function renderWeight(warn = false) {
  const w = state.weight;
  const cycles = w === 1 ? "cyklus" : w >= 2 && w <= 4 ? "cykly" : "cyklů";
  $("#weight").innerHTML = `<span class="wbar" aria-hidden="true">${Array.from({ length: CYCLES_PER_WINDING }, (_, i) => `<i class="${i < w ? "on" : ""}"></i>`).join("")}</span>
    <span>${esc(L(`Závaží vystačí ještě na ${w} ${cycles} z ${CYCLES_PER_WINDING}`, `The weight has ${w} of ${CYCLES_PER_WINDING} cycles left`))}</span>`;
  $("#weight").classList.toggle("warn", warn || w === 0);
  $("#compose").disabled = state.running || w === 0;
  $("#wind").disabled = state.running || w === CYCLES_PER_WINDING;
  if (warn) $("#status").innerHTML = esc(L("Závaží je dole. Natáhněte stroj klíčem.", "The weight is down. Wind the machine with the key."));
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
    const k = +b.dataset.k;
    setDrum(k, (state.positions[k] + +b.dataset.d + SIZES[k]) % SIZES[k]);
  });
  $$("#reels li").forEach(li => li.onclick = () => setDrum(+li.parentElement.id.slice(5), +li.dataset.i));
}
// setting a drum by hand stops the machine; the verse on the drums is the one the next cycle shows
function setDrum(k, pos) {
  abort();
  state.positions[k] = pos;
  renderReel(k, true);
  drawKaleido($("#kaleido"), numberOf(state.positions), 0);
  $("#status").innerHTML = esc(L(`Bubny nastaveny ručně: ${verseText(state.positions)} Stiskněte „Sestavit verš“.`, `Drums set by hand: ${verseText(state.positions)} Press “Compose a verse”.`));
}
function renderReel(k, animate) {
  const ul = document.getElementById(`reel-${k}`);
  if (!ul) return;
  ul.style.transitionDuration = animate ? `${Math.max(0.15, 0.9 / speed())}s` : "0s";
  ul.style.transform = `translateY(${ROW - state.positions[k] * ROW}px)`;
  [...ul.children].forEach((li, i) => li.classList.toggle("sel", i === state.positions[k]));
}

const spaces = d => (d >= 1 && d < 5 ? "pole" : "polí");
function renderStave() {
  const H = ALPHABET.indexOf("H") + 1;
  const e = state.lastStave ?? { letter: "H", drop: H, i: 0 };
  $("#stave").innerHTML = staveSVG(L, e.letter, e.drop);
  $("#stave-now").innerHTML = state.lastStave
    ? L(`Naposledy dosedla lišta ${e.i + 1} ze ${STAVE_COUNT}: písmeno <b>${e.letter}</b>, pád o ${e.drop} ${spaces(e.drop)}.`,
      `Last to land: stave ${e.i + 1} of ${STAVE_COUNT}, letter <b>${e.letter}</b>, a fall of ${e.drop} spaces.`)
    : L(`Příklad: H je na liště ${H}. písmeno (za A následuje Æ), lišta tedy padá o ${H} polí.`,
      `Example: H is letter ${H} on the stave (Æ follows A), so the stave falls ${H} spaces.`);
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
  const key = p.join(",");
  const printed = EXEMPLA.find(v => positionsFor(v.words)?.join(",") === key);
  const tag = printed && (printed === CLARK ? L("Clarkův vlastní příklad", "Clark’s own example") : L(`otištěn r. 1845: ${printed.src}`, `printed in 1845: ${printed.src}`));
  const notes = words.filter(w => w.note).map(w => `<li><b>${esc(w.w)}</b> — ${esc(w.note[state.lang])}</li>`).join("");
  box.innerHTML = `
    <p class="latin">${esc(verseText(p))}</p>
    <p class="meta">${L("Verš č.", "Verse no.")} <b>${fmt(numberOf(p))}</b> ${L("z", "of")} ${fmt(TOTAL)}${tag ? ` · <span class="tag">${esc(tag)}</span>` : ""}</p>
    <div class="scansion" aria-label="${L("skandování", "scansion")}">${feet}</div>
    <p class="printed-sc">${esc(L("Skandování otištěné r. 1845:", "The scansion printed in 1845:"))} <span>${PRINTED_SCANSION}</span></p>
    <div class="gloss">${words.map((w, s) => `<div class="g ${w.flag ? "flag" : ""}"><span class="lw">${esc(w.w)}${w.flag ? ` <sup title="${esc(w.note?.[state.lang] ?? "")}">!</sup>` : ""}</span><span class="tr">${esc(w[state.lang])}</span><span class="role">${s + 1}. ${esc(SLOTS[s].role[state.lang])}</span></div>`).join("")}</div>
    <p class="hint small">${esc(L("Glosa je slovo od slova; verš stroje dává smysl jen volně — to je jeho povaha (Nuttall: „správný v gramatice a prozódii, i když někdy dvojznačný ve smyslu“).",
      "The gloss is word for word; the machine’s verse makes sense only loosely — that is its nature (Nuttall: “correct in grammar and prosody, though sometimes equivocal in sense”)."))}</p>
    ${notes ? `<ul class="notes">${notes}</ul>` : ""}`;
}

// which drum words appear in the verses printed in 1845
const ATTESTED = SLOTS.map((_, k) => new Set(VERSES.map(v => findWord(k, v.words[k])).filter(i => i >= 0)));
function renderFormula() {
  const lost = LOST_1845.map(x => `<i>${esc(x.w)}</i> (${L("místo", "place")} ${x.slot + 1}, ${esc(x[state.lang])})`).join(L(" a ", " and "));
  $("#formula").innerHTML = `<div class="tscroll"><table class="formula"><tr><th>#</th><th>${L("místo ve verši", "place in the verse")}</th><th>${L("metrum", "metre")}</th><th>${L("slova na bubnu", "words on the drum")}</th></tr>` +
    SLOTS.map((s, k) => `<tr><td class="n">${k + 1}</td><td>${esc(s.role[state.lang])}<br><small class="cnt">${SIZES[k]} ${L("slov", "words")}</small></td><td class="m">${s.foot.map(q => (q ? "—" : "⏑")).join(" ")}<br><small>${esc(s.metre[state.lang])}</small></td>
      <td class="words">${s.words.map((w, i) => `<span class="w${w.flag ? " flag" : ""}${ATTESTED[k].has(i) ? " att" : ""}${w.note && !w.flag ? " noted" : ""}" ${w.note ? `title="${esc(w.note[state.lang])}"` : ""}>${esc(w.w)}</span>`).join(" ")}</td></tr>`).join("") +
    `</table></div><p class="product">${SIZES.join(" × ")} = <b>${fmt(TOTAL)}</b> ${L("veršů", "verses")}</p>
    <p class="hint small">${L(`Slova bubnů podle soupisu dochovaného stroje (Blandford 1963, znovu Sharples 2023, tab. 1), opravená podle tisku z roku 1845. <span class="w att">Podtečkovaná</span> slova se objevují ve verších otištěných roku 1845. Slova s vykřičníkem mají chybu v kvantitě, nejsou klasická, nebo nepatří gramaticky na své místo; <span class="w noted">tečkovaně podtržená</span> mají poznámku ke čtení. Podržte nad nimi myš. Chyby v kvantitě viděl u stroje už W. B. Hodgson roku 1845. Na dochovaných bubnech chybí ${lost} z veršů roku 1845.`,
      `The drum words after the inventory of the surviving machine (Blandford 1963, again Sharples 2023, Table 1), corrected from the 1845 print. <span class="w att">Dotted</span> words occur in the verses printed in 1845. Words marked ! have an error of quantity, are not classical, or do not fit their place grammatically; <span class="w noted">underlined</span> words have a note on their reading. Hover for the note. W. B. Hodgson already saw “errors in quantity” in 1845. Missing from the surviving drums are ${lost} of the 1845 verses.`)}</p>`;
}

function renderExempla() {
  const item = v => {
    const p = positionsFor(v.words);
    const miss = p ? [] : v.words.filter((w, k) => findWord(k, w) < 0);
    const shown = p && verseText(p);
    const differs = p && shown.toLowerCase() !== (v.printed ?? v.text).toLowerCase();
    return `<li class="${p ? "" : "off"}"><button type="button" class="ex" data-v="${v.id}" ${p ? "" : "disabled"}>${esc(v.printed ?? v.text)}</button>
      <span class="src">${v.page ? `<a href="${v.page}" target="_blank" rel="noopener">${esc(v.src)}</a>` : esc(v.src)}${v.n ? `, ${L("verš", "verse")} ${v.n}` : ""}</span>
      ${v.emend ? `<span class="emend">${esc(v.emend[state.lang])}</span>` : ""}
      ${v.trans ? `<span class="emend">${esc(v.trans[state.lang])}</span>` : ""}
      ${differs ? `<span class="emend">${esc(L(`Na bubnech: ${shown}`, `On the drums: ${shown}`))}</span>` : ""}
      ${miss.length ? `<span class="emend">${esc(L(`Slovo ${miss.join(", ")} na dochovaných bubnech není, verš na nich nejde nastavit.`, `The word ${miss.join(", ")} is not on the surviving drums, so the verse cannot be set on them.`))}</span>` : ""}</li>`;
  };
  $("#exempla").innerHTML = EXEMPLA.map(item).join("");
  $$("#exempla .ex").forEach(b => b.onclick = () => {
    abort();
    if (state.weight <= 0) { renderWeight(true); return; }
    const v = EXEMPLA.find(x => x.id === b.dataset.v);
    state.positions = positionsFor(v.words);
    SLOTS.forEach((_, k) => renderReel(k, true));
    compose();
    $("#front").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function renderNumbers() {
  const prod = a => a.reduce((x, y) => x * y, 1);
  const SHARPLES = prod(SHARPLES_SIZES);
  const ATT = ATTESTED.map((s, k) => s.size + LOST_1845.filter(x => x.slot === k).length);
  const days = TOTAL / 1440, years = days / 365.25;
  const seen = new Set(state.record.map(r => r.n));
  const rep = N => {
    const k = expectedFirstRepeat(N), d = Math.round(k / 144) / 10;
    return `<tr><td>${fmt(N)}</td><td>${fmt(Math.round(k))} ${L("veršů", "verses")} (${d < 1 ? L("necelý den", "under a day") : L(`asi ${fmt(d)} dne`, `about ${fmt(d)} days`)})</td><td>${fmt(Math.round(chanceOfRepeat(10000, N) * 1000) / 10)} %</td></tr>`;
  };
  $("#numbers").innerHTML = `
    <div class="tscroll"><table class="nums">
      <tr><td>${L("Dochovaný stroj, slova opravená podle tisku 1845 (tato simulace; druhé FORIS je FOCIS)", "The surviving machine, words corrected from the 1845 print (this simulation; the second FORIS is FOCIS)")}</td><td>${SIZES.join(" × ")}</td><td><b>${fmt(TOTAL)}</b></td></tr>
      <tr><td>${L("Sharples 2023 (FORIS dvakrát, počítá se jednou)", "Sharples 2023 (FORIS twice, counted once)")}</td><td>${SHARPLES_SIZES.join(" × ")}</td><td><b>${fmt(SHARPLES)}</b></td></tr>
      <tr><td>${L("Jen slova doložená ve verších z roku 1845", "Only the words found in the verses of 1845")}</td><td>${ATT.join(" × ")}</td><td><b>${fmt(prod(ATT))}</b></td></tr>
      <tr><td>${L("Peterovy tabulky „Artificial Versifying“ (1677), bez přehazování míst", "Peter’s tables, “Artificial Versifying” (1677), without permuting places")}</td><td>9⁶</td><td><b>${fmt(531441)}</b></td></tr>
    </table></div>
    <p>${L(`Rok 1845 slíbil „několik milionů obměn“ a tvrdil, že stroj se od dokončení nikdy neopakoval. Při verši za minutu (1 440 denně) by bubny vystačily na ${fmt(Math.round(days))} dní, tedy asi ${fmt(Math.round(years))} let, kdyby se žádný verš neopakoval.`,
      `In 1845 the machine was said to be “capable of several millions of changes” and never to have repeated itself since its completion. At a verse a minute (1,440 a day), the drums would last ${fmt(Math.round(days))} days, about ${fmt(Math.round(years))} years, if no verse came twice.`)}</p>
    <p>${L("Jenže bubny volí náhodně, a pak přichází narozeninový paradox: první opakování se čeká mnohem dřív.", "But the drums choose at random, and then the birthday paradox applies: the first repeat comes much sooner.")}</p>
    <div class="tscroll"><table class="nums">
      <tr><th>${L("veršů", "verses")}</th><th>${L("první opakování asi po", "first repeat after about")}</th><th>${L("šance na opakování za týden (10 000 veršů)", "chance of a repeat within a week (10,000 verses)")}</th></tr>
      ${rep(TOTAL)}${rep(SHARPLES)}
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
    ["P. Sharples, The Eureka Latin Verse Machine, IEEE Annals of the History of Computing 45(1), 2023 (arXiv): the mechanism, the alphabet on the staves, Table 1 of the drum words", "https://arxiv.org/abs/2301.05570"],
    ["D. W. Blandford, The Eureka, Greece & Rome 10(1), 1963, pp. 71–78: the first list of the drum words", "https://www.cambridge.org/core/journals/greece-and-rome/article/eureka/2854D7A570EB5FEABE3EF2A7F8FABD74"],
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
  $("#wind").onclick = () => { state.weight = CYCLES_PER_WINDING; renderWeight(); renderPhases(); };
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
  drawKaleido($("#kaleido"), numberOf(state.positions), 0);
  renderMachines("eureka", "../");
}

init();
