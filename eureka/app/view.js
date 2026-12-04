// The front of the Eureka after the engraving in the Illustrated London News (19 July 1845, p. 37): a small
// bureau book-case with a carved crest, a cornice on two Corinthian columns, the tablet with its inscription,
// a frieze and, below it, the aperture in which the verse appears. Drawn simply, in ebony, bronze and ivory.
// The staves are ivory slips lettered blank, A … Z, Æ, Œ from the window upwards; one falls by one letter-space
// per letter to show it (verse.js staveTargets).

import { SLOTS } from "./data/lexicon.js";
import { TABLET } from "./data/verses.js";
import { ALPHABET, STAVES } from "./verse.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const W = 1200, H = 720;
const IN0 = 150, IN1 = 1050;                 // inner width between the columns
const AP_Y = 452, CELL = 36;                 // top of the aperture; one letter-space on a stave
const SW = 17, SG = 1.2, WG = 12;            // stave width, gap between staves, gap between words
export const staveOffset = drop => drop * CELL; // a stave falls this far to show its letter

// x of every stave, left to right, the six words separated by a wider gap
export const STAVE_X = (() => {
  const total = STAVES.reduce((a, n) => a + n * (SW + SG), 0) + (STAVES.length - 1) * WG;
  let x = (IN0 + IN1) / 2 - total / 2;
  const xs = [];
  STAVES.forEach((n, s) => {
    for (let k = 0; k < n; k++) { xs.push(x); x += SW + SG; }
    x += WG;
  });
  return xs;
})();

function column(x) {
  const flutes = [6, 14, 22, 30, 38].map(d => `<line x1="${x + d + 8}" y1="168" x2="${x + d + 8}" y2="612" class="flute"/>`).join("");
  return `<g class="column">
    <rect x="${x}" y="150" width="62" height="22" class="bronze" rx="2"/>
    <path d="M${x - 6} 150 q10 -26 22 -10 q9 -16 18 0 q9 -16 18 0 q12 -16 22 10 z" class="bronze acanthus"/>
    <rect x="${x + 6}" y="172" width="50" height="444" class="ebony-2"/>${flutes}
    <rect x="${x - 2}" y="612" width="66" height="14" class="bronze" rx="2"/>
    <rect x="${x - 8}" y="626" width="78" height="10" class="bronze-lo" rx="2"/>
  </g>`;
}

