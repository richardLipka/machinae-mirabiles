# Transcription of Syntagma I (Pinax I–XI) from the 1650 print

Our own, independent transcription of Kircher's tables from the e-rara scan (UB Basel, kk I 9,
doi:10.3931/e-rara-26092, Public Domain Mark). Findings and procedure: `../sources.md` §6.

| File | What |
|---|---|
| `pinakes-I-II.json` | Pinax I and II (prose) |
| `IIIa.json` … `XI.json` | Pinax III–XI, one file per rod: first reading, with `uncertain` notes (damaged type, alternatives, dissonant-in-print places) and layout `notes` |
| `recheck_A/B/C.json` | blind third reading of every permutation where the first reading and the oracle differed |
| `resolutions.json` | readings changed after the blind re-read (`{rod: {v: {"col/perm": digits}, r: {"col/mensura/row": tokens}}}`) |
| `errata.json` | misprints of Pinax III–XI, print kept: digits with evidence (`why`), rhythm rows, one corrupt permutation |
| `gen_tables.py` | builds `arca-musarithmica/app/data/tables.js`: `python -I arca-musarithmica/docs/research/transcription/gen_tables.py arca-musarithmica/app/data/tables.js` |
| `check.py` | self-check of one rod file (structure, note counts, consonance) |
| `cylinder-p313.json` | Kircher's cylinder *cantilena* (MU II p. 313): voices, measures, doubtful notes; feeds `arca-musarithmica/app/data/cylinder.js` |
| `cylinder_verify.py` | looks for every predicted pin on the p. 315 grid (needs the full-resolution scan of e-rara id 8404361) |
| `florid/` | Syntagma II (florid style, Pinax I–VI): transcription, errata, self-checks and the generator of `arca-musarithmica/app/data/florid.js` — see `florid/README.md` |
| `examples.json` | our reading of Kircher's worked examples in book VIII (pp. 55–128, both Syntagmata): text with stresses, tone, mensuration, printed musarithms, remarks; feeds the "Exempla" selector (`arca-musarithmica/app/data/exempla.js`) |
| `BRIEF.md`, `RECHECK.md` | the instructions the readers worked from (paths point to the working scratch folder) |

Cashner's data served only as an oracle that pointed at places to re-read; nothing from it is stored here.
All column/permutation/position indices are 0-based. Pinax I/II errata are in `arca-musarithmica/app/data/meta.js`.
