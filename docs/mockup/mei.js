// MEI 5 export of a composed score, in modern notation (CMN). Pure function, no DOM: used for the download,
// for the modern view (rendered by Verovio) and in the tests.
// Values are halved as in the MIDI export: semibreve = half note, minim = quarter, … (PPQ = one minim).
// One bar = one breve in C (2/2), three semibreves in ¢3 (3/2), three minims in C3 (3/4).
import { PPQ, VOICES, VOICE_NAMES, ROMAN, MENSURAE, letterOf, octaveOf, tone, signatureAcc, hex } from "./core.js";

const BAR = { duple: 4 * PPQ, tripleMajor: 6 * PPQ, tripleMinor: 3 * PPQ };
// modern clefs: treble, treble, treble-8, bass
const CLEF = { C: 'clef.shape="G" clef.line="2"', A: 'clef.shape="G" clef.line="2"', T: 'clef.shape="G" clef.line="2" clef.dis="8" clef.dis.place="below"', B: 'clef.shape="F" clef.line="4"' };
// note values that can be written in one symbol: [ticks, @dur, @dots]
const UNITS = [[4 * PPQ, 1, 0], [3 * PPQ, 2, 1], [2 * PPQ, 2, 0], [1.5 * PPQ, 4, 1], [PPQ, 4, 0], [0.75 * PPQ, 8, 1], [PPQ / 2, 8, 0], [0.375 * PPQ, 16, 1], [PPQ / 4, 16, 0], [PPQ / 8, 32, 0]];

export const xmlEsc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);
const ACC = { "-1": "f", "1": "s", "0": "n" };

/** Split a duration into writable values (greedy, largest first). */
export function splitTicks(ticks) {
  const out = [];
  let left = ticks;
  while (left > 0.0001) {
    const u = UNITS.find(([t]) => t <= left + 0.0001);
    if (!u) throw new Error(`cannot write ${ticks} ticks`);
    out.push(u); left -= u[0];
  }
  return out;
}

/** Cut every voice into bars; notes over a barline are split and tied. → bars[b][V] = [{ n, ticks, dur, dots, tie }] */
export function barsOf(score) {
  const bar = BAR[score.mensura], total = score.totalTicks, nBars = Math.max(1, Math.ceil(total / bar - 1e-9));
  const bars = Array.from({ length: nBars }, () => Object.fromEntries(VOICES.map(V => [V, []])));
  for (const V of VOICES) for (const [k, n] of score.voices[V].notes.entries()) {
    let t = n.start, left = n.ticks;
    const pieces = [];
    while (left > 0.0001) {
      const b = Math.floor(t / bar + 1e-9), room = (b + 1) * bar - t, take = Math.min(left, room);
      for (const [ticks, dur, dots] of splitTicks(take)) pieces.push({ b, ticks, dur, dots });
      t += take; left -= take;
    }
    pieces.forEach((p, i) => bars[p.b][V].push({ ...p, n, k, piece: i, first: i === 0, tie: n.rest || pieces.length === 1 ? null : i === 0 ? "i" : i === pieces.length - 1 ? "t" : "m" }));
  }
  return { bars, bar };
}

function wordpos(score, n) {
  const p = score.phrases.find(q => q.index === n.phrase), syl = p?.syllables ?? [], i = n.syl;
  if (!syl[i]) return "";
  const start = syl[i].wordStart, end = i === syl.length - 1 || syl[i + 1].wordStart;
  if (start && end) return "";
  return ` wordpos="${start ? "i" : end ? "t" : "m"}" con="d"`;
}

/**
 * MEI document (string). opts: { title, ficta = score.opts.ficta, credit }
 */
