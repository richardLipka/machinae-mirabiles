// SVG drawings: the head in section, the warp from above, the transducer, the cycle automaton and the
// 400-hook card. Each takes the svg element and a context
//   { k (machine.kinematics), era, L (strings), hl (hovered hook or null), tie, s (machine state), onHook }.
import { PHASES, shed } from "./weave.js";
import { HOOKS as N, liftOf } from "./machine.js";

const NS = "http://www.w3.org/2000/svg";
export function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}
function text(parent, x, y, s, cls = "lbl", anchor = "start") {
  const e = el("text", { x, y, class: cls, "text-anchor": anchor }, parent);
  e.textContent = s;
  return e;
}
function hookable(svg, onHook) {
  svg.querySelectorAll("[data-h]").forEach(n => { n.onmouseenter = () => onHook(+n.dataset.h); n.onmouseleave = () => onHook(null); });
}
function arrowDefs(svg, id) {
  const m = el("marker", { id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, el("defs", {}, svg));
  el("path", { d: "M0 0 L10 5 L0 10 z", class: "arrowhead" }, m);
}

// ---------------------------------------------------------------- 1 · the head in section
const NY = i => 166 + i * 16, HX = i => 210 + i * 28;
export function drawSection(svg, { k, era, L, hl, onHook }) {
  svg.innerHTML = "";
  const hole = i => k.card[i] === 1;
  const sel = i => (era.holeLifts ? hole(i) : !hole(i));
  const push = i => (hole(i) ? 0 : k.face);   // a solid place pushes its needle back, a hole lets it in
  const gm = era.down ? -k.g : k.g;            // Bouchon and Falcon pull the comb down
  const lift = i => (sel(i) && k.g < 0 ? gm : 0);
  el("rect", { x: 170, y: 20, width: 340, height: 360, rx: 6, class: "frame" }, svg);

  // the pattern carrier
  const cx = 82, cy = (NY(0) + NY(N - 1)) / 2, fx = 146 + k.face, g = el("g", {}, svg);
  const holes = (parent, x) => { for (let i = 0; i < N; i++) el("circle", { cx: x, cy: NY(i), r: 4, class: hole(i) ? "hole" : "blank" }, parent); };
  if (era.medium === "prism") {
    for (const sgn of [-1, 1]) for (let j = 0; j < 5; j++)
      el("rect", { x: cx - 58 + k.face - j * 13, y: cy + sgn * (70 + j * 22) - (sgn < 0 ? 20 : 0), width: 8, height: 20, class: "cardface",
        transform: `rotate(${sgn * 25} ${cx - 54 + k.face - j * 13} ${cy + sgn * (70 + j * 22)})` }, g);
    const sq = el("g", { transform: `rotate(${k.rot} ${cx + k.face} ${cy})` }, g);
    el("rect", { x: cx - 64 + k.face, y: cy - 64, width: 128, height: 128, class: "wood" }, sq);
    for (const [px, py] of [[cx + k.face, cy - 64], [cx + k.face, cy + 64]]) el("circle", { cx: px, cy: py, r: 3, class: "peg" }, sq);
    el("rect", { x: fx - 6, y: cy - 66, width: 6, height: 132, class: "cardface" }, sq);
    holes(sq, fx - 3);
    text(svg, 14, 30, L.medium.chain, "lbl b");
    text(svg, cx, cy + 100, L.medium.prism, "lbl", "middle");
  } else if (era.medium === "cylinder") {
    el("circle", { cx: cx + k.face, cy, r: 66, class: "wood" }, g);
    el("circle", { cx: cx + k.face, cy, r: 62, fill: "none", class: "cyl-holes", transform: `rotate(${k.rot / 4} ${cx + k.face} ${cy})` }, g);
    el("rect", { x: fx - 6, y: NY(0) - 8, width: 6, height: NY(N - 1) - NY(0) + 16, class: "cardface" }, g);
    holes(g, fx - 3);
    text(svg, cx, cy + 90, L.medium.cylinder, "lbl", "middle");
  } else {
    const tape = era.medium === "tape", h = tape ? 330 : 150, y0 = tape ? 30 - 16 * k.rot / 90 : cy - 75;
    el("rect", { x: fx - 8, y: y0, width: 8, height: h, class: "cardface" }, g);
    if (tape) for (let r = 0; r < 20; r++) el("line", { x1: fx - 8, x2: fx, y1: y0 + r * 16, y2: y0 + r * 16, class: "rowline" }, g);
    holes(g, fx - 4);
    el("rect", { x: fx - 40, y: cy - 50, width: 30, height: 100, class: "wood" }, g);
    text(svg, fx - 25, cy + 4, "✋", "lbl", "middle");
    text(svg, 60, cy + 90, tape ? L.medium.tape : L.medium.cards, "lbl", "middle");
    text(svg, 60, cy + 104, L.medium.byHand, "lbl", "middle");
  }

  // the griffe (or the comb) and its knives
  const gy = 56 + gm, kx = era.holeLifts ? -15 : -3;
  el("rect", { x: 186, y: gy - 14, width: 228, height: 7, class: "wood" }, svg);
  for (let i = 0; i < N; i++) el("rect", { x: HX(i) + kx, y: gy, width: 11, height: 5, class: "knife" }, svg);
  text(svg, 300, gy - 18, era.down ? L.griffe.down : L.griffe.up, "lbl b", "middle");
  el("rect", { x: 186, y: 352, width: 228, height: 5, class: "wood" }, svg);

  // hooks, then needles and springs
  for (let i = 0; i < N; i++) {
    const x = HX(i) + push(i), y = lift(i), h = hl === i ? " hl" : "", s = sel(i) && k.open ? " sel" : "";
    el("path", { d: `M${x} ${350 + y} L${x} ${50 + y} Q${x} ${42 + y} ${x - 6} ${42 + y} L${x - 9} ${42 + y} L${x - 9} ${55 + y}`, class: `hook${s}${h}`, "data-h": i }, svg);
    el("line", { x1: x, y1: 350 + y, x2: HX(i), y2: 420, class: `cord${s}` }, svg);
    text(svg, HX(i), 372 + Math.min(0, y), String(i + 1), "num", "middle");
  }
  for (let i = 0; i < N; i++) {
    const dx = push(i), y = NY(i), h = hl === i ? " hl" : "";
    el("line", { x1: 148 + dx, y1: y, x2: 470 + dx, y2: y, class: `needle${h}`, "data-h": i }, svg);
    el("ellipse", { cx: HX(i) + dx, cy: y, rx: 5, ry: 3.5, fill: "none", class: `needle${h}` }, svg);
    let d = `M${470 + dx} ${y}`;
    const span = 496 - (470 + dx);
    for (let z = 1; z <= 6; z++) d += ` L${470 + dx + span * z / 6} ${y + (z % 2 ? -4 : 4)}`;
    el("path", { d, class: "spring" }, svg);
  }
  el("rect", { x: 496, y: NY(0) - 10, width: 10, height: NY(N - 1) - NY(0) + 20, class: "wood" }, svg);
  text(svg, 470, NY(N - 1) + 30, L.springs, "lbl", "middle");
  text(svg, 300, NY(0) - 12, L.needles, "lbl b", "middle");
  text(svg, 196, 384, L.hooks, "lbl b", "end");

  // comber board
  el("rect", { x: 186, y: 420, width: 228, height: 10, class: "wood" }, svg);
  for (let i = 0; i < N; i++) el("line", { x1: HX(i), y1: 430, x2: HX(i), y2: 462, class: `cord${sel(i) && k.open ? " sel" : ""}` }, svg);
  text(svg, 418, 440, era.down ? L.comber.down : L.comber.up, "lbl");
  hookable(svg, onHook);
}

// ---------------------------------------------------------------- 2 · the warp from above
const FELL = 300, SHED_Y = 228, ROW = 10;
export function drawWarp(svg, { k, era, L, hl, tie, s, onHook }) {
  svg.innerHTML = "";
  const W = tie.length, step = Math.min(18, 576 / W), EX = e => 40 + step / 2 + e * step;
  const lifted = liftOf(k.card, era), sh = shed(lifted, tie), up = e => k.open && sh[e] === 1;
  const hx = h => 90 + h * 66;
  for (let h = 0; h < N; h++) {
    const on = k.open && lifted[h] === 1, lit = hl === h;
    el("rect", { x: hx(h) - 12, y: 8, width: 24, height: 16, rx: 3, class: `mail${on ? " up" : ""}${lit ? " lit" : ""}`, "data-h": h }, svg);
    text(svg, hx(h), 20, String(h + 1), "num", "middle");
    for (let e = 0; e < W; e++) if (tie[e] === h)
      el("line", { x1: hx(h), y1: 24, x2: EX(e), y2: 96, class: `cord${on ? " sel" : ""}${lit ? " lit" : ""}` }, svg);
  }
  text(svg, 4, 20, L.hooks, "lbl b");
  text(svg, 4, 60, L.harness, "lbl");

  const ph = k.ph, wy = ph === "beat" ? SHED_Y + (FELL - 4 - SHED_Y) * k.u : SHED_Y;
  const weftShown = ph === "pick" || ph === "lower" || ph === "beat";
  // the shuttle leaves from the side it is on (s.side flips when the pick ends); after it, the weft spans the width
  const from = s.side === 0 ? 0 : 640, sx = from + (640 - 2 * from) * k.u;
  const [wx1, wx2] = ph === "pick" ? [Math.min(from, sx), Math.max(from, sx)] : [0, 640];
  const drawEnds = wantUp => {
    for (let e = 0; e < W; e++) {
      if (up(e) !== wantUp) continue;
      el("line", { x1: EX(e), y1: 100, x2: EX(e), y2: FELL, class: `end ${up(e) ? "up" : "down"}`, "stroke-width": step * 0.36 }, svg);
      el("rect", { x: EX(e) - 4, y: up(e) ? 112 : 120, width: 8, height: 10, class: up(e) ? "mail up" : "mail" }, svg);
      if (hl === tie[e]) el("rect", { x: EX(e) - step / 2 + 1, y: 100, width: step - 2, height: FELL - 100, class: "litframe" }, svg);
    }
  };
  drawEnds(false);
  if (weftShown) el("line", { x1: wx1, y1: wy, x2: wx2, y2: wy, class: "weftline" }, svg);
  if (ph === "pick") el("path", { d: `M${sx - 26} ${SHED_Y} Q${sx} ${SHED_Y - 9} ${sx + 26} ${SHED_Y} Q${sx} ${SHED_Y + 9} ${sx - 26} ${SHED_Y}Z`, class: "shuttle" }, svg);
  drawEnds(true);
  const by = ph === "beat" ? 262 + (FELL - 8 - 262) * Math.sin(Math.PI * k.u) : 262;
  el("rect", { x: 20, y: by, width: 600, height: 7, class: "batten" }, svg);
  text(svg, 626, by + 7, L.batten, "lbl", "end");
  text(svg, 4, SHED_Y - 14, L.shed, "lbl");

  el("line", { x1: 20, y1: FELL, x2: 620, y2: FELL, class: "fell" }, svg);
  s.woven.slice(-16).reverse().forEach((r, j) => {
    for (let e = 0; e < W; e++)
      el("rect", { x: EX(e) - step / 2, y: FELL + 2 + j * ROW, width: step, height: ROW, class: `${r.bits[e] ? "cw" : "cf"}${hl === tie[e] ? " lit" : ""}` }, svg);
  });
  text(svg, 4, FELL + 14, L.cloth, "lbl b");
  hookable(svg, onHook);
}

// ---------------------------------------------------------------- 4 · the transducer
export function drawMealy(svg, { k, era, L, tie }) {
  svg.innerHTML = "";
  arrowDefs(svg, "arrM");
  const c = liftOf(k.card, era), W = tie.length;
  for (let h = 0; h < N; h++) el("rect", { x: 6 + h * 9, y: 50, width: 8, height: 14, class: k.card[h] ? "bit on" : "bit" }, svg);
  text(svg, 6, 40, L.mealyIn, "lbl");
  el("line", { x1: 82, y1: 57, x2: 140, y2: 57, class: "edge", "marker-end": "url(#arrM)" }, svg);
  el("circle", { cx: 165, cy: 57, r: 22, class: "node on" }, svg);
  text(svg, 165, 61, "q", "lbl b", "middle");
  el("path", { d: "M152 38 C 140 6, 190 6, 178 38", class: "edge", "marker-end": "url(#arrM)" }, svg);
  text(svg, 165, 12, era.holeLifts ? "c / c∘τ" : "c / ¬c∘τ", "num", "middle");
  el("line", { x1: 188, y1: 57, x2: 222, y2: 57, class: "edge", "marker-end": "url(#arrM)" }, svg);
  const w = 128 / W;
  shed(c, tie).forEach((b, e) => el("rect", { x: 226 + e * w, y: 50, width: w * 0.85, height: 14, class: b ? "cw" : "cf" }, svg));
  text(svg, 226, 40, L.mealyOut(W), "lbl");
}

// ---------------------------------------------------------------- 5 · the cycle automaton
export function drawCycle(svg, { era, L, s }) {
  svg.innerHTML = "";
  arrowDefs(svg, "arrC");
  const cx = 180, cy = 150, R = 112, P = PHASES.length;
  const pos = i => { const a = -Math.PI / 2 + (2 * Math.PI * i) / P; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
  PHASES.forEach((p, i) => {
    const [x1, y1] = pos(i), [x2, y2] = pos((i + 1) % P), dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), r = 30;
    el("path", { d: `M${x1 + dx / d * r} ${y1 + dy / d * r} Q${(x1 + x2) / 2 + (x1 + x2 - 2 * cx) * 0.12} ${(y1 + y2) / 2 + (y1 + y2 - 2 * cy) * 0.12} ${x2 - dx / d * r} ${y2 - dy / d * r}`,
      class: `edge${!era.endless && p === "turn" ? " dash" : ""}`, "marker-end": "url(#arrC)" }, svg);
  });
  PHASES.forEach((p, i) => {
    const [x, y] = pos(i), a = era.actors[p];
    el("circle", { cx: x, cy: y, r: 29, class: i === s.phase && !s.ended ? "node on" : "node" }, svg);
    text(svg, x, y - 1, L.phase[p], "lbl b", "middle");
    text(svg, x, y + 12, L.actor[a], a === "m" ? "actor m" : "actor", "middle");
  });
  text(svg, cx, cy - 8, `${L.card} ${s.card + 1}/${s.deck.length}`, "lbl b", "middle");
  text(svg, cx, cy + 8, s.side === 0 ? `→ ${L.sideL}` : `← ${L.sideR}`, "lbl", "middle");
  if (!era.endless) {
    el("circle", { cx, cy: cy + 34, r: 13, class: s.ended ? "node on stop" : "node stop" }, svg);
    text(svg, cx, cy + 38, "⊣", "lbl b", "middle");
  }
}

// ---------------------------------------------------------------- 3 · the cloth: the design and what was woven
// rows: [{ bits (one per end), t (card index), cur (the card being read), edge (a repeat starts here), label }]
// marks: errorCells() of the chain, keyed by card and end, or null. A float is drawn as the loose thread it is:
// a line down the end (warp) or along the pick (weft). A layer that lifts off is tinted.
const CS = 10, GUT = 22;
export function drawCloth(svg, { rows, tie, hl, marks, onHook, onCell, empty, minRows = 16 }) {
  svg.innerHTML = "";
  const W = tie.length, R = Math.max(rows.length, minRows);
  svg.setAttribute("viewBox", `0 0 ${GUT + W * CS + 2} ${8 + R * CS + 2}`);
  const X = e => GUT + e * CS, Y = r => 8 + r * CS;
  if (!rows.length) {
    el("rect", { x: GUT, y: 8, width: W * CS, height: R * CS, class: "emptycloth" }, svg);
    text(svg, GUT + W * CS / 2, 8 + R * CS / 2, empty, "lbl", "middle");
    return;
  }
  if (rows.length < R) el("rect", { x: GUT, y: Y(rows.length), width: W * CS, height: (R - rows.length) * CS, class: "emptycloth" }, svg);
  rows.forEach((row, r) => {
    const g = el("g", {}, svg);
    for (let e = 0; e < W; e++) {
      const cell = el("rect", { x: X(e), y: Y(r), width: CS, height: CS, class: `${row.bits[e] ? "cw" : "cf"}${hl === tie[e] ? " lit" : ""}`, "data-h": tie[e] }, g);
      if (onCell) { cell.dataset.t = row.t; cell.dataset.e = e; }
    }
    // a layer of picks and ends: their crossings; a layer of ends (or picks) alone: the whole thread
    const ly = marks?.layer, inPick = ly && (ly.picks.size ? ly.picks.has(row.t) : true);
    if (inPick) for (let e = 0; e < W; e++) if (ly.ends.size ? ly.ends.has(e) : true)
      el("rect", { x: X(e), y: Y(r), width: CS, height: CS, class: "layer" }, g);
    if (row.edge && r > 0) el("line", { x1: GUT - 4, x2: X(W), y1: Y(r), y2: Y(r), class: "repeat" }, svg);
    text(svg, GUT - 3, Y(r) + 8, row.label, row.cur ? "tiny b" : "tiny", "end");
    if (row.cur) el("rect", { x: GUT, y: Y(r), width: W * CS, height: CS, class: "currow" }, svg);
  });
  if (marks) rows.forEach((row, r) => {
    for (let e = 0; e < W; e++) {
      const key = `${row.t}:${e}`, cx = X(e) + CS / 2, cy = Y(r) + CS / 2;
      if (marks.warp.has(key)) el("line", { x1: cx, x2: cx, y1: Y(r), y2: Y(r) + CS, class: "float" }, svg);
      if (marks.weft.has(key)) el("line", { x1: X(e), x2: X(e) + CS, y1: cy, y2: cy, class: "float" }, svg);
    }
  });
  if (marks?.layer) for (let e = 0; e < W; e++) if (marks.layer.ends.has(e)) el("rect", { x: X(e) + 1, y: 1, width: CS - 2, height: 4, class: "layermark" }, svg);
  hookable(svg, onHook);
  if (onCell) svg.querySelectorAll("rect[data-t]").forEach(n => { n.onclick = () => onCell(+n.dataset.t, +n.dataset.e); });
}

// ---------------------------------------------------------------- the 400-hook card, to scale
export function drawCard400(svg, { k }) {
  svg.innerHTML = "";
  const cols = 51, rows = 8, p = 11, x0 = 46, y0 = 16;
  el("rect", { x: 6, y: 6, width: x0 + cols * p + 34, height: rows * p + 20, rx: 3, class: "cardface" }, svg);
  for (const x of [22, x0 + cols * p + 12]) el("circle", { cx: x, cy: y0 + rows * p / 2 - 2, r: 7, class: "blank" }, svg);
  for (const x of [x0 - 10, x0 + cols * p + 2]) for (const y of [y0 + 4, y0 + rows * p - 8]) el("circle", { cx: x, cy: y, r: 2, class: "blank" }, svg);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const mine = c === 0;
    el("circle", { cx: x0 + c * p + p / 2, cy: y0 + r * p + p / 2 - 2, r: 3, class: mine ? (k.card[r] ? "hole" : "blank") : "ghost" }, svg);
  }
  el("rect", { x: x0, y: y0 - 4, width: p, height: rows * p + 2, class: "litframe" }, svg);
}
