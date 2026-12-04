# The Eureka — design notes

## Aims

* Show **what** the machine makes: a Latin hexameter in a fixed grammatical pattern, with its scansion and a
  word-for-word gloss.
* Show **how** it makes it: drums choose words, staves spell them out letter by letter in the window, and
  the minute-long cycle runs from conception through composition, pause and decomposition to the stop.
* Use only public-domain sources for data. See [research.md](research.md) for why the modern word lists are
  left out.

## Modules (`app/`)

| File | Content |
|---|---|
| `data/lexicon.js` | `SLOTS`: the six places with their foot, role, metre and words. Each word has its syllables, a gloss, and flags and notes for doubtful words. `FEET` |
| `data/verses.js` | `VERSES` (the 13 printed verses, with source and page link, the printed form and any emendation), `PRINTED_SCANSION`, `TABLET` |
| `verse.js` | Pure functions: the alphabet on the staves, stave counts, drum sizes, verse number ↔ drum positions, `staveTargets`, `scan` (feet and caesura), birthday estimates |
| `machine.js` | `cycle(positions)` → the timed events of one minute; a seeded PRNG for the drums |
| `view.js` | SVG: the front after the ILN engraving, and the enlarged stave-and-wire diagram |
| `kaleido.js` | The kaleidoscope on a canvas: twelve-fold mirrored shards seeded by the verse number |
| `sound.js` | Web Audio: the anthem, the bell, the clicks of the staves |
| `app.js` | State, the event loop, the panels, cs/en |

## Decisions

* **The lexicon is the 1845 words only.** Each drum holds exactly the words that appear in that place in the
  13 printed verses: 9 × 10 × 10 × 11 × 10 × 10 = 990,000 verses. A test enforces this. The full drums
  (15–20 words) are only in copyrighted work. The *Numbers* card gives their count (26,265,600) as a fact.
* **Letters and words.** The drums pick whole words, as Nuttall said. The window builds them letter by
  letter, as Clark said. One stave per letter position; a stave falls one letter-space per letter of the
  alphabet (blank = 0, A = 1 … Œ = 28) onto the word's wire. With the front panel taken off the user sees the
  whole staves; the panel then turns to smoked glass so the window row stays readable.
* **The verse number.** The drum positions read as a mixed-radix number 1 … 990,000. It numbers the verse,
  seeds the kaleidoscope's figure (Clark: every verse has its figure), and counts repeats in the session.
* **The cycle.** One verse a minute, as in the ILN. Conception 3 s, composition 30 s, pause 12 s,
  decomposition 15 s. The split is ours. Speeds of 4× and 15× are offered. The anthem plays only at true
  speed, because a sped-up anthem would be absurd.
* **Timers, not `requestAnimationFrame`.** The machine keeps its minute in a background tab. The tick timer
  is cleared on stop, so aborting and restarting never leaves two loops running. Setting a drum by hand, or
  picking a verse of 1845, stops a running cycle first.
* **Scansion from the places.** Quantities come from the place, not from a dictionary. The words whose
  natural quantity disagrees are flagged and explained, as Hodgson's "errors in quantity" demand.
* **Style.** Victorian: an ebony case, bronze mounts, ivory staves and cards. Fonts are Playfair Display
  (display), Cormorant Garamond (text) and Inter (UI). The front scrolls sideways inside its frame on narrow
  screens rather than shrinking the letters below legibility.

## Not done

* "Fly not yet" during decomposition.
* The worm-and-fly governor as a visible part.
* A section through the drums: the pawl and star wheel are described in text only.
