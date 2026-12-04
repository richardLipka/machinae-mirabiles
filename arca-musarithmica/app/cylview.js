// V. Cylindrus phonotacticus — drawing and playback of the pinned cylinder (logic in cylinder.js).
// Another period source (MU II, lib. IX, pp. 312–316), shown beside the ark, not part of it.
import { pinScore, exemplumScore, CYL_KEYS, keysAt } from "./cylinder.js";
import { esc } from "./core.js";
import { CYLINDRUS } from "./data/cylinder.js";
import { SCAN } from "./data/meta.js";

const $ = id => document.getElementById(id);
const st = { src: "arca", phase: 0, playing: false };
let getScore = () => null, L = (cs) => cs, cyl = null, state = () => "cs", raf = 0, ctx = null, oscs = [], t0 = 0;

const COLW = 16, LEFT = 30, SUBH = 6, TOP = 26; // unrolled grid geometry (px in the SVG)
const DRUM = { w: 36 * 17 + 60, x0: 40, kw: 17, cy: 104, r: 78 };

export function initCylinder(opts) {
  ({ getScore, L } = opts);
  state = () => L("cs", "en");
  document.querySelectorAll("#cylSrc .btn").forEach(b => b.onclick = () => { st.src = b.dataset.src; stop(); render(); });
  $("cylPlay").onclick = play;
  $("cylStop").onclick = stop;
}

function current() {
  if (st.src === "kircher") return pinScore(exemplumScore(CYLINDRUS), { shift: 0 });
  const S = getScore();
  return S && S.phrases.length ? pinScore(S) : null;
}

export function render() {
  if (!$("cylGrid")) return;
  if (st.playing && st.src === "arca") stop();
  cyl = current();
  document.querySelectorAll("#cylSrc .btn").forEach(b => b.classList.toggle("on", b.dataset.src === st.src));
  $("cylPlay").disabled = !cyl;
  renderInfo(); renderGrid(); renderDrum(); renderScan();
}

function renderInfo() {
  if (!cyl) { $("cylInfo").textContent = L("Arca zatím nic nesložila.", "The ark has composed nothing yet."); return; }
  const sh = cyl.shift, w = [];
  w.push(L(`${cyl.tactus} taktů · ${cyl.pins.length} kolíků · válec o ${cyl.length} taktech (${cyl.sub} dílků na takt)`,
    `${cyl.tactus} tactus · ${cyl.pins.length} pins · a cylinder of ${cyl.length} tactus (${cyl.sub} parts per tactus)`));
  if (sh) w.push(L(`transponováno o ${sh > 0 ? "+" : ""}${sh} půltónů, aby se vešlo na 36 kláves F–e''`, `transposed by ${sh > 0 ? "+" : ""}${sh} semitones to fit the 36 keys F–e''`));
  if (cyl.folded) w.push(L(`${cyl.folded} not mimo klaviaturu přeloženo o oktávu (kolík s červeným okrajem)`, `${cyl.folded} notes outside the keys moved by an octave (pin with a red edge)`));
  if (st.src === "kircher") {
    const P = CYLINDRUS.plate;
    w.push(L(`Kircherova kantiléna ze s. ${CYLINDRUS.page}; na mřížce ze s. ${CYLINDRUS.platePage} jsme našli ${P.found} z ${P.pins} jejích kolíků`,
      `Kircher's cantilena from p. ${CYLINDRUS.page}; on the grid on p. ${CYLINDRUS.platePage} we found ${P.found} of its ${P.pins} pins`));
    w.push(L("rytina navíc: ", "the woodcut adds: ") + P.added.map(a => a[state()]).join("; "));
  }
  $("cylInfo").textContent = w.join(" · ") + ".";
}