export function toMEI(score, opts = {}) {
  const T = tone(score.tone), M = MENSURAE[score.mensura];
  const ficta = opts.ficta ?? score.opts?.ficta ?? true;
  const title = opts.title ?? "Arca musarithmica";
  const sub = `Tonus ${ROMAN[score.tone - 1]} · ${M.sign} · ${score.style === "floridus" ? "stylus floridus" : "stylus simplex"} · ${hex(score.seed)}`;
  const meter = { duple: 'meter.count="2" meter.unit="2"', tripleMajor: 'meter.count="3" meter.unit="2"', tripleMinor: 'meter.count="3" meter.unit="4"' }[score.mensura];
  const key = T.system === "mollis" ? 'keysig="1f"' : 'keysig="0"';
  const { bars } = barsOf(score);
  let id = 0;
  const nid = p => `${p}${++id}`;
  let body = "";
  bars.forEach((B, bi) => {
    body += `<measure n="${bi + 1}" xml:id="${nid("m")}"${bi === bars.length - 1 ? ' right="end"' : ""}>`;
    VOICES.forEach((V, vi) => {
      body += `<staff n="${vi + 1}"><layer n="1">`;
      for (const p of B[V]) {
        const dots = p.dots ? ` dots="${p.dots}"` : "";
        if (p.n.rest) { body += `<rest xml:id="${nid("r")}" dur="${p.dur}"${dots}/>`; continue; }
        const n = p.n, pname = letterOf(n.step), oct = octaveOf(n.step);
        const sig = signatureAcc(score.tone, pname);
        let acc = "";
        if (n.acc !== sig) acc = n.ficta != null && ficta ? "" : ` accid="${ACC[n.acc]}"`;
        else if (n.acc) acc = ` accid.ges="${ACC[n.acc]}"`;
        const tie = p.tie ? ` tie="${p.tie}"` : "";
        let inner = "";
        if (n.ficta != null && ficta && n.acc !== sig) inner += `<accid accid="${ACC[n.acc]}" func="edit" place="above"/>`;
        if (p.first && n.text != null && n.lyric !== false) inner += `<verse n="1"><syl${wordpos(score, n)}>${xmlEsc(n.text)}</syl></verse>`;
        // id = voice, index of the note in the score, piece of a tied note: the player lights the note up by it
        body += `<note xml:id="n-${V}-${p.k}-${p.piece}" dur="${p.dur}"${dots} pname="${pname}" oct="${oct}"${acc}${tie}${inner ? `>${inner}</note>` : "/>"}`;
      }
      body += `</layer></staff>`;
    });
    body += `</measure>`;
  });
  const staffDefs = VOICES.map((V, vi) => `<staffDef n="${vi + 1}" lines="5" ${CLEF[V]}><label>${VOICE_NAMES[V]}</label></staffDef>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-model href="https://music-encoding.org/schema/5.0/mei-CMN.rng" type="application/xml" schematypens="http://relaxng.org/ns/structure/1.0"?>
<mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0">
<meiHead>
<fileDesc>
<titleStmt><title>${xmlEsc(title)}</title><title type="subordinate">${xmlEsc(sub)}</title></titleStmt>
<pubStmt><availability><p>Generated by the Arca musarithmica re-enactment (MIT). Kircher's tables are in the public domain.</p></availability></pubStmt>
<sourceDesc><source><bibl><author>Athanasius Kircher</author><title>Musurgia universalis</title><pubPlace>Romae</pubPlace><date>1650</date><biblScope>vol. II, book VIII</biblScope></bibl></source></sourceDesc>
</fileDesc>
<encodingDesc><appInfo><application><name>Arca musarithmica</name></application></appInfo>
<editorialDecl><p>Note values halved (semibreve = half note). Accidentals above the staff are musica ficta from Kircher's tone table.</p></editorialDecl></encodingDesc>
</meiHead>
<music><body><mdiv><score>
<scoreDef ${key} ${meter}><staffGrp symbol="bracket" bar.thru="false">${staffDefs}</staffGrp></scoreDef>
<section>${body}</section>
</score></mdiv></body></music>
</mei>
`;
}
