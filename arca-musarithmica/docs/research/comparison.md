# Our mockup and the existing implementations

Status: rev. 2, 2026-12-03 (Syntagma I complete in the mockup; §4 verified). Sources and licences: `sources.md`. "Checked" = we read the code or ran the
program/site; otherwise the claim comes from the authors' papers.

## 1. What exists

| | Cashner (arca1650.info) | Bumgardner 2009 | Park / rosyrosys 2026 | Bohnert 2010 | **Our mockup** |
|---|---|---|---|---|---|
| Language, output | Haskell → MEI → Verovio (server), web form | Perl → ABC / MIDI | Python → MIDI / MusicXML, browser demo | Java | ES modules in the browser → mensural SVG, Web Audio, MIDI |
| Data | own transcription of Syntagma I and II (not reusable: all rights reserved) | Schott's *Organum mathematicum* tables (1668), not the 1650 print | **invented** pinax data, not Kircher's | not online | **own transcription of Pinax I–XI from the 1650 scan** (PD), diffed against Cashner, disputed places read a third time blind; **Syntagma II (florid Pinax I–VI) read by us twice**, failing permutations re-read blind |
| Scope | Syntagma I all rods + Syntagma II (florid) | the Organum's music tariffa | demo | Syntagma I/II | **Syntagma I, all rods** (prose and ten metres) **+ Syntagma II (florid)**, with *Tonus B* for Pinax IV |
| Text input | own text only as prose; prepared texts with metre (checked) | fixed examples | — | — | own text, prose **or any of the ten metres**, strophes by blank lines, live |
| Choice of permutation | drawn by the program; no hand choice on the web form (checked) | random | random | ? | **by lot (seed in the URL) or by hand, row by row — Kircher's own procedure** |
| Tone table | engraving; tone XII has a ninth entry (slip) | Organum | — | engraving + p. 51 discussed | engraving, checked on the plate |
| Affects | short English labels ("Pious, religious", "Warlike"…) (checked) | — | — | — | Kircher's full Latin wording from the lid, with cs/en translation |
| Voice ranges | wider than Kircher's (Cantus a3–f5 …) | register columns of the Organum | — | — | *Scala musica* of the plate, natural **and** *metabolicus* clefs |
| Octave placement | exhaustive search with a badness score | per-voice octave + stepwise | — | ? | *optimus* (dynamic programming, same goal as Cashner) or *proximus* (note by note) |
| Ficta | rule set (bass first, then upper voices) | — | — | ? | only the table's accidentals, switchable — **weaker** |
| Misprints in the tables | silently corrected in his data (the consonant values appear without a note) | — | — | ? | **print kept, errata layer with print / emended toggle, found by a consonance test** |
| Link to the source | image of the plate | — | BnF figures in the paper | — | **IIIF crop of the very column next to the table**, page references in the trace |
| Explanation | papers | paper | paper | thesis | **Ratio panel: every decision with its source** |
| Triple time | dotted values written into the data (`BrD BrD`) | ? | — | ? | **print kept (`Br Br`), read by the rules of perfection**, imperfect and altered notes shown in the trace |
| Notation | modern (Verovio) | ABC | MusicXML | — | white mensural notation with the period clefs, or modern notation via Verovio; MEI 5 download |
| Kircher's own examples | — | — | — | — | **Exempla selector: his worked examples (pp. 78–122) with text, tone, mensuration, printed musarithms and how they relate to the tables** |

## 2. Verdict

* **More complete and musically more refined: Cashner.** Both syntagmata, a real ficta rule set, MEI.
  Our mockup now covers both syntagmata and exports MEI too, but has only the table's ficta.
* **Closer to the device and the print: ours.** The user can do exactly what Kircher prescribes — pick a row
  on a rod by hand — and sees the row in the original print beside the transcription. Ranges, clefs and
  affects come from the plate, not from a modern reading. Kircher's misprints are kept visible instead of
  silently fixed.
* **New results that come out of our approach:**
  * the consonance test (triad, suspension, passing note) finds the misprints automatically — 50 digits in
    Pinax I–XI, most of them confirmed by a parallel copy of the same permutation on the rod — and accepts
    every emended row; Cashner's data contain the consonant values without saying that they are corrections;
  * a blind third reading confirmed our transcription at 118 of 121 disputed voice rows; Cashner's data
    differ from the print in about 120 rows (mostly silent emendations, one repeated permutation in
    Pinax VIII) and in one tone-table entry (see `sources.md` §6);
  * the triple rows are printed in true mensural notation and need the rules of perfection — the print's
    `Br Br` is not a misprint for `BrD BrD`;
  * a demonstration that Kircher's simple style uses prepared suspensions (the cadential ii⁶₅), not only
    triads.
* **Other implementations** are either built on different data (Bumgardner: Schott 1668; Park: invented) or
  unavailable (Bohnert), so they are not comparable as reconstructions of the 1650 ark.

