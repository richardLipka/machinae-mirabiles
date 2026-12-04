# The Eureka — John Clark's Latin verse machine (1845)

*[Česky](README.cs.md)*

A web simulation of the Eureka, the machine John Clark of Bridgwater built between about 1830 and 1843 and
showed in London in 1845. In about a minute it composes a Latin hexameter and spells it out in a window
across its front. The original survives at the Alfred Gillett Trust, Street. Part of
[Machinae mirabiles](../README.md), a collection of period machines in this repository.

**Live:** <https://richardlipka.github.io/machinae-mirabiles/eureka/>

* **The front after the 1845 engraving.** An ebony bureau with bronze mounts, the tablet with its
  inscription, and the window in which ivory staves show the verse letter by letter. Taking the front panel
  off shows the whole staves moving.
* **The minute of the machine** (*Illustrated London News*, 19 July 1845):
  * the kaleidoscope forms its figure when the verse is "conceived";
  * while the cylinder plays the National Anthem, the six drums turn to their words and the staves fall;
  * a pause, for the verse to be copied;
  * a bell, then the letters return to their alphabetical order;
  * the machine stops, unless its stop is withdrawn.

  It runs at true speed, 4× or 15×.
* **Drums and staves.** The six drums can be set by hand. An enlarged stave shows how the length of a word's
  wire decides which letter appears in the window.
* **The verse.** Scansion by feet (D D S S D S) with the caesura, a word-for-word gloss, and notes on the
  words with errors of quantity or form.
* **The pattern.** The six places as P. A. Nuttall described them in 1845, and every word on every drum.
* **The verses of 1845.** All thirteen verses printed in the *Athenæum*, with links to the page images. Click
  one to compose it again.
* **How many verses?** The count, a verse a minute, and why the machine must have repeated itself sooner
  than its exhibitors claimed (the birthday paradox).
* **A record** of every verse composed, to copy out, as the tablet asks.

The words on the drums are exactly those of the thirteen verses printed in 1845: 990,000 possible verses.
The surviving machine holds more, but its full word lists are only in copyrighted modern work.

Sources with page references, discrepancies, existing implementations and what is reconstruction:
[docs/research.md](docs/research.md). Design and decisions: [docs/design.md](docs/design.md).

## Run locally

No build step. Serve `eureka/app/` with any static server, e.g. `python -m http.server -d eureka/app`.
Tests: `cd eureka/app && npm test` (Node 20+, no dependencies). They check that:

* every printed verse can be set on the drums;
* every verse scans as printed in 1845, with the caesura after word 3;
* the staves spell each verse;
* the cycle runs its minute.

## Licence

Code MIT. The 1845 texts and the ILN engraving are in the public domain. Photographs of the surviving machine
are only linked.
