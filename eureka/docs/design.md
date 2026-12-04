# The Eureka — design notes

## Aims

* Show **what** the machine makes: a Latin hexameter in a fixed grammatical pattern, with its scansion and a
  word-for-word gloss.
* Show **how** it makes it: drums hold words as rows of wires, staves sink onto the wires and spell the words
  letter by letter in six windows, and a minute-long cycle runs from composition through pause and
  decomposition to the drum kick that fixes the next verse.
* Follow the surviving machine wherever it is described (Sharples 2023, after Jealous 1970) and the 1845
  reports for what was seen and heard. See [research.md](research.md).

## Modules (`app/`)

| File | Content |
|---|---|
| `data/lexicon.js` | `SLOTS`: the six places with their foot, role, metre and drum words. Each word has its syllables, a gloss, printed variants (`alt`), and flags and notes for doubtful words or readings. `FEET`, `LOST_1845`, `SHARPLES_SIZES` |
| `data/verses.js` | `VERSES` (the 13 printed verses, with source and page link, the printed form and any emendation), `CLARK` (his own example), `PRINTED_SCANSION`, `TABLET` |
| `verse.js` | Pure functions: the alphabet on the staves, stave counts, drum sizes, verse number ↔ drum positions, `findWord`, `staveTargets`, `scan` (feet and caesura), birthday estimates |
| `machine.js` | `cycle(positions, next)` → the timed events of one minute; `boardAt`/`fallAt` for the moving staves; a seeded PRNG for the drum kick |
| `view.js` | SVG: the front after the ILN engraving with six windows, and the enlarged stave, wire and drum |
| `kaleido.js` | The kaleidoscope on a canvas: twelve-fold mirrored shards seeded by the verse number |
| `sound.js` | Web Audio: the anthem, the bell, the clicks of the staves and drums |
| `app.js` | State, the event loop, the weight, the panels, cs/en |

## Decisions

* **The drums of the surviving machine.** Blandford's lists as printed in Sharples's Table 1, read against the
  1845 print (research.md gives every change): 15 · 16 · 17 · 18 · 19 · 20 = 27,907,200 verses. Tests check
  that every 1845 word is on its drum except *effera* and *opera*, and that every verse that can be set scans as
  printed.
* **The alphabet on the staves** is Sharples's: Æ after A, Œ after O, no W. A stave falls one letter-space per
  letter (blank = 0, A = 1, Æ = 2 … Z = 27).
* **The staves move together.** They hang on the resetting board. As it goes down they sink with it, and
  each stops on its wire, so the letters run through the windows alphabetically and a verse's early letters
  appear first. When the board rises it picks up the staves that fell furthest first, so the letters vanish
  "slowly and separately" as the ILN says. A stave's fall is `min(board, drop)`, recomputed every tick.
* **The drum kick ends the cycle.** After the staves are back in line the drums are kicked to the next verse,
  which therefore stands ready while the machine is stopped. Setting a drum by hand, or picking a printed
  verse, changes that waiting verse.
* **The weight** lasts five cycles; then the machine must be wound with the key. Withdrawing the stop runs
  cycles until the weight is down.
* **Letters and words.** The drums pick whole words, as Nuttall said; the windows build them letter by
  letter, as Clark said. With the front panel taken off the user sees the whole staves; the panel then turns
  to smoked glass so the window row stays readable.
* **The verse number.** The drum positions read as a mixed-radix number 1 … 27,907,200. It numbers the verse,
  seeds the kaleidoscope's figure (Clark: every verse has its figure), and counts repeats in the session.
* **The cycle.** One verse a minute, as in the ILN: composition 30 s, pause 12 s, decomposition 15 s, drum kick
  3 s. The split is ours. Speeds of 4× and 15× are offered. The anthem plays only at true speed, because a
  sped-up anthem would be absurd.
* **Timers, not `requestAnimationFrame`.** The machine keeps its minute in a background tab. The tick timer
  is cleared on stop, so aborting and restarting never leaves two loops running.
* **Scansion from the places.** Quantities come from the place, not from a dictionary. The words whose
  natural quantity disagrees are flagged and explained, as Hodgson's "errors in quantity" demand.
* **Style.** Victorian: an ebony case, bronze mounts, ivory staves and cards. Fonts are Playfair Display
  (display), Cormorant Garamond (text) and Inter (UI). The front scrolls sideways inside its frame on narrow
  screens rather than shrinking the letters below legibility.

## Not done

* "Fly not yet" during decomposition.
* The flywheel governor, the clutch and the brake as visible parts.
* The three staves of the 47 that the longest words do not need.
* A section through the drums: the pawl, ratchet and star wheel are described in text only.
