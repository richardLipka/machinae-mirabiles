// SVG drawing of the machine: the face with its slits and the keyboard (plate XXXIII, figs. 4–5) and a
// simplified section of the rods, pins and levers (plate XXXII, figs. 1–2). Geometry only; the state comes
// from machine.js. Scale of the face: 1 inch = 40 px (slits ½ in high, 2 in apart, rods move ½ in).

import { COMBINATIONS, TERMS } from "./logic.js";
import { KEYS, pins } from "./machine.js";

const IN = 40;                       // px per inch on the face
const COL0 = 120, COLW = 48;         // centre of the first column, column pitch
const SLIT0 = 112, SLITP = 2 * IN, SLITH = IN / 2;
const WIN = { x: 96, y: 72, w: 768, h: 346 };   // the window in the case, behind the doors
const SLITS = [0, 1, 2, 3].map(r => SLIT0 + r * SLITP);
const cx = i => COL0 + i * COLW;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// front rod offset for each position: a subject key lets the front rods fall, a predicate key raises them
export const faceOffset = p => [0, 0, IN / 2, -IN / 2, -IN][p];

const letterSpan = (ch, cls = "") => {
  const neg = ch === ch.toLowerCase();
  return `<tspan class="${neg ? "neg" : "pos"} ${cls}">${ch}</tspan>`;
};

export function faceSVG(L) {
  const W = 960, H = 610;
  const slits = SLITS;
  const { x: winX, y: winY, w: winW, h: winH } = WIN;
  // door: a mahogany panel with four slits cut through (even-odd path)
  const door = `M${winX} ${winY}h${winW}v${winH}h${-winW}z ` +
    slits.map(y => `M${winX + 8} ${y}h${winW - 16}v${SLITH}h${-(winW - 16)}z`).join(" ");
  const slip = (c, i) => {
    const x = cx(i) - 17;
    const letters = c.label.split("").map((ch, r) =>
      `<text x="${cx(i)}" y="${slits[r] + 16}" class="sl-letter ${ch === ch.toLowerCase() ? "neg" : "pos"}">${ch}</text>`).join("");
    return `<g class="slip" id="slip-${i}" data-i="${i}">
      <rect class="rod-edge" x="${x - 3}" y="${winY - 40}" width="40" height="${winH + 80}"/>
      <rect class="paper" x="${x}" y="${winY - 40}" width="34" height="${winH + 80}"/>${letters}</g>`;
  };
  const keyX = idx => 18 + idx * 44;
  const keys = KEYS.map((k, idx) => {
    const op = !k.letter;
    const label = k.letter
      ? `<text x="${keyX(idx) + 20}" y="556" class="k-letter ${k.letter === k.letter.toLowerCase() ? "neg" : "pos"}">${k.letter}</text>`
      : `<text x="${keyX(idx) + 20}" y="${k.op === "stop" ? 540 : 548}" class="k-op">${
        { finis: "Finis", or: "Or", copula: "Is", stop: "Full" }[k.op]}</text>${k.op === "stop" ? `<text x="${keyX(idx) + 20}" y="556" class="k-op">Stop</text>` : ""}`;
    const name = k.letter
      ? `${k.side === "S" ? L("podmět", "subject") : L("přísudek", "predicate")} ${k.letter}`
      : { finis: "Finis", copula: "Copula (Is)", stop: "Full Stop", or: `Or (${k.side === "S" ? L("podmět", "subject") : L("přísudek", "predicate")})` }[k.op];
    return `<g class="key${op ? " op" : ""}${k.side ? ` side-${k.side}` : ""}" data-key="${k.id}" tabindex="0" role="button" aria-label="${esc(name)}">
      <title>${esc(name)}</title>
      <rect class="key-shadow" x="${keyX(idx) + 1}" y="470" width="40" height="122" rx="4"/>
      <rect class="key-top" x="${keyX(idx)}" y="466" width="40" height="122" rx="4"/>${label}</g>`;
  }).join("");
  const mid = i => keyX(i) + 20;
  return `<svg viewBox="0 0 ${W} ${H}" class="face-svg" role="img" aria-label="${esc(L("Čelo a klávesnice logického stroje", "Face and keyboard of the logical machine"))}">
  <defs>
    <linearGradient id="mahog" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6b2a18"/><stop offset=".5" stop-color="#4a1b0f"/><stop offset="1" stop-color="#2e0f08"/>
    </linearGradient>
    <linearGradient id="bone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbf5e6"/><stop offset="1" stop-color="#e3d6b8"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f1d58e"/><stop offset=".5" stop-color="#bf9340"/><stop offset="1" stop-color="#7a5520"/>
    </linearGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.25" numOctaves="3" seed="4"/>
      <feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.07  0 0 0 0 0.03  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <clipPath id="win"><rect x="${winX}" y="${winY}" width="${winW}" height="${winH}"/></clipPath>
  </defs>
  <rect x="6" y="6" width="948" height="598" rx="10" fill="url(#mahog)"/>
  <rect x="6" y="6" width="948" height="598" rx="10" fill="#000" filter="url(#grain)"/>
  <rect x="6" y="6" width="948" height="34" rx="8" class="cornice"/>
  <rect x="${winX - 10}" y="${winY - 10}" width="${winW + 20}" height="${winH + 20}" rx="4" class="bezel"/>
  <rect x="${winX}" y="${winY}" width="${winW}" height="${winH}" class="interior"/>
  <g clip-path="url(#win)">${COMBINATIONS.map(slip).join("")}</g>
  <path d="${door}" fill-rule="evenodd" class="door"/>
  <path d="${door}" fill-rule="evenodd" class="door-grain" filter="url(#grain)"/>
  ${slits.map(y => `<rect x="${winX + 8}" y="${y}" width="${winW - 16}" height="${SLITH}" class="slit-edge"/>`).join("")}
  ${[0, 1, 2, 3].map(r => `<text x="${winX - 22}" y="${slits[r] + 15}" class="row-lab">${TERMS[r]}</text>`).join("")}
  <rect x="10" y="436" width="940" height="164" rx="6" class="shelf"/>
  <text x="${(mid(1) + mid(9)) / 2}" y="456" class="side-lab">${esc(L("PODMĚT", "SUBJECT"))}</text>
  <text x="${mid(10)}" y="456" class="side-lab">${esc(L("KOPULA", "COPULA"))}</text>
  <text x="${(mid(11) + mid(19)) / 2}" y="456" class="side-lab">${esc(L("PŘÍSUDEK", "PREDICATE"))}</text>
  <line x1="${keyX(1)}" x2="${keyX(9) + 40}" y1="461" y2="461" class="side-rule"/>
  <line x1="${keyX(11)}" x2="${keyX(19) + 40}" y1="461" y2="461" class="side-rule"/>
  <g id="read-ov" class="read-ov" aria-hidden="true"></g>
  ${keys}
</svg>`;
}