export function frontSVG(L) {
  const strips = STAVE_X.map((x, i) => {
    const cells = ALPHABET.map((ch, k) => {
      const y = AP_Y + 4 - (k + 1) * CELL;
      return `<rect x="${x}" y="${y}" width="${SW}" height="${CELL - 1}" class="cell"/><text x="${x + SW / 2}" y="${y + CELL / 2 + 7}" class="st-letter">${ch}</text>`;
    }).join("");
    return `<g class="stave" id="stave-${i}" data-i="${i}">
      ${cells}<rect x="${x}" y="${AP_Y + 4}" width="${SW}" height="${CELL - 1}" class="cell head"/>
      <rect x="${x - 0.5}" y="${AP_Y + 3 + CELL}" width="${SW + 1}" height="6" class="foot"/></g>`;
  }).join("");
  const tab = (lines, x) => lines.map((t, n) => `<text x="${x}" y="${232 + n * 34}" class="tab-line">${esc(t)}</text>`).join("");
  const frieze = Array.from({ length: 22 }, (_, n) => {
    const x = IN0 + 12 + n * 40;
    return `<path d="M${x} 404 q10 -14 20 0 t20 0" class="scroll"/><circle cx="${x + 10}" cy="400" r="2.2" class="bronze"/>`;
  }).join("");
  // word marks under the aperture: the six places
  const marks = SLOTS.map((s, n) => {
    const from = STAVES.slice(0, n).reduce((a, b) => a + b, 0), to = from + STAVES[n] - 1;
    const x0 = STAVE_X[from], x1 = STAVE_X[to] + SW;
    return `<line x1="${x0}" x2="${x1}" y1="${AP_Y + CELL + 22}" y2="${AP_Y + CELL + 22}" class="slot-rule"/>
      <text x="${(x0 + x1) / 2}" y="${AP_Y + CELL + 38}" class="slot-lab">${n + 1}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="front-svg" role="img" aria-label="${esc(L("Průčelí stroje Eureka s oknem, v němž se objevuje verš", "The front of the Eureka with the aperture in which the verse appears"))}">
  <defs>
    <linearGradient id="ebony" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a221c"/><stop offset=".55" stop-color="#17120e"/><stop offset="1" stop-color="#0c0907"/></linearGradient>
    <linearGradient id="bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6b979"/><stop offset=".45" stop-color="#b0793c"/><stop offset="1" stop-color="#6e4520"/></linearGradient>
    <linearGradient id="ivory" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#efe4cb"/><stop offset=".5" stop-color="#fbf6ea"/><stop offset="1" stop-color="#e9dcbf"/></linearGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.35" numOctaves="2" seed="7"/>
      <feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.04  0 0 0 0 0.03  0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <clipPath id="case"><rect x="${IN0 - 10}" y="172" width="${IN1 - IN0 + 20}" height="440"/></clipPath>
    <clipPath id="aperture"><rect x="${IN0 + 8}" y="${AP_Y + 4}" width="${IN1 - IN0 - 16}" height="${CELL - 1}"/></clipPath>
  </defs>
  <!-- crest and cornice -->
  <rect x="470" y="14" width="260" height="46" rx="4" class="ebony"/>
  <path d="M488 46 q22 -30 44 -6 q18 18 34 -4 q16 -22 34 0 q16 22 34 4 q18 -18 34 6 q22 -24 44 6" class="scroll crest"/>
  <rect x="460" y="56" width="280" height="8" class="bronze"/>
  <rect x="80" y="64" width="1040" height="28" class="ebony"/>
  <rect x="60" y="92" width="1080" height="14" class="bronze"/>
  <rect x="80" y="106" width="1040" height="44" class="ebony"/>
  <path d="M100 128 h1000" class="bead"/>
  <path d="M1112 70 q22 4 18 24 q-4 14 -16 8" class="scroll"/>
  <!-- the case behind the columns -->
  <rect x="${IN0 - 30}" y="150" width="${IN1 - IN0 + 60}" height="476" class="ebony"/>
  <rect x="${IN0 - 30}" y="150" width="${IN1 - IN0 + 60}" height="476" class="grain" filter="url(#grain)"/>
  <!-- the staves: inside the case, seen only through the aperture unless the panel is taken off -->
  <g class="interior" clip-path="url(#case)"><rect x="${IN0 - 10}" y="172" width="${IN1 - IN0 + 20}" height="440" class="dark"/>
    <g class="strips">${strips}</g></g>
  <!-- the front panel: tablet, frieze, a frame round the aperture (an even-odd cut-out) -->
  <path class="panel" fill-rule="evenodd" d="M${IN0 - 10} 172 h${IN1 - IN0 + 20} v440 h${-(IN1 - IN0 + 20)} z M${IN0 + 8} ${AP_Y + 4} h${IN1 - IN0 - 16} v${CELL - 1} h${-(IN1 - IN0 - 16)} z"/>
  <path class="panel-grain" fill-rule="evenodd" filter="url(#grain)" d="M${IN0 - 10} 172 h${IN1 - IN0 + 20} v440 h${-(IN1 - IN0 + 20)} z M${IN0 + 8} ${AP_Y + 4} h${IN1 - IN0 - 16} v${CELL - 1} h${-(IN1 - IN0 - 16)} z"/>
  <g class="face-deco">
    <rect x="${IN0 + 20}" y="182" width="${IN1 - IN0 - 40}" height="190" rx="3" class="tablet"/>
    <rect x="${IN0 + 28}" y="190" width="${IN1 - IN0 - 56}" height="174" rx="2" class="tablet-rule"/>
    ${tab(TABLET.slice(0, 4), IN0 + 48)}${tab(TABLET.slice(4, 8), IN0 + 330)}${tab(TABLET.slice(8), IN0 + 612)}
    <g class="frieze">${frieze}</g>
    ${marks}
    <rect x="530" y="${AP_Y + CELL + 54}" width="140" height="28" rx="3" class="plate"/>
    <text x="600" y="${AP_Y + CELL + 74}" class="plate-text">EUREKA</text>
    ${[0, 1, 2].map(n => `<line x1="${IN0 + 20}" x2="${IN1 - 20}" y1="${578 + n * 10}" y2="${578 + n * 10}" class="slat"/>`).join("")}
  </g>
  <rect x="${IN0 + 8}" y="${AP_Y + 4}" width="${IN1 - IN0 - 16}" height="${CELL - 1}" class="ap-glass"/>
  <rect x="${IN0 + 2}" y="${AP_Y - 2}" width="${IN1 - IN0 - 4}" height="${CELL + 11}" rx="3" class="ap-frame"/>
  ${column(70)}${column(1068)}
  <g class="tassel" id="tassel-l"><line x1="140" y1="160" x2="140" y2="300" class="cord"/><path d="M134 300 h12 l4 26 h-20 z" class="bronze"/></g>
  <g class="tassel" id="tassel-r"><line x1="1060" y1="160" x2="1060" y2="300" class="cord"/><path d="M1054 300 h12 l4 26 h-20 z" class="bronze"/></g>
  <!-- the top of the lower case -->
  <rect x="50" y="636" width="1100" height="16" class="bronze-lo"/>
  <rect x="64" y="652" width="1072" height="68" class="ebony"/>
  <rect x="120" y="668" width="960" height="52" rx="2" class="panel-sunk"/>
</svg>`;
}

// One stave and its wire, enlarged (the mechanism panel): the stave falls until it rests on the wire of the
// word's letter; wire length = how far the stave may fall. Our reconstruction of what Sharples describes.
// Drawn after the fall: the cell in the window is entry `drop` of [blank, A … Œ]; the cells below it, down to
// the blank head, hang under the window, and the foot rests on the wire. So the distance from the window to the
// wire is the letter's place in the alphabet. Only a few cells above the window are drawn.
export function staveSVG(L, letter, drop) {
  const C = 16, top = 8, x = 40, cw = 28, ABOVE = 3, seq = ["", ...ALPHABET];
  const win = top + ABOVE * C;
  const cells = [];
  for (let j = Math.min(seq.length - 1, drop + ABOVE); j >= 0; j--) {
    const y = win + (drop - j) * C;
    const fade = j > drop ? ` style="opacity:${(1 - (j - drop) * 0.28).toFixed(2)}"` : "";
    cells.push(`<g${fade}><rect x="${x}" y="${y}" width="${cw}" height="${C - 1}" class="cell ${j === 0 ? "head" : ""} ${j === drop ? "now" : ""}"/>` +
      `<text x="${x + cw / 2}" y="${y + 11.5}" class="st-letter small">${seq[j]}</text></g>`);
  }
  const footY = win + (drop + 1) * C, wireY = footY + 5;
  const H = wireY + 34;
  const bx = x + cw + 14;                      // the brace from the window to the wire
  return `<svg viewBox="0 0 230 ${H}" class="stave-svg" role="img" aria-label="${esc(L("Lišta a drát", "A stave and its wire"))}">
    <rect x="${x - 14}" y="${win - 2}" width="${cw + 28}" height="${C + 3}" class="win-band"/>
    ${cells.join("")}
    <rect x="${x - 1}" y="${footY}" width="${cw + 2}" height="5" class="foot"/>
    <line x1="${x - 16}" x2="${x + cw + 16}" y1="${wireY + 1.5}" y2="${wireY + 1.5}" class="wire"/>
    <text x="${bx + 8}" y="${win + 11}" class="ann">${esc(L("okno", "window"))}${letter ? `: ${letter}` : ""}</text>
    ${drop > 0 ? `<path d="M${bx} ${win + C + 2} h4 V${wireY - 1} h-4" class="brace"/>
    <text x="${bx + 8}" y="${(win + C + wireY) / 2 + 4}" class="ann dim">${esc(L(`${drop} ${drop === 1 ? "pole" : drop < 5 ? "pole" : "polí"}`, `${drop} space${drop === 1 ? "" : "s"}`))}</text>` : ""}
    <text x="${x - 16}" y="${wireY + 18}" class="ann">${esc(L(`drát slova (${letter ? `písmeno ${letter}` : "mezera"})`, `the word’s wire (${letter ? `letter ${letter}` : "blank"})`))}</text>
  </svg>`;
}
