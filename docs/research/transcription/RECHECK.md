# Brief: blind re-read of selected permutations (Kircher, Arca musarithmica, 1650)

Read `s1/BRIEF.md` first (layout, digit encoding, tools, typical type confusions). Scratch directory:
`<scratch>` (a local working folder, not in the repository)

Two independent readings of these permutations disagree somewhere. You are the **third, blind** reader:
read each listed permutation afresh from the scan, all four voice rows, every digit.

**Do not open** `s1/<P>.json`, `s1/oracle*`, `s1/diff*`, `s1/resolutions.json`, `dl/kircher/` or any other
transcription. Your reading must be independent.

## How
* Scans: `dl/erara/full/<scanId>.jpg`. Crop with `python -I crop.py <src> <out> x0 y0 x1 y1 scale`, write crops
  to `s1/crops/recheck/`, view with Read.
* Column boxes below are `[x, y, w, h]` of the digit table of that column in the full-resolution page.
  Permutations are counted **0-based from the top** of the column (perm 0 = the first group of four rows
  under the tone header). First make a crop of the whole column (scale ~0.8) to count the groups, then read
  each listed permutation at **scale 2.5–3**, one permutation per crop. Look twice at 3/5/8, 1/7, 2/7, 6/8, 4/1.
* Pinax V: perms 0–9 are in the left half-column (`box`), perms 10–19 in the right half-column (`box2`) — perm
  10 is the top group of the right half-column.

## Output
Write `s1/recheck_<GROUP>.json`:
`{"IIIa": {"2/1": {"digits": "44534 ...  ... ...", "doubtful": "T pos 4 blotted, 3 or 4"}, ...}, ...}`
Key `"col/perm"` (0-based), `digits` = four rows C A T B separated by spaces, `doubtful` = empty string or a short note
for any digit you are not sure of (voice letter + 0-based position + alternatives). Report briefly when done.