// The automatic reading of the face (reading.js readFace): a frame round every column that shows letters,
// a mark above every column (▼ shows, · hidden by a query, the number of the premise that struck it out),
// the cells of a slit where every visible column has the same letter, and that letter right of the window.
export function faceReadSVG(r, struckBy, L) {
  if (!r || r.mode === "open") return "";
  const top = WIN.y - 16, right = WIN.x + WIN.w + 40;
  const frames = r.visible.map(i => `<rect class="ro-frame" x="${cx(i) - 21}" y="${WIN.y + 3}" width="42" height="${WIN.h - 6}" rx="4"/>`).join("");
  const marks = COMBINATIONS.map((_, i) => {
    if (r.visible.includes(i)) return `<text class="ro-mark vis" x="${cx(i)}" y="${top}">▼</text>`;
    if (r.hidden.includes(i)) return `<text class="ro-mark hid" x="${cx(i)}" y="${top}">·</text>`;
    const n = struckBy[i];
    return `<text class="ro-mark struck" x="${cx(i)}" y="${top}">${n == null ? "×" : n + 1}</text>`;
  }).join("");
  const cells = r.rows.map((v, row) => (v ? r.visible.map(i =>
    `<rect class="ro-cell" x="${cx(i) - 16}" y="${SLITS[row] + 1}" width="32" height="${SLITH - 2}"/>`).join("") : "")).join("");
  const verdict = r.rows.map((v, row) => {
    const y = SLITS[row] + 16;
    if (v) return `<text class="ro-row ${v === v.toLowerCase() ? "neg" : ""}" x="${right}" y="${y}">${v}</text>`;
    return r.mode === "query" && r.visible.length ? `<text class="ro-row open" x="${right}" y="${y}">?</text>` : "";
  }).join("");
  return `${frames}${cells}${marks}${verdict}<text class="ro-head" x="${right}" y="${top}">${esc(L("společné", "shared"))}</text>`;
}

// ---- the section (plate XXXII fig. 1) --------------------------------------------------------------
// Rows of each rod, top to bottom, as labelled on the plate: the back rod carries the subject pins, the
// front rod the predicate pins; the two "Or" levers sit on the opposite sides (§48).
export const BACK_ROWS = ["finis", "p-or", "s-d", "s-D", "s-c", "s-C", "s-b", "s-B", "s-a", "s-A", "copula"];
export const FRONT_ROWS = ["finis", "p-A", "p-a", "p-B", "p-b", "p-C", "p-c", "p-D", "p-d", "s-or", "stop"];
const M_COL0 = 190, M_COLP = 40, M_ROW0 = 74, M_ROWP = 32, M_SHIFT = 10;
const mx = i => M_COL0 + i * M_COLP;
const my = r => M_ROW0 + r * M_ROWP;
export const mechOffset = p => [0, 0, M_SHIFT, -M_SHIFT, -2 * M_SHIFT][p]; // front rod; back rod opposite