/* ---- unrolled cylinder, as the plate on p. 315: keys across, tactus down, pins as ivory bars on ebony ---- */
function renderGrid() {
  const box = $("cylGrid");
  if (!cyl) { box.innerHTML = ""; return; }
  const { sub, tactus } = cyl, rowH = SUBH * sub, H = TOP + tactus * rowH + 8, W = LEFT + 36 * COLW + 6;
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:${W}px;height:auto" role="img" aria-label="${L("Rozvinutý válec", "Unrolled cylinder")}">`;
  s += `<rect x="${LEFT}" y="${TOP}" width="${36 * COLW}" height="${tactus * rowH}" class="cg-ground"/>`;
  for (const K of CYL_KEYS) {
    const x = LEFT + K.k * COLW;
    s += `<text x="${x + COLW / 2}" y="${TOP - 8}" class="cg-key${K.label.includes("#") || K.label.startsWith("Bb") || K.label.startsWith("bb") ? " cg-acc" : ""}">${esc(K.label.replace("#", "♯").replace(/^([Bb])b/, "$1♭"))}</text>`;
    if (K.k) s += `<line x1="${x}" y1="${TOP}" x2="${x}" y2="${TOP + tactus * rowH}" class="cg-col"/>`;
  }
  const quarter = sub / 4;
  for (let t = 0; t <= tactus; t++) {
    const y = TOP + t * rowH;
    s += `<line x1="${LEFT}" y1="${y}" x2="${LEFT + 36 * COLW}" y2="${y}" class="cg-tac"/>`;
    if (t < tactus) {
      s += `<text x="${LEFT - 6}" y="${y + rowH / 2 + 4}" class="cg-num">${t + 1}</text>`;
      for (let q = 1; q < 4; q++) s += `<line x1="${LEFT}" y1="${y + q * quarter * SUBH}" x2="${LEFT + 36 * COLW}" y2="${y + q * quarter * SUBH}" class="cg-sub"/>`;
    }
  }
  for (const p of cyl.pins) {
    const x = LEFT + p.key * COLW + COLW / 2 - 3.5, y = TOP + p.at * SUBH, h = Math.max(3, (p.len - 0.25) * SUBH);
    s += `<rect x="${x}" y="${y}" width="7" height="${h}" class="cg-pin v-${p.voice}${p.folded ? " folded" : ""}"><title>${p.voice} ${esc(CYL_KEYS[p.key].label)} · ${L("takt", "tactus")} ${Math.floor(p.at / sub) + 1}</title></rect>`;
  }
  s += `<line id="cgNow" x1="${LEFT - 4}" x2="${LEFT + 36 * COLW + 4}" y1="${TOP}" y2="${TOP}" class="cg-now" visibility="hidden"/>`;
  box.innerHTML = s + "</svg>";
}

/* ---- the drum seen from the front: pins turn up to the line where the keys of the abacus are struck ---- */
function renderDrum(phase = st.phase) {
  const svg = $("cylDrum");
  if (!cyl) { svg.innerHTML = ""; return; }
  const { x0, kw, cy, r } = DRUM, Lc = cyl.length * cyl.sub, W = DRUM.w, x1 = x0 + 36 * kw;
  const ang = a => (2 * Math.PI * (a - phase * cyl.sub)) / Lc; // 0 = at the striking line, positive = still to come
  let s = `<defs><linearGradient id="drumShade" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#0d0907"/><stop offset=".45" stop-color="#4a3626"/><stop offset=".55" stop-color="#4a3626"/><stop offset="1" stop-color="#0d0907"/></linearGradient></defs>`;
  s += `<rect x="${x0 - 6}" y="${cy - r}" width="${x1 - x0 + 12}" height="${2 * r}" fill="url(#drumShade)" stroke="#7d5a1e"/>`;
  s += `<ellipse cx="${x0 - 6}" cy="${cy}" rx="10" ry="${r}" class="drum-cap"/><ellipse cx="${x1 + 6}" cy="${cy}" rx="10" ry="${r}" class="drum-cap"/>`;
  s += `<line x1="${x0 - 16}" y1="${cy}" x2="${x0 - 28}" y2="${cy}" class="drum-axle"/><line x1="${x1 + 16}" y1="${cy}" x2="${x1 + 28}" y2="${cy}" class="drum-axle"/>`;
  const sounding = new Set(st.playing || phase ? keysAt(cyl, phase * cyl.sub) : []);
  for (const p of cyl.pins) {
    let a1 = ang(p.at), a2 = ang(p.at + Math.max(0.35, p.len - 0.25));
    const wrap = Math.floor((a1 + Math.PI) / (2 * Math.PI));
    a1 -= wrap * 2 * Math.PI; a2 -= wrap * 2 * Math.PI;
    const lo = Math.max(a1, -Math.PI / 2), hi = Math.min(a2, Math.PI / 2);
    if (lo >= hi) continue;
    const yA = cy + r * Math.sin(lo), yB = cy + r * Math.sin(hi), mid = (lo + hi) / 2;
    const x = x0 + p.key * kw + kw / 2 - 3, op = (0.35 + 0.65 * Math.cos(mid)).toFixed(2);
    s += `<rect x="${x}" y="${Math.min(yA, yB)}" width="6" height="${Math.max(1.5, Math.abs(yB - yA))}" class="drum-pin${p.folded ? " folded" : ""}" opacity="${op}"/>`;
  }
  // the abacus: one key per column, struck at the line
  for (const K of CYL_KEYS) {
    const x = x0 + K.k * kw, acc = /#|^[Bb]b/.test(K.label);
    s += `<rect x="${x + 1}" y="${cy - r - 26}" width="${kw - 2}" height="${acc ? 16 : 22}" class="abacus${acc ? " acc" : ""}${sounding.has(K.k) ? " down" : ""}"/>`;
  }
  s += `<line x1="${x0 - 8}" y1="${cy}" x2="${x1 + 8}" y2="${cy}" class="drum-strike"/>`;
  svg.setAttribute("viewBox", `0 0 ${W} ${cy + r + 10}`);
  svg.innerHTML = s;
}

