# Transcription of Syntagma II (the florid style, Pinax I–VI)

Our own reading of Kircher's florid tables (*Musurgia universalis* II, book VIII, pp. 103–121) from the
e-rara scan (UB Basel, kk I 9, doi:10.3931/e-rara-26092, Public Domain Mark). Nothing was taken from other
implementations.

In the florid style every permutation gives each of the four voices its own digits **and** its own rhythm:
voices enter one after another (rests), sing melismas, and have different numbers of notes. Two self-checks
follow from that: every voice has as many notes as digits, and the four voices of a permutation last equally
long.

| File | What |
|---|---|
| `I.json` … `VI.json` | one file per rod: `{pinax, pages, scanIds, title, columns:[{label, tones, page, box, perms:[{v:[C,A,T,B digits], r:[C,A,T,B rhythms]}]}], uncertain, notes}` — the print as it stands, misprints included |
| `errata.json` | the errata layer: digit rows (`digits`), rhythm rows (`rhythm`) and corrupt permutations (`corrupt`); every emendation quotes the print it replaces and says why |
| `check2.py` | self-check of one rod file: `python -I check2.py I.json` |
| `consonance.py` | ranks the candidates for a digit misprint (one digit too many or too few): every deletion/insertion, by how long the voice then sounds a 2nd, 7th or a 4th above the bass against the others |
| `gen_florid.py` | builds `arca-musarithmica/app/data/florid.js`; refuses an erratum whose `print` does not match the transcription: `python -I gen_florid.py ../../../mockup/data/florid.js` |
| `../examples.json` | our reading of Kircher's worked examples in book VIII (pp. 55–128, both Syntagmata): text with marked stresses, tone, mensuration, the printed musarithms and remarks |

Rhythm tokens: `Br Sb Mn Sm Fs Sf` (breve … fusa, semifusa), suffix `D` dotted, `R` rest. Column boxes are
pixel boxes in the full-resolution scan, approximately ±15 px. Indices are 0-based.

**Status.** 230 permutations in six rods (I–V: 4 columns × 10, VI: 3 columns × 10), read twice, with a blind
re-reading of every permutation that failed a check. With the errata applied, all of them pass both checks
except six that are marked corrupt (II 2/0, II 2/9, III 1/8, IV 1/8, V 2/7, VI 0/9: the sum is wrong with every
glyph clear, or the place of the error cannot be decided); the engine leaves those out of the lot. The errata
are 22 emendations: 19 rhythm rows (a dot printed one note late, a stemless semibreve for a minim, an open head
for a black semiminim, …) and 3 digit rows (one digit too many, placed by the consonance test). The one
semifusa of the tables (Pinax III, Stropha IV, perm. 4, Altus) is read as `Sf`.

**Settled in the re-reading.**
* Pinax IV is "Melothesias floridæ & artificiosæ Musarithmos continens. Pre [*sic*, for Pro] Iambicis Archilochijs" and has four
  columns. Its column headers split the tones into two groups — Strophae I–II tones V–VIII, XI, XII; Strophae
  III–IV tones I–IV, IX, X — so no single tone fits a whole strophe. The engine sings each line in the main tone
  where its column allows it and otherwise in a second tone (*Tonus B*, chosen by the user; by default our
  pairing V↔I, VI↔II, VII↔III, VIII↔IV, XI↔IX, XII↔X).
* Pinax II prints no tone headers ("omnibus tonis commoda", p. 107): every tone is allowed.
* Pinax VI has three columns and none for the short fourth (Adonic) line of a Sapphic strophe; the engine takes
  that line from Pinax I, Stropha I (our rule, marked in the trace).

**Kircher's examples and the tables.** Kircher mostly does not copy his printed examples from the tables. Only
*Amant venena parricidae* (p. 115, Pinax V) is taken from them: Strophae III and IV are perm. 3 verbatim,
Stropha II is perm. 2 except one Cantus digit (table 7121776767, example 7121776267 — kept as a discrepancy, not
an erratum), Stropha I agrees with perm. 1 in Altus, Tenor and Bassus. In *Gaudia mundi* (p. 122) Cantus and
Bassus are Pinax I, Stropha I, perm. 0; in *Ave maris stella* (p. 105) only one bass line is in the table. The
"Exempla" selector of the mockup sets all of them, with these relations in its note.