const rowLabel = (id, L) => {
  if (id === "finis") return "Finis";
  if (id === "copula") return "Is";
  if (id === "stop") return "Full Stop";
  if (id === "p-or") return L("Or (přís.)", "Or (pred.)");
  if (id === "s-or") return L("Or (podm.)", "Or (subj.)");
  return id.slice(2);
};

export function mechSVG(L) {
  const W = 960, H = 500;
  const nRows = BACK_ROWS.length;
  const top = 46, bottom = my(nRows - 1) + 26;
  const levers = (rows, side) => rows.map((id, r) => {
    const y = my(r) + (side === "back" ? -4 : 4);
    return `<line class="lever ${side}" data-lever="${side}:${id}" x1="${M_COL0 - 26}" x2="${mx(15) + 26}" y1="${y}" y2="${y}"/>`;
  }).join("");
  const labels = BACK_ROWS.map((id, r) => `<text x="${M_COL0 - 34}" y="${my(r) + 1}" class="m-lab back ${id.startsWith("s-") && /[a-d]$/.test(id) ? "neg" : ""}" data-row="back:${id}">${esc(rowLabel(id, L))}</text>`).join("")
    + FRONT_ROWS.map((id, r) => `<text x="${mx(15) + 34}" y="${my(r) + 8}" class="m-lab front ${id.startsWith("p-") && /[a-d]$/.test(id) ? "neg" : ""}" data-row="front:${id}">${esc(rowLabel(id, L))}</text>`).join("");
  const rod = (c, i) => {
    const miss = pins(c);
    const pinMarks = (rows, side, x) => rows.map((id, r) => {
      const y = my(r) + (side === "back" ? -4 : 4);
      const letter = id.length === 3 && /^[sp]-/.test(id) ? id[2] : null;
      if (letter) return miss.includes(letter) ? `<circle class="pin" cx="${x}" cy="${y}" r="3.4"/>` : "";
      return `<rect class="op-pin" x="${x - 2.6}" y="${y - 2.6}" width="5.2" height="5.2"/>`;
    }).join("");
    const bx = mx(i) - 6, fx = mx(i) + 6;
    return `<g class="pair" id="pair-${i}" data-i="${i}">
      <path class="cord" d="M${bx} ${top + 2} Q${mx(i)} ${top - 16} ${fx} ${top + 2}"/>
      <g class="mrod back" id="mback-${i}"><rect x="${bx - 4}" y="${top}" width="8" height="${bottom - top}"/>${pinMarks(BACK_ROWS, "back", bx)}</g>
      <g class="mrod front" id="mfront-${i}"><rect x="${fx - 4}" y="${top}" width="8" height="${bottom - top}"/>${pinMarks(FRONT_ROWS, "front", fx)}</g>
      <text x="${mx(i)}" y="${bottom + 30}" class="m-combo">${c.label.split("").map(ch => letterSpan(ch)).join("")}</text>
      <text x="${mx(i)}" y="${bottom + 50}" class="m-pos" id="mpos-${i}">1</text>
    </g>`;
  };
  return `<svg viewBox="0 0 ${W} ${H}" class="mech-svg" role="img" aria-label="${esc(L("Řez mechanismem: tyče, kolíky a páky", "Section of the mechanism: rods, pins and levers"))}">
  <rect x="0" y="0" width="${W}" height="${H}" class="plate"/>
  <text x="${M_COL0 - 34}" y="30" class="m-head back">${esc(L("zadní páky (podmět)", "back levers (subject)"))}</text>
  <text x="${mx(15) + 34}" y="30" class="m-head front">${esc(L("přední páky (přísudek)", "front levers (predicate)"))}</text>
  <line x1="${M_COL0 - 20}" x2="${mx(15) + 20}" y1="${top - 8}" y2="${top - 8}" class="bar"/>
  ${levers(BACK_ROWS, "back")}${levers(FRONT_ROWS, "front")}
  ${COMBINATIONS.map(rod).join("")}
  ${labels}
  <text x="${M_COL0 - 34}" y="${bottom + 30}" class="m-lab small">${esc(L("kombinace", "combination"))}</text>
  <text x="${M_COL0 - 34}" y="${bottom + 50}" class="m-lab small">${esc(L("poloha", "position"))}</text>
</svg>`;
}

// which lever(s) a key pulls, for highlighting
export const leversOf = keyId => {
  if (keyId === "finis") return ["back:finis", "front:finis"];
  if (BACK_ROWS.includes(keyId)) return [`back:${keyId}`];
  if (FRONT_ROWS.includes(keyId)) return [`front:${keyId}`];
  return [];
};
