# Architecture proposal — Arca musarithmica (web)

Status: **PROPOSED**, rev. 1 (2026-12-02). Nothing is implemented yet. Open decisions are listed in §10 and
need the author's answer before work starts. Background: `../research/arca-structure.md`,
`../research/sources.md`. Visual draft: `../../app/index.html`.

## 1. Goal

An educational web application that **re-enacts** Kircher's Arca musarithmica (1650):

* the user enters a text, chooses style, tone and mensuration, and the ark composes four-part music;
* every step the 17th-century user did by hand is **visible and explainable**: which rod, which column,
  which permutation, how digits become pitches, where the program had to fill a gap in Kircher's rules;
* the result is shown in notation (period mensural or modern), played back, and exported as MIDI and MEI;
* every claim in the interface links to a public source (scan page, article).

Non-goals (first versions): Syntagma III (rhetorical figures), metre detection from unmarked text,
a full musicological edition of book VIII, a desktop build.

## 2. Principles

1. **Faithful by default, deviations visible.** The engine follows Kircher wherever he is explicit. Where he
   is silent or contradictory (gaps G1–G7 in the structure note), the choice is a named, switchable
   *policy*, and the trace says which policy was used.
2. **Data is not code.** Kircher's tables live in versioned JSON with provenance (page, plate, scan region)
   and an errata layer. The engine contains no table data.
3. **Pure, deterministic core.** `compose(input, options, seed)` has no DOM and no I/O. The same inputs give
   the same score; the seed goes into a shareable URL.
4. **Trace first.** The core returns a decision trace together with the score. The GUI's explanation panel,
   the tests and the step-by-step animation all read that trace.
5. **Clean-room towards third-party code** (see D1): existing implementations are read and run as oracles
   only, never copied or translated.

## 3. Technology

| Concern | Choice | Licence | Note |
|---|---|---|---|
| Language / build | TypeScript, Vite | MIT | same stack as the author's other web projects; static output |
| UI | plain DOM modules (no framework), CSS custom properties | — | the mockup is already written this way; a small reactive store is enough |
| Notation | **Verovio** (WASM toolkit, MEI in → SVG out) | LGPL-3.0 | renders white **mensural** notation *and* modern notation from the same MEI; loaded lazily as an unmodified module, which keeps an MIT app compatible |
| MIDI file | own small SMF writer (or `midi-writer-js`, MIT) | MIT | format 1, four tracks, lyric meta-events, tempo per mensuration |
| Playback | Web Audio: additive "positive organ" (as in the mockup); optional sampled organ (soundfont licence to be checked); optional **Web MIDI** output to an external instrument | — | no server needed |
| Tests | Vitest (+ property tests, e.g. fast-check) | MIT | |
| Deployment | GitHub Pages (static) | — | |
| Fonts | IM Fell English / English SC / DW Pica / French Canon, EB Garamond — self-hosted | SIL OFL 1.1 | Fell types are a 1670s Oxford type collection; Garamond-style romans match Roman printing of 1650 |

## 4. Module layout

```
src/
  data/            arca.s1.json, arca.s2.json, tones.json, ranges.json, errata.json  (generated + validated)
  model/           types.ts — Syllable, Phrase, Strophe, Pitch, Note, Voice, Score, Trace
  core/
    lectio.ts        text → phrases (syllables, long marks, penult length, syllable count)
    syllabify/       optional helpers: latin.ts (rules), cs/en hyphenation patterns
    metrum.ts        metre → pinax table (per syntagma), legal tones, toneB rule
    selectio.ts      pinax → column (prose: syllables; verse: line in strophe) → vperm/rperm index
    fortuna.ts       seeded PRNG (counter-based, e.g. splitmix32) — or user-supplied indices
    musarithmetica.ts  digit + tone → pitch class + accidental (table lookup)
    ambitus/         kircher.ts | badness.ts (Cashner-style search) | stepwise.ts (Bumgardner-style)
    ficta.ts         rule set; every rule has an id, a switch and a source reference
    mensura.ts       mensural values → ticks per mensuration; rests; proportions
    underlay.ts      syllable ↔ note alignment (simple: 1:1; florid: policy)
    compose.ts       pipeline → { score, trace }
  output/
    mei.ts           Score → MEI 5 (mensural and CMN variants)
    midi.ts          Score → SMF bytes
    musicxml.ts      later
  audio/
    organ.ts         Web Audio voice
    player.ts        scheduling, highlighting of the current note/rod/table cell
    webmidi.ts       optional external output
  ui/
    textus/  arca/ (cabinet, rods, lid table, pinax view)  musica/ (Verovio view, transport)
    ratio/ (trace panel)  fontes/ (source links)  i18n/ (cs, en; Latin terms fixed)
tools/
  transcribe/      data-entry app: scan crop beside a grid; writes JSON with provenance
  validate.ts      schema + consistency checks (lengths, digit range, rest handling)
  oracle-diff.ts   compares our data/output with an oracle run (see §8)
tests/
```

## 5. Data format (sketch)

