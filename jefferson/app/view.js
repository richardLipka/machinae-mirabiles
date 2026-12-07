// The drawings: the cylinder of wheels on its spindle, and the chart of the reader against block length.
import { letterAt } from "./cipher.js";

const NS = "http://www.w3.org/2000/svg";
const el = (name, attrs = {}, text) => {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
};
const mod = (a, n) => ((a % n) + n) % n;

// Seen from the front: the wheels side by side, the lines round the rim foreshortened towards the top and
// bottom of the cylinder. Line d (relative to the line at the front) is drawn at angle d · 2π/S (S = 26 for
// Jefferson, 25 for Bazeries); only the front half, |d| ≤ 6, is visible. `set` is the line the message is
// set on (0), `sel` the line copied. `kind` is "jefferson" (head and nut) or "bazeries" (a fixed disk with
// the fork that marks the line, and a knurled disk screwed on at the other end).
export function drawCylinder(svg, { wheels, order, rot, view = 0, len, sel, turning = -1, near = [], kind = "jefferson", L, onLetter, onWheel }) {
  const n = order.length, CW = 22, X0 = 70, R = 128, CY = 168, S = wheels[0].length, STEP = (2 * Math.PI) / S;
  const rel = r => mod(r - view + Math.floor(S / 2), S) - Math.floor(S / 2);
  const W = X0 + n * CW + 86;
  svg.setAttribute("viewBox", `0 0 ${W} 340`);
  svg.replaceChildren();
  const defs = el("defs");
  const g = el("linearGradient", { id: "wood", x1: 0, y1: 0, x2: 0, y2: 1 });
  [[0, "#a8916a"], [0.18, "#d9c9a3"], [0.45, "#f6eedb"], [0.6, "#f1e6cd"], [0.85, "#cdb98f"], [1, "#9a835c"]]
    .forEach(([o, c]) => g.append(el("stop", { offset: o, "stop-color": c })));
  const s = el("linearGradient", { id: "iron", x1: 0, y1: 0, x2: 0, y2: 1 });
  [[0, "#2f3337"], [0.45, "#8a9197"], [1, "#2a2d31"]].forEach(([o, c]) => s.append(el("stop", { offset: o, "stop-color": c })));
  const m = el("linearGradient", { id: "metal", x1: 0, y1: 0, x2: 0, y2: 1 });
  [[0, "#8d8a80"], [0.2, "#c9c5b8"], [0.45, "#efece3"], [0.6, "#e6e2d6"], [0.85, "#bdb8aa"], [1, "#85827a"]]
    .forEach(([o, c]) => m.append(el("stop", { offset: o, "stop-color": c })));
  defs.append(g, s, m);
  svg.append(defs);

  const yOf = d => CY + R * Math.sin(d * STEP);
  const vis = d => Math.abs(d) <= 6;
  const right = X0 + n * CW;

  const nx = right + 20;
  if (kind === "bazeries") {
    // the body: a disk fixed to the cylinder with the fork ("fourche indicatrice") at one end, a knurled
    // disk screwed on at the other ("disque moleté de fermeture"), the locking rod along the cylinder
    svg.append(el("rect", { x: 14, y: CY - 4, width: right + 52, height: 8, fill: "url(#iron)", rx: 2 }));
    svg.append(el("rect", { x: X0 - 22, y: CY - R + 6, width: 12, height: 2 * R - 12, rx: 4, fill: "url(#iron)", stroke: "#1f2225" }));
    const yf = rel(0);
    if (Math.abs(yf) <= 6) {
      const y = CY + R * Math.sin(yf * STEP);
      svg.append(el("path", { d: `M ${X0 - 34} ${y} h 22 M ${X0 - 12} ${y - 7} h 9 M ${X0 - 12} ${y + 7} h 9 M ${X0 - 12} ${y - 7} v 14`, class: "fork" }));
      svg.append(el("text", { x: X0 - 26, y: y - 12, class: "cap", "text-anchor": "end" }, L.head));
    }
    svg.append(el("rect", { x: nx - 6, y: CY - 40, width: 14, height: 80, rx: 3, fill: "url(#iron)", stroke: "#1f2225" }));
    for (let t = -36; t <= 36; t += 6) svg.append(el("line", { x1: nx - 6, x2: nx + 8, y1: CY + t, y2: CY + t, class: "knurl" }));
    svg.append(el("text", { x: nx + 1, y: CY + 58, class: "cap", "text-anchor": "middle" }, L.nut));
  } else {
    // the spindle: a head at one end, "a nut and screw" at the other
    svg.append(el("rect", { x: 14, y: CY - 5, width: right + 60, height: 10, fill: "url(#iron)", rx: 2 }));
    svg.append(el("rect", { x: 30, y: CY - 24, width: 12, height: 48, rx: 3, fill: "url(#iron)" }));
    for (let t = 0; t < 7; t++) svg.append(el("line", { x1: right + 30 + t * 5, y1: CY - 5, x2: right + 33 + t * 5, y2: CY + 5, class: "thread" }));
    const hex = [[0, -20], [9, -20], [12, 0], [9, 20], [0, 20], [-3, 0]].map(([dx, dy]) => `${nx + dx},${CY + dy}`).join(" ");
    svg.append(el("polygon", { points: hex, fill: "url(#iron)", stroke: "#1f2225" }));
    svg.append(el("text", { x: 36, y: CY + 44, class: "cap", "text-anchor": "middle" }, L.head));
    svg.append(el("text", { x: nx + 4, y: CY + 44, class: "cap", "text-anchor": "middle" }, L.nut));
  }

  // the bands of the set line and of the line chosen
  const band = (d, cls) => {
    if (!vis(d)) return;
    const a = Math.sin((d - 0.5) * STEP), b = Math.sin((d + 0.5) * STEP);
    svg.append(el("rect", { x: X0 - 6, y: CY + R * a, width: n * CW + 12, height: R * (b - a), class: cls, rx: 2 }));
  };

  for (let i = 0; i < n; i++) {
    const x = X0 + i * CW, gi = el("g", { class: `wheel${i >= len ? " idle" : ""}${i === turning ? " turning" : ""}`, "data-i": i });
    gi.append(el("rect", { x, y: CY - R, width: CW, height: 2 * R, fill: kind === "bazeries" ? "url(#metal)" : "url(#wood)", class: "rim" }));
    // the inked lines between the letters, "from one end to the other of the cylinder"
    for (let d = -7; d <= 6; d++) {
      const t = (d + 0.5) * STEP;
      if (Math.abs(t) < Math.PI / 2) gi.append(el("line", { x1: x, x2: x + CW, y1: CY + R * Math.sin(t), y2: CY + R * Math.sin(t), class: "ink" }));
    }
    for (let d = -6; d <= 6; d++) {
      const r = d + view, c = Math.cos(d * STEP), y = yOf(d);
      const t = el("text", { x: x + CW / 2, y: 0, class: "lt", transform: `translate(0 ${y}) scale(1 ${c.toFixed(3)})`, "data-i": i, "data-r": mod(r, S) }, letterAt(wheels, order, rot, i, r));
      gi.append(t);
    }
    gi.append(el("line", { x1: x, x2: x, y1: CY - R, y2: CY + R, class: "sep" }));
    gi.append(el("text", { x: x + CW / 2, y: CY + R + 18, class: "num" }, order[i]));
    gi.append(el("text", { x: x + CW / 2, y: CY - R - 8, class: "pos" }, i + 1));
    svg.append(gi);
  }
  svg.append(el("line", { x1: right, x2: right, y1: CY - R, y2: CY + R, class: "sep" }));
  for (const r of near) band(rel(r), "nearband");
  band(rel(0), "setband");
  if (sel) band(rel(sel), "selband");
  svg.append(el("text", { x: X0 - 10, y: CY - R - 8, class: "cap", "text-anchor": "end" }, L.pos));
  svg.append(el("text", { x: X0 - 10, y: CY + R + 18, class: "cap", "text-anchor": "end" }, L.wheelNo));

  svg.querySelectorAll("text.lt").forEach(t => t.addEventListener("click", () => onLetter(+t.dataset.i, +t.dataset.r)));
  // the page scrolls over the cylinder as usual; a wheel with the focus turns with the arrow keys
  svg.querySelectorAll("g.wheel").forEach(w => {
    w.setAttribute("tabindex", "0");
    w.setAttribute("aria-label", `${L.pos} ${+w.dataset.i + 1}`);
    w.addEventListener("keydown", e => {
      const d = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (d) { e.preventDefault(); onWheel(+w.dataset.i, d); }
    });
  });
}

