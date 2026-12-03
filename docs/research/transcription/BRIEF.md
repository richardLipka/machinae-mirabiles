# Brief: transcribe one rod (pinax) of Kircher's Arca musarithmica from the 1650 print

Kircher, *Musurgia universalis* (Rome 1650), vol. II, book VIII, Syntagma I. Each rod (pinax) is printed on one
page: a table of digit groups ("musarithmi", pitches 1–8) on top, a table of mensural note values (rhythms)
below. We need an exact, independent transcription **of what is printed**, misprints included.

Scratch directory (all paths below are relative to it):
`<scratch>` (a local working folder, not in the repository)

## Tools
* Full-resolution page scans (about 2868 × 4158 px, public domain, e-rara Basel): `dl/erara/full/<id>.jpg`.
* Crop / enlarge: `python -I crop.py <src.jpg> <out.jpg> x0 y0 x1 y1 [scale]` (PIL; writes a JPEG). Write
  crops to `s1/crops/<your pinax>/` and view them with the Read tool. Start with a scaled-down overview
  (scale 0.3–0.4) to find the table, then read with tight crops: **one column, about three permutations
  (12 digit rows) at a time, scale 1.0–1.5**, so each digit is large.
* Self-check: `python -I s1/check.py s1/<PINAX>.json` — checks structure, row lengths, digit range, number of
  notes in each rhythm row, and flags sonorities that are not consonant in simple style.

**Clean room:** do NOT open `dl/kircher/` (another scholar's copyrighted transcription) or any other
transcription (web, Chierotti, Braunschweig). The value of this work is that it is independent.

## Layout of a pinax page
* Heading "PINAX …" with the metre name. The table has (usually) four columns headed "Stropha I … IV" —
  one per line of a four-line strophe — and under that a header row of legal tones like
  "T. I.II.III.IV.IX.X." (record this string per column, as printed).
* Each column holds about 10 **permutations**, separated by horizontal rules. A permutation = **4 rows of
  digits** (top to bottom: Cantus, Altus, Tenor, Bassus), all of the same length = syllables of the line.
  Some pages may split a column into two sub-columns or put two tables on one page — find out and report.
* Below: the **rhythm** table ("Notae musarithmicae" / "Notae temporis"), one block per column, with rows
  grouped by mensuration; marginal labels such as "Tempus imperfectum" (= `duple`), "Tripl. maior"
  (= `tripleMajor`, rows mostly breves and semibreves) and "Tripl. min." (= `tripleMinor`, rows mostly
  semibreves and minims). A rhythm row has one note per syllable, optionally preceded by rests.

## Encoding
Digits: write each permutation as the four rows separated by single spaces, e.g. `"553233 875777 323455 858733"`.
Note that the printed rows may have a small gap inside (e.g. `553 233`) — ignore such gaps.

Rhythm values (white mensural notation), one token per glyph, space separated:
* `Br` breve = open square (often with side strokes); `Sb` semibreve = open lozenge, no stem;
  `Mn` minim = open lozenge with stem; `Sm` semiminim = black (filled) lozenge with stem;
  `Fs` fusa = black lozenge with stem and flag; `Lg` long = square with a tail (rare).
* `D` suffix = followed by a dot (e.g. `SbD`, `MnD`, `BrD`).
* `R` suffix = rest. Rests are small vertical strokes drawn against a short horizontal stroke (the staff line):
  stroke **hanging below** the line = `SbR`; stroke **standing on** the line = `MnR`; stroke with a little
  hook/flag to the right = `SmR`; a taller stroke filling a whole space = `BrR`. When unsure, give your best
  reading and add an entry to `uncertain` describing the glyph shape.

## Typical confusions in this type
3 ↔ 5 ↔ 8, 1 ↔ 7, 2 ↔ 7, 6 ↔ 8, 4 ↔ 1 (the 4 is open). Look twice at every 3, 5 and 8.

## Procedure
1. Overview, locate tables, note pixel boxes.
2. Transcribe column by column, three permutations per crop.
3. **Proofread pass**: re-crop each permutation and compare digit by digit with what you wrote.
4. Run `check.py`. For every DISSONANT flag re-inspect those positions at scale 2. If the print really has
   that digit, keep it (we track Kircher's misprints separately) and add an `uncertain` entry with
   `"kind": "dissonant-in-print"`. If you misread, fix your reading. For damaged or ambiguous type, record
   your reading and the alternatives.
5. Rhythms: transcribe every block; report whether the blocks of the four columns are identical.

## Output: `s1/<PINAX>.json` (UTF-8), exactly this shape
```json
{
  "pinax": "IV", "page": 83, "scanId": 8404119,
  "heading": "Iambica Euripedaea penultima longa",
  "columns": [
    { "label": "Stropha I", "syllables": 6, "tones": "T. I.II.III.IV.IX.X.",
      "vperms": ["553233 875777 323455 858733", "..."],
      "rperms": { "duple": ["Sb Sb Mn Mn Sb Sb", "..."], "tripleMajor": ["..."], "tripleMinor": ["..."] },
      "box": [x, y, w, h], "rbox": [x, y, w, h] }
  ],
  "uncertain": [ { "col": 0, "perm": 3, "voice": "T", "pos": 2, "reading": 5, "alternatives": [3], "kind": "damaged|ambiguous|dissonant-in-print|rhythm", "note": "..." } ],
  "notes": "anything unusual about the layout"
}
```
`box`/`rbox` = pixel boxes (in the full-resolution page) of the column's digit block and rhythm block, for
showing crops in the app. `perm` and `pos` are 0-based; `voice` is C, A, T or B. Keep the permutations in
printed order (top to bottom). Omit a mensuration key if the column has no rows for it.

## Report back (short)
File written, counts, check.py result (PROBLEMS = number), list of uncertain places and layout notes.
Accuracy matters far more than speed.
