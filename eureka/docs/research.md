# The Eureka — research notes

John Clark (1785–1853) of Bridgwater, a cousin of the Street shoe-making Clarks, built the Eureka between
about 1830 and 1843. It was shown at the Egyptian Hall, Piccadilly, from June 1845. It looks like a small
bureau book-case and is worked by a falling weight. In about a minute it composes one Latin hexameter, shows
it in a window across the front, holds it there to be copied, and takes it apart again. The machine survives
in the collection of the Alfred Gillett Trust, Street, Somerset.

## Primary sources (1845, public domain)

| Source | What it gives | Used for |
|---|---|---|
| *The Athenæum* no. 921, 21 June 1845, p. 621: "A Latin Hexameter Machine" ([archive.org, page n20](https://archive.org/details/sim_athenaeum-uk_1845-06-21_921/page/n20/mode/1up)) | A correspondent's report, the scansion printed above the verses, and nine verses "produced in my presence" | Verses a1–a9, `PRINTED_SCANSION` |
| *The Athenæum* no. 922, 28 June 1845, p. 638: P. A. Nuttall, "The Eureka" ([page n13](https://archive.org/details/sim_athenaeum-uk_1845-06-28_922/page/n13/mode/1up)) | Four more verses, and the analysis of the six places: grammar and quantity of each word. His claim: the machine works by whole words, "not by letters, as affirmed" | Verses n1–n4, the six places in `data/lexicon.js` |
| *The Athenæum* no. 923, 5 July 1845, pp. 669–670: J. Clark, "Eureka", and A. J. Cooley, "The Latin Hexameter Machine" ([issue](https://archive.org/details/sim_athenaeum-uk_1845-07-05_923)) | Clark's reply: composition is "not by words already formed, but from separate letters", selected through numbers "expressed by indentures on wheelwork" | The letters-versus-words panel |
| *The Illustrated London News*, 19 July 1845, p. 37: "The Eureka" ([page n4](https://archive.org/details/sim_illustrated-london-news_1845-07-19_7_168/page/n4/mode/1up)) | The engraving of the front, the inscription on the tablet, and the working cycle: the kaleidoscope, the National Anthem, the pause, the audible notice, "Fly not yet", the stop. Also the drive: a weight of about 20 lb plus 10 lb, a worm and fly, about 86 wheels, one verse a minute (1,440 a day, about 10,000 a week) | `machine.js`, `sound.js`, `TABLET`, the front drawing in `view.js` |
| J. M. D. Meiklejohn, *Life and Letters of William Ballantyne Hodgson*, 1883, pp. 51–52 ([archive.org](https://archive.org/details/lifelettersofwil00meikuoft)) | Hodgson saw the machine in 1845 and noted "errors in quantity" | The quantity flags on the words |

The ILN engraving is a public-domain image. The app shows the scan held on Wikimedia Commons
(`The_eureka_machine_1845.jpg`) and links the page it comes from.

### The verses of 1845

The thirteen printed verses are the only public-domain record of the machine's vocabulary. They are
transcribed from the page images in `data/verses.js`:

* Athenæum 921: nine verses (a1–a9).
* Athenæum 922: four verses quoted by Nuttall (n1–n4).

One emendation: verse a2 is printed "… agmina **creba**". *Creba* is not a word, and the same correspondent
prints *crebra* in verse a7. The app keeps the printed form and shows the reason.

### The six places (Nuttall)

| Place | Grammar | Quantity |
|---|---|---|
| 1 | adjective, neuter plural | dactyl — ⏑ ⏑ |
| 2 | noun, neuter plural, beginning with a consonant | trochee — ⏑ |
| 3 | an adverbial word | iamb ⏑ — |
| 4 | verb, third person plural | molossus — — — |
| 5 | noun | dactyl — ⏑ ⏑ |
| 6 | adjective | spondee — — (last syllable common) |

Put together, the places scan **D D S S D S**: — ⏑ ⏑ | — ⏑ ⏑ | — — | — — | — ⏑ ⏑ | — —. That is exactly the
scansion printed in Athenæum 921. Word 2 and the first syllable of word 3 make the second dactyl. The iamb's
long syllable and the first syllable of the verb make the third foot. The main caesura (penthemimeral) is
therefore always after word 3.

### Errors in the words

Hodgson's "errors in quantity" can be seen in the printed verses. The app marks these words; the notes are in
`data/lexicon.js`.

| Word | Problem |
|---|---|
| *trucida* | no such Latin adjective (only the verb *trucīdo*), and its first syllable is short |
| *prositant* | no classical verb *prosito*; the middle syllable would be short |
| *opera* | *ŏpĕră*: all three syllables short, so no dactyl |
| *causabunt* | *causor* is deponent; the classical form is *causabuntur* |
| *patet* | a verb, not the adverb the place needs |

*Sacra* in place 2 is allowed: *sa-* before *cr* is common (muta cum liquida).

## Secondary sources (copyrighted; facts only)

* **D. W. Blandford, "The Eureka", *Greece & Rome* 10(1), 1963, pp. 71–78.** He examined the surviving machine
  and gives the full word lists of its drums: 15, 16, 16, 18, 19 and 20 words, which makes 26,265,600 verses.
* **P. Sharples, "The Eureka Latin Verse Machine", *IEEE Annals of the History of Computing* 45(1), 2023
  ([arXiv:2301.05570](https://arxiv.org/abs/2301.05570)).** The mechanism as found in the surviving machine:
  * six drums, and on each drum every word is a row of wires of different lengths;
  * 47 staves, each lettered A–Z plus Æ and Œ, which drop under gravity until they rest on the wires;
  * the drums are kicked round by a weight-driven pawl and stopped by a star wheel.

  His Table 1 reproduces the word lists.

Neither word list is copied here. Blandford's article is © Cambridge University Press; Sharples's paper is
© IEEE, and the arXiv copy carries only arXiv's non-exclusive licence. The simulation uses only the facts:
the number of drums and staves, the alphabet on the staves, wires and gravity, and the drum sizes for the
count in the *Numbers* card.

## Existing implementations

| Implementation | Licence | Used? |
|---|---|---|
| University of Exeter, *Poetry by Numbers* (2015): a virtual Eureka | none stated | link only |
| A CGI Eureka by Michael Everson | none stated | no |
| GitHub `jamesfishwick/eureka` | no LICENSE file | no |

All three use the full modern word lists. This app uses none of their code or data.

## Discrepancies

* **Letters or words.** Nuttall (whole words) and Clark (separate letters) are both right about different
  stages; see the panel in the app and [design.md](design.md).
* **"86 million".** The figure is often quoted as the number of verses the machine can make. It has no
  support in the 1845 sources: the ILN gives "about 86 wheels". The count from Blandford's lists is about
  26 million, and the 1845 press said "several millions of changes".
* **Dates.** Construction is given as 1830–1843, or as thirteen years ending in 1843. The exhibition opened
  in 1845.
* **"Never repeated itself".** The 1845 claim is implausible for a random choice. With 26 million verses the
  first repeat is expected after about 6,400 verses, roughly four and a half days at a verse a minute. The
  *Numbers* card works this out.

## What is reconstruction

* The geometry of the staves: one letter-space of fall per letter of the alphabet, so the wire under a stave
  is as far below the window as the letter's place in the alphabet. Sharples says only that the wires have
  different lengths.
* 44 staves (enough for the longest word of each place among the 1845 words) instead of 47.
* How the minute is divided between the phases, and the order in which the staves fall.
* The kaleidoscope's figures, seeded from the verse number.
* The anthem is the traditional melody, synthesised; "Fly not yet" is not reconstructed.
* The syllable division and the glosses.