// The share of blocks in which the best-scoring line is the message, against the length of the block.
export function drawCurve(svg, curve, { now, L }) {
  const Wd = 380, H = 210, x0 = 40, y0 = 176, w = 320, h = 150, maxN = curve[curve.length - 1].n;
  const X = n => x0 + ((n - 1) / (maxN - 1)) * w, Y = v => y0 - v * h;
  svg.setAttribute("viewBox", `0 0 ${Wd} ${H}`);
  svg.replaceChildren();
  for (const v of [0, 0.25, 0.5, 0.75, 1]) {
    svg.append(el("line", { x1: x0, x2: x0 + w, y1: Y(v), y2: Y(v), class: "grid" }));
    svg.append(el("text", { x: x0 - 6, y: Y(v) + 3, class: "ax", "text-anchor": "end" }, `${Math.round(v * 100)} %`));
  }
  const step = maxN > 24 ? 6 : 5;
  for (const n of [1, ...Array.from({ length: Math.floor(maxN / step) }, (_, i) => (i + 1) * step)]) svg.append(el("text", { x: X(n), y: y0 + 14, class: "ax", "text-anchor": "middle" }, n));
  svg.append(el("text", { x: x0 + w / 2, y: y0 + 30, class: "ax", "text-anchor": "middle" }, L.curveX));
  if (now) svg.append(el("line", { x1: X(now), x2: X(now), y1: Y(0), y2: Y(1), class: "now" }));
  svg.append(el("polyline", { points: curve.map(c => `${X(c.n)},${Y(c.rate)}`).join(" "), class: "curve" }));
  for (const c of curve) {
    const p = el("circle", { cx: X(c.n), cy: Y(c.rate), r: 2.6, class: "pt" });
    p.append(el("title", {}, L.curveTip(c.n, c.rate)));
    svg.append(p);
  }
}