```jsonc
// arca.s1.json — one entry per column
{
  "syntagma": 1, "pinax": "II", "column": 5,          // 1-based as in Kircher
  "meter": "prose", "penult": "short", "syllables": 6,
  "source": { "work": "MU II", "page": 0, "plate": null,
              "scan": { "id": "<public scan id>", "page": "<n>", "region": [0, 0, 0, 0] } },
  "vperms": [ { "n": 0, "voices": [[2,3,3,2,2,3],[7,8,8,7,7,8],[5,5,5,5,5,5],[5,3,1,5,5,1]] } ],
  "rperms": { "duple": [["Sb","Mn","Mn","MnD","Sm","Sb"]], "tripleMajor": [], "tripleMinor": [] },
  "status": "transcribed | checked-twice | verified-against-scan",
  "notes": []
}
```

`tones.json` holds both tables (`iconismusXIV`, `p51`) with per-cell provenance; `errata.json` holds
corrections (`{target, original, corrected, reason, source}`) that the user can switch on or off.

## 6. Engine API

```ts
compose(input: ArkInput, opts: ArkOptions, seed: Seed | Choices): { score: Score; trace: TraceStep[] }

ArkInput   = { sections: { style, tone, toneB?, mensura, metre, strophes: Phrase[][] }[] }
ArkOptions = { ambitus: 'kircher' | 'badness' | 'stepwise', ficta: 'off' | 'table' | 'rules',
               fictaRules?: RuleId[], underlay: 'incipit' | 'syllabic', errata: boolean,
               toneTable: 'iconismusXIV' | 'p51' }
TraceStep  = { step: 'textus'|'metrum'|'pinax'|'columna'|'vperm'|'rperm'|'tonus'|'ambitus'|'ficta',
               input, output, policy?, source: SourceRef }
```

The **manual mode** in the GUI calls the same functions step by step and lets the user make each free
choice (G1) by clicking a row on the rod. The **automatic mode** draws the choices from `fortuna`.

## 7. GUI concept and visual language

**Metaphor: the user is standing at the open ark.** Four zones (as in the mockup):

1. **I. Textus** — text entry with syllable and long-syllable marking, live readout of syllables, penult and
   chosen pinax; controls *Stylus*, *Metrum*, *Tonus* (illegal tones for the current pinax are disabled, with
   the reason), *Mensura*.
2. **II. Arca** — the cabinet: the lid with the *Tabula tonorum* (12 × 8, the active tone column
   highlighted, the current digit lit during playback) and the rack of ivory rods labelled with their
   metres. The chosen rod slides out and shows its columns, the numbered vperms (C/A/T/B digit rows) and
   the rperms drawn as mensural glyphs. The chosen row is marked with a pointing hand ☞ and a rubric frame.
3. **III. Musica** — the score on laid paper: white mensural notation (default) or modern; transport
   buttons *Lege / Siste / Sors nova*; exports MIDI / MEI; the seed and all chosen indices in one line.
4. **IV. Ratio** — the trace as a numbered list (Roman numerals), each step with a source reference.
5. **Fontes** — links to the scans and literature; on a rod or table, a "view original" link opens the
   scan page of that table.

**Style: ebony and ivory, as on 17th-century collector's cabinets** (Kunstkammer pieces, which is
where Kircher's museum at the Collegio Romano belongs):

| Token | Value | Use |
|---|---|---|
| ebony | #0d0907 – #33261d, procedural grain (SVG turbulence) | frames, rack, page background |
| ivory | #f6eedb – #cdb98b, faint lengthwise grain | panels, rods, lid plaque |
| iron-gall ink | #2a1c13, soft #5b4636 | text, notation |
| rubric red | #8e1f17 | numerals, headings, selection (as the red printing in period books) |
| gilt brass | #ecd38a → #c19a45 → #7d5a1e | buttons, rod caps, borders |

Type: *IM Fell French Canon* for the title, *IM Fell English SC* for headings and labels, *IM Fell
English* for body text and lyrics, *IM Fell DW Pica* (old-style figures) for the digit tables,
*EB Garamond* for small explanatory text. Ornaments: fleurons (❦), double rules, pointing hand (☞) — all
Unicode, no images. No photographic textures, so nothing needs licensing and the page stays light.

Accessibility: ivory on ebony and ink on ivory have high contrast. Every rod and table cell is reachable
by keyboard; the rack is a listbox. Motion respects `prefers-reduced-motion`. Colour is never the only
signal (selection also has a frame and a ☞). The layout collapses to one column below ~1060 px; the
mockup has no horizontal page scroll at 375 px.

## 8. Verification strategy

* **Data validation** (CI): every vperm has four rows of equal length, digits are 1–8, rperm length =
  vperm length + leading rests, each column has every mensuration Kircher gives, legal-tone lists are
  complete.