## 3. How to make it better while staying faithful

Faithful = nothing the 1650 book does not contain is presented as Kircher's; every addition is marked
as ours (analysis, modern aid) or as another period source.

1. ~~**Complete Syntagma I**~~ — done (2026-12-03): transcribe → diff → blind re-read → consonance and
   perfection tests → errata.
2. **Examen** panel (analysis, clearly ours): consonance, suspensions, parallel fifths and octaves,
   voice crossings and ranges per row; statistics over the whole rod ("how Kircher wrote").
3. **Ars combinatoria counter**: how many different settings the ark can make for the current text
   (rows × rhythms × tones), next to Kircher's own boast — a period idea (see §4) made visible.
4. **Arca physica**: the HAB Wolfenbüttel photographs (PD) of the real box and its rods; show the rod that
   corresponds to the chosen column.
5. **Mensa tonographica (p. 51)** as a comparison view of the conflicting table, and the *mixtura tonorum*
   rows from the lid.
6. **Choice by affect**: Kircher selects the tone by the affect of the text; offer "choose the affect, the
   ark gives the tone" (data are on the lid).
7. **Ficta rules** as switchable, documented rules (our rules, labelled as such).
8. **Cross-check with the Braunschweig arca data** (CC BY 4.0).

## 4. Period extensions

Checked against the sources on 2026-12-03 (page images opened = [O]; secondary report only = [S]). Ordered
by how close each one is to the ark and how cheaply it fits the mockup.

