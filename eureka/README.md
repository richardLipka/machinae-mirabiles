# The Eureka — John Clark's Latin verse machine (1845)

*[Česky](README.cs.md)*

A web simulation of the Eureka, the machine John Clark of Bridgwater built between about 1830 and 1843 and
showed in London in 1845. In about a minute it composes a Latin hexameter and spells it out in six windows
across its front. The original survives at the Alfred Gillett Trust, Street. Part of
[Machinae mirabiles](../README.md), a collection of period machines in this repository.

**Live:** <https://richardlipka.github.io/machinae-mirabiles/eureka/>

* **The front after the 1845 engraving.** An ebony bureau with bronze mounts, the tablet with its
  inscription, and six small windows in which ivory staves show the verse letter by letter. Taking the front
  panel off shows the whole staves moving.
* **The minute of the machine**, in the order of the surviving mechanism (Sharples 2023, after the
  conservator's description of 1970) and with what the *Illustrated London News* (19 July 1845) saw and heard:
  * while the cylinder plays the National Anthem, the board lowers and all the staves sink together, each
    until it rests on the wire of its letter;
  * a pause, for the verse to be copied;
  * a bell, then the board rises and the letters return to their alphabetical order one by one;
  * the "drum kick": every drum is spun and stopped at a new word, and the kaleidoscope forms the figure of
    the verse now "conceived";
  * the machine stops, unless its stop is withdrawn. The weight lasts five cycles and must then be wound.

  It runs at true speed, 4× or 15×.
* **Drums and staves.** The six drums hold the 105 words of the surviving machine and can be set by hand. An
  enlarged stave shows how the length of a word's wire decides which letter appears in the window; the
  staves carry Clark's alphabet A Æ B … O Œ P … Z, without W.
* **The verse.** Scansion by feet (D D S S D S) with the caesura, a word-for-word gloss, and notes on the
  words with errors of quantity or form.
* **The pattern.** The six places as P. A. Nuttall described them in 1845, and every word on every drum.
* **The verses of 1845.** All thirteen verses printed in the *Athenæum*, with links to the page images, and
  Clark's own example. Click one to compose it again; two of them use words that are not on the surviving
  drums.
* **How many verses?** The count, a verse a minute, and why the machine must have repeated itself sooner
  than its exhibitors claimed (the birthday paradox).
* **A record** of every verse composed, to copy out, as the tablet asks.

The drum words are Blandford's lists of the surviving machine (1963, printed again by Sharples 2023), read
against the 1845 print: 15 × 16 × 17 × 18 × 19 × 20 = 27,907,200 possible verses.

Sources with page references, discrepancies, existing implementations and what is reconstruction:
[docs/research.md](docs/research.md). Design and decisions: [docs/design.md](docs/design.md).

## Run locally

No build step. Serve `eureka/app/` with any static server, e.g. `python -m http.server -d eureka/app`.
Tests: `cd eureka/app && npm test` (Node 20+, no dependencies). They check that:

* every word printed in 1845 is on its drum, except *effera* and *opera*;
* every verse scans as printed in 1845, with the caesura after word 3;
* the staves spell each verse;
* the staves land in alphabetical order, and the drum kick comes after they are reset;
* the cycle runs its minute.

## Licence

Code MIT. The 1845 texts and the ILN engraving are in the public domain. Photographs of the surviving machine
are only linked.