* **Consonance test** (implemented in the mockup, `core.js` `examineTables`): in simple style every sonority
  must be a triad (root position or sixth chord, doublings allowed) or a prepared suspension that falls by a
  step (*syncopatio*, also when held over a further syllable), or a passing or neighbour note reached and
  left by step over a full triad in the other voices. On our Pinax I–XI transcription the print fails exactly
  at the errata (50 digits, one corrupt permutation), and the emended data pass with no exception — so the
  test both validates transcriptions and finds Kircher's misprints.
* **Perfection test:** every triple row, read by the rules of mensural perfection (`mensurate()`), must fill
  whole perfections; it found the misprinted rhythm rows.
* **Double transcription:** every table is entered twice (or entered once and proofread against the scan
  in the tool); conflicts are resolved against the scan, never against a third-party file. Used for Pinax
  III–XI: places where the first reading and the oracle differ were read a third time blind.
* **Oracle comparison** (only if D1 allows running it): Cashner's program has a test mode with manually
  given permutation indices. Running both with identical indices and comparing pitch classes and
  durations shows transcription differences. Each difference is resolved against the scan and recorded.
* **Golden tests:** Kircher's own worked examples in book VIII, and Cashner's paradigm texts (published
  in his article), with expected digits and pitches.
* **Cross-check with the Braunschweig arca data** (CC BY 4.0, Zenodo 10.5281/zenodo.14980242) where
  its rods overlap Kircher's printed tables.
* **Unit and property tests** for every core module; the trace must contain one step of each kind per phrase.
* **MIDI round trip:** parse the exported file and compare notes and ticks with the score.

## 9. Licensing

* Code: MIT (as in the author's other projects).
* Our transcription of Kircher's tables: Kircher's content is public domain; proposed release of our data
  as **CC0** (or CC BY 4.0) so others can reuse it. This only works if the transcription is our own (D1).
* Fonts OFL (self-hosted, licence files included); Verovio LGPL-3.0 (unmodified module, notice in About).
* Scan images: shown only where the holder's licence allows (see `sources.md`); otherwise link only.

## 10. Open decisions (answers needed before implementation)

| # | Decision | Recommendation |
|---|---|---|
| D1 | **Source of the table data.** Cashner's repository is *All rights reserved* (README and `package.yaml`; the BSD text in `arca/LICENSE` is an unfilled Stack template). | Transcribe ourselves from a public-domain scan using the entry tool; ask Cashner for permission to use his program as a comparison oracle (or for his data outright). **Status:** all of Syntagma I (Pinax I–XI) transcribed from the e-rara scan for the mockup and diffed against Cashner's data; every difference settled on the scan, for Pinax III–XI by a blind third reading (see `sources.md` §6). |
| D2 | Scope of the first release | Syntagma I complete (all 12 rods, three mensurations) + MIDI + mensural notation; Syntagma II in phase 4 |
| D3 | Default ambitus policy | `badness` as default, `kircher` and `stepwise` selectable, so the difference can be shown. The mockup has two: *optimus* (whole-line dynamic programming, default) and *proximus* (nearest octave note by note). Ranges from the *Scala musica* on the plate, not Cashner's wider ones. |
| D4 | Florid underlay | incipit (Cashner) first; revisit after reading Kircher's examples in the scan |
| D5 | Duple pulse: minim (C) vs semibreve (¢) | keep Kircher's distinction in the data; map both to MIDI tempo explicitly |
| D6 | Languages | cs + en UI, Latin terms fixed, glossary; Latin text input with an optional syllabifier |
| D7 | Repository | **decided:** public <https://github.com/richardLipka/machinae-mirabiles> (created as `arca-musarithmica`, renamed 2026-12-04 when it became a collection of machines), MIT; GitHub Pages publishes `arca-musarithmica/app` on every push to `main` (`.github/workflows/pages.yml`) |
| D8 | Scan to link from tables | **e-rara (PDM, IIIF)** — the mockup already shows IIIF crops of each column next to the transcription; HAB photographs for the physical arca |

## 11. Phases

| Phase | Content | Done when |
|---|---|---|
| P0 | repo, transcription tool, tones + Pinax I–II transcribed and validated | data passes validation; double-checked against the scan — **tones, ranges and Syntagma I (Pinax I–XI) done in the mockup** (`arca-musarithmica/app`, 65 node tests incl. the pinned cylinder and the florid style) |
| P1 | core engine for Syntagma I prose, MEI + Verovio, MIDI export, organ playback | golden tests pass; MIDI round trip |
| P2 | cabinet GUI, manual and automatic modes, trace panel, cs/en | mockup parity; keyboard-only run-through |
| P3 | remaining Syntagma I rods and metres, errata layer, p. 51 comparison view | all Kircher paradigm texts compose |
| P4 | Syntagma II (florid), toneB, underlay policy | florid paradigm texts compose — **done in the mockup**: florid Pinax I–VI with errata, *Tonus B*, *syllabatim*/*incipit*, and Kircher's worked examples of both Syntagmata (pp. 78–122) in the Exempla selector, checked by `tests/exempla.test.js` |
| P5 | extras: Web MIDI out, MusicXML, sampled organ, Organum mathematicum variant; **pinned cylinder (MU II book IX) — first version in the mockup** | — |