| # | Period source | What it is | Link to the ark | Public source | Fit |
|---|---|---|---|---|---|
| 1 | **Kircher's pinned cylinder**, MU II, book IX (*Magia consoni et dissoni*, running head "Magia Phonocamptica"), pp. 312–321 [O] | "Cylindrum phonotacticum construere": a column cylinder for short tunes and a drum for long ones; p. 315 the cylinder **unrolled into a grid** of 15 *tactus* rows × 36 keys (F–e'', chromatic); pp. 316 ff. a **ricercata by J. K. Kerll** to be pinned; p. 320 eight tunes on one cylinder by shifting it | Kircher's second "programmed" machine, same book; the unrolled grid is a period piano roll | same e-rara copy (PDM), page ids 8404358–8404366 ([p. 315](https://www.e-rara.ch/zuz/content/pageview/8404361)) | **done (mockup panel V):** cantilena of p. 313 transcribed, checked against the grid of p. 315 (127 of 132 pins found), the ark's output pinned and played |
| 2 | **K. Schott, *Organum mathematicum*** (Würzburg 1668), liber IX "Musicus", pp. 761 ff. [O, OCR] | Kircher's ark packed into a cabinet: tablets for Euripidean, Archilochian and Sapphic verses (Praxis I–II simple, III florid); cap. VIII *bacilli musurgici* for parts over a given bass | a reduced, school version of the ark; surviving chests in Florence and Munich | [archive.org `bub_gb_wMH1ExtJsOsC`](https://archive.org/details/bub_gb_wMH1ExtJsOsC) (PDM) | high: a switch "Arca 1650 / Organum 1668"; compare with Bumgardner 2009, who implemented the Organum |
| 3 | **Napier's rods**, *Rabdologiae* (Edinburgh 1617) [O] | multiplication rods | the Organum's first compartment holds them ("tabellae Neperianae"): the same rods-in-a-box idea for arithmetic | [archive.org `rabdologiaseunu00napi`](https://archive.org/details/rabdologiaseunu00napi) (PD) | trivial: a companion demo |
| 4 | **Leibniz, *Dissertatio de arte combinatoria*** (1666), probl. VI [O] | "dato textu omnes melodias possibiles invenire": for a 6-syllable text on ut–la Leibniz counts **187 920** melodies and criticises Harsdörffer's 120 | the combinatorial idea behind the ark, counted by a contemporary | [archive.org `ita-bnc-mag-00000844-001`](https://archive.org/details/ita-bnc-mag-00000844-001) — images © ProQuest/BNCF: link only, do not embed | high: the *ars combinatoria* counter (§3.3) with Leibniz's own figure |
| 5 | **Mersenne, *Harmonie universelle*** (1636) [S: Nouvelles Annales 1854] | tables of permutations up to 64; all 720 orders of ut re mi fa sol la (p. 112) | the same counting, a generation before Kircher | Gallica (not opened) | medium: part of the counter |
| 6 | **Harsdörffer, *Fünffacher Denckring der teutschen Sprache*** (*Erquickstunden* II, 1651, p. 516 + plate) [O] | five rotating rings (48 prefixes, 60 initials, 12 medials, 120 finals, 24 suffixes = 99 532 800 words; the often quoted 97 209 600 is not on the pages read) | the same *ars combinatoria*, for words; cited by Leibniz | [HAB `224-2-quod`](https://diglib.hab.de/drucke/224-2-quod/start.htm), image 00535 (licence not checked) | high: rotating rings |
| 7 | **Kircher, *Polygraphia nova*** (1663) [S] | *arca steganographica*: a chest of 24 compartments with sticks for ciphers | Kircher's own rods-in-a-box for language | Google Books (not opened) | medium: needs the book's tables |
| 8 | **Salomon de Caus, *Les raisons des forces mouvantes*** (1615), Problèmes XXVIII–XXXI [O] | water-driven pinned wheel; the plate pins **65 bars of Striggio's madrigal "Chi farà fed' al cielo" in Peter Philips's keyboard version** | a period "program" on a cylinder, 35 years before the ark | [archive.org `raisonsdesforce00Caus`](https://archive.org/details/raisonsdesforce00Caus) (PD); the piece on IMSLP (PD) | high: the wheel as an alternative player |
| 9 | **Musical dice games** [O] | Kirnberger, *Der allezeit fertige Polonoisen- und Menuettencomponist* (Berlin; usually 1757, the BSB copy's title has 1767); "Mozart" K. Anh. C 30.01 — **spurious** (Köchel catalogue), printed by Simrock in **Bonn** 1793 and Rellstab in Berlin c. 1790 (not "1792 Berlin") | the ark's idea a century later: fixed bars chosen by lot | IMSLP scans (PD) | high: same mechanism (choice by lot) with a different data set |
| 10 | **Zaragoza, *Fábrica y uso de varios instrumentos mathemáticos*** (1675) [S] | a *compás harmónico* (proportional compass for intervals, meantone and equal divisions) | not combinatorial: a tuning tool | MPIWG ECHO (not opened) | medium: a temperament comparator; the article sometimes cited as "Bordas 1998, *Early Music*" was not found |

**Period criticism (shown under "Quid est Arca?").** Swift, *Gulliver's Travels* (London 1726), part III,
ch. 5: the professor at the academy of Lagado and his frame of word blocks turned by forty handles, so that
"the most ignorant person … without the least assistance from genius or study" might write books. Swift
names no one; the passage is usually read as a satire on the *ars combinatoria* (Llull, Kircher, Leibniz).
Text from Project Gutenberg #829 (public domain), the Czech rendering is ours (the published Czech
translations are in copyright). The contrast drawn in the note: Lagado samples single words, so almost
nothing it draws is a sentence; the ark samples only from tried four-part phrases, so every draw is
well-formed, and the price is that it can only recombine what Kircher put on the rods.

Not period additions but the ark's own plate (Iconismus XIV):

* **Mixtura tonorum** — the lid has a row of four Roman numerals per tone, the tones it combines with. A first
  reading exists and must be checked on the plate before use.
* **The instruments drawn on the plate** (lyres, sistrum, diaulos, syrinx, lituus…) are captioned as
  antiquities ("Veterum Graecorum Instrumenta musica…"); Kircher names no instrument for performing the
  ark's music. The organ sound of the mockup is our choice, not his.

**Recommended order:** pinned cylinder (1) as a second player of the ark's output (**implemented**, see below) → *ars combinatoria* counter
with Leibniz's figure (4) → Schott's Organum switch (2) → dice game (9) as a contrast. Each one is marked
in the UI as "another period source", not as Kircher's ark.

**The cylinder in the mockup** (`arca-musarithmica/app/cylinder.js`, `cylview.js`, `data/cylinder.js`, panel V, marked
"another period source — not part of the ark"):

* One tactus = one row, eight parts in duple time (Kircher: four printed parts, each halved in the mind); we use
  twelve for the two triple proportions. A pin ends a quarter of a part before the next note. The cylinder is one
  tactus longer than the piece (the return to the start).
* The ark's output is transposed by the simplest shift that puts every note on the 36 keys; notes still outside
  are moved by an octave and drawn with a red edge. A unison of two voices is one pin.
* Kircher's *cantilena* (p. 313, 13 tactus, G, no signature; bass as described note by note on p. 314) was
  transcribed afresh and pinned by the same function; every predicted pin was then looked for on the scan of the
  p. 315 grid: **127 of 132 found**. Not found: five short pins of the diminutions (t. 2, 6, 10, 11). The woodcut
  adds an f♯' pin in the altus of t. 8 where the notation prints no sharp, and holds the final chord over a
  14th row.
* Not yet: the column cylinder vs. drum choice, the eight-tunes-by-shifting trick (p. 320) and Kerll's
  ricercata (pp. 316 ff.).

Corrections to common claims found on the way: "Musurgia mechanica" is the ark itself (book VIII, pars V,
p. 185), not a barrel organ; the piece on Kircher's cylinder is by Kerll, not Froberger; the Mozart dice game
is not by Mozart and was not printed in Berlin in 1792.