function renderScan() {
  const id = CYLINDRUS.plateScan;
  $("cylScan").innerHTML = `<a href="${SCAN.iiif(id, "full", 2000)}" target="_blank" rel="noopener"><img loading="lazy" alt="MU II p. ${CYLINDRUS.platePage} — 1650" src="${SCAN.iiif(id, CYLINDRUS.plateBox.join(","), 360)}"></a>` +
    `<figcaption>${L(`Mřížka válce, MU II s. ${CYLINDRUS.platePage} (tisk 1650)`, `The cylinder grid, MU II p. ${CYLINDRUS.platePage} (1650 print)`)}</figcaption>`;
}

/* ---- playback: one pipe per key, held while a pin presses it; tactus = 1 s ---- */
function play() {
  stop();
  if (!cyl) return;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  const sec = 1 / cyl.sub, start = ctx.currentTime + 0.12;
  const master = ctx.createGain(); master.gain.value = 0.09; master.connect(ctx.destination);
  // a key pressed by two voices at once sounds once
  const seen = new Set();
  for (const p of cyl.pins) {
    const id = `${p.key}@${p.at}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const t = start + p.at * sec, dur = Math.max(0.05, (p.len - 0.25) * sec), f = 440 * 2 ** ((p.midi - 69) / 12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.015);
    g.gain.setValueAtTime(1, t + Math.max(0.02, dur - 0.03)); g.gain.linearRampToValueAtTime(0, t + dur);
    g.connect(master);
    for (const [h, a] of [[1, 1], [2, 0.5], [3, 0.25], [4, 0.1], [6, 0.05]]) {
      const o = ctx.createOscillator(), ga = ctx.createGain();
      o.type = h === 1 ? "triangle" : "sine"; o.frequency.value = f * h; ga.gain.value = a;
      o.connect(ga).connect(g); o.start(t); o.stop(t + dur + 0.02);
      oscs.push(o);
    }
  }
  t0 = start; st.playing = true;
  const tick = () => {
    const ph = Math.max(0, ctx.currentTime - t0);
    if (ph > cyl.tactus + 0.3) { stop(); return; }
    st.phase = ph; renderDrum(ph); moveNow(ph);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
function moveNow(ph) {
  const line = $("cgNow");
  if (!line) return;
  let y = TOP + ph * cyl.sub * SUBH;
  line.setAttribute("y1", y); line.setAttribute("y2", y); line.setAttribute("visibility", "visible");
  const box = $("cylGrid"), svg = line.ownerSVGElement, k = svg.clientWidth / svg.viewBox.baseVal.width;
  y *= k;
  if (y < box.scrollTop + 30 || y > box.scrollTop + box.clientHeight - 30) box.scrollTop = y - box.clientHeight / 3;
}
export function stop() {
  cancelAnimationFrame(raf);
  oscs.forEach(o => { try { o.stop(); } catch { /* already stopped */ } });
  oscs = []; st.playing = false; st.phase = 0;
  if (cyl) { renderDrum(0); $("cgNow")?.setAttribute("visibility", "hidden"); }
}
