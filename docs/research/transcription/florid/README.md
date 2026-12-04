# Transcription of Syntagma II (the florid style, Pinax I–VI) — provisional

Our own first reading of Kircher's florid tables (*Musurgia universalis* II, book VIII, pp. 103–121) from the
e-rara scan (UB Basel, kk I 9, doi:10.3931/e-rara-26092, Public Domain Mark). Nothing was taken from other
implementations.

In the florid style every permutation gives each of the four voices its own digits **and** its own rhythm:
voices enter one after another (rests), sing melismas, and have different numbers of notes. Two self-checks
follow from that: every voice has as many notes as digits, and the four voices of a permutation last equally
long.

| File | What |
|---|---|
| `I.json` … `VI.json` | one file per rod: `{pinax, pages, scanIds, title, columns:[{label, tones, page, box, perms:[{v:[C,A,T,B digits], r:[C,A,T,B rhythms]}]}], uncertain, notes}` |
| `errata.json` | emendations (`pos`/`digits`/`rhythm`) and corrupt permutations; empty until the re-read |
| `check2.py` | self-check of one rod file: `python -I check2.py I.json` |
| `gen_florid.py` | builds `docs/mockup/data/florid.js`: `python -I gen_florid.py ../../../mockup/data/florid.js` (add `--draft` while some permutations still fail) |

Rhythm tokens: `Br Sb Mn Sm Fs` (breve … fusa), suffix `D` dotted, `R` rest. Column boxes are pixel boxes in the
full-resolution scan, approximately ±15 px. Indices are 0-based.

**Status (first reading).** 210 permutations; 187 pass both checks. The rest are listed in each file's
`uncertain` with what is visible on the scan (a digit too many, a dot or a note value that breaks the sum
rule, damaged type). They need a second, blind reading before emendations go into `errata.json`. Until then
the engine leaves every permutation that cannot be sung (notes ≠ digits) out of the lot and fills a voice
that ends early with a rest. Not yet settled: the title of Pinax IV and its fourth column; whether Pinax VI has
a column for the short fourth line of a Sapphic strophe (the engine borrows a column of Pinax I).
