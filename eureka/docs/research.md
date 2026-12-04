# The Eureka — research notes

John Clark (1785–1853) of Bridgwater, a cousin of the Street shoe-making Clarks, built the Eureka between
about 1830 and 1843. It was shown at the Egyptian Hall, Piccadilly, from June 1845. It looks like a small
bureau book-case and is worked by a falling weight. In about a minute it composes one Latin hexameter, shows
it in a row of six small windows across the front, holds it there to be copied, and takes it apart again. The
machine survives in working order in the collection of the Alfred Gillett Trust, Street, Somerset.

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

The thirteen printed verses are transcribed from the page images in `data/verses.js`:

* Athenæum 921: nine verses (a1–a9).
* Athenæum 922: four verses quoted by Nuttall (n1–n4).

One emendation: verse a2 is printed "… agmina **creba**". *Creba* is not a word, and the same correspondent
prints *crebra* in verse a7. The app keeps the printed form and shows the reason.

A fourteenth verse is Clark's own example with his own translation, quoted by Sharples (2023, §4) from the
Clark archive: *Martia castra foris prænarrant prœlia multa*, "martial encampments foreshow many oppositions
abroad".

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

## Modern sources

* **D. W. Blandford, "The Eureka", *Greece & Rome* 10(1), 1963, pp. 71–78.** He examined the surviving machine
  and was the first to list the words on its drums.
* **P. Sharples, "The Eureka Latin Verse Machine", *IEEE Annals of the History of Computing* 45(1), 2023
  ([arXiv:2301.05570](https://arxiv.org/abs/2301.05570)).** Table 1 prints Blandford's lists again. §4
  describes the mechanism of the surviving machine, partly after a typewritten description by the conservator
  Peter Jealous (1970, Clark archive):
  * six wooden drums, from which rigid wires project; on each drum a row of wires of different lengths forms
    one word, and each wire is bent to a right angle at the end;
  * 47 vertical wooden staves, each lettered **A Æ B C D E F G H I J K L M N O Œ P Q R S T U V X Y Z**;
  * "The longer the wire, the shorter distance a stave has to fall, so the earlier the letter in the alphabet";
  * the verse shows in "a row of six small windows";
  * the cycle (Jealous): the board that resets the staves moves down; "the 47 staves independently move slowly
    down, under gravity"; each comes to rest on its wire; the control cam completes half a cycle and an
    internal bell rings; the clutch is applied and the verse can be read; the staves move back up; "when all
    the staves are reset and in line, a 'drum kick' occurs", each drum rotating a different amount;
  * the kick is given by a weight-driven pawl on a ratchet, and a spring-loaded roller on a star wheel stops
    each drum;
  * a weight wound with a key drives five cycles of about a minute each; a flywheel governs the speed; a music
    cylinder at the bottom plays the anthem.

The words on the drums are single facts and are taken over. The syllable division, the glosses and the notes
are ours.

### The drums: Table 1 against the 1845 print

Table 1 lists 15, 16, 17, 18, 19 and 20 words. Drum 3 lists FORIS twice, so Sharples counts 16 different words
there and gets 15·16·16·18·19·20 = 26,265,600 verses. Comparing the lists with the thirteen verses printed in
1845 and with the list of the Exeter project (2015) gives these readings:

| Drum | Table 1 | 1845 print | Our reading | Why |
|---|---|---|---|---|
| 2 | NOTA | *vota* (a3, a7) | **vota** | printed twice in 1845; the Exeter list has VOTA |
| 2 | FRŒNA | *fræna* (n1) | **frœna** | the same word in two period spellings |
| 3 | FORIS (second) | *focis* (n4) | **focis** | a drum row cannot repeat a word to no purpose; so drum 3 has 17 different words |
| 4 | CONJUGUNT | — | **conjungunt** | *conjugunt* is not Latin; the Exeter list has CONJUNGUNT |
| 4 | CASUABUNT | *causabunt* (a2) | **causabunt** | a misprint in Table 1 |
| 4 | PRORITANT | *prositant* (a8) | **proritant** | *prositant* is not Latin; R and S were confused in print |
| 5 | PRELIA | *prælia* (a4) | **prœlia** | Clark's own example writes PRŒLIA |

With these readings the drums hold 15·16·17·18·19·20 = **27,907,200** verses. Two words of 1845 are on none of
the drums: *effera* (drum 1, verse a5) and *opera* (drum 5, verse a9). Either the vocabulary changed after
1845 or the words were misheard; the app shows these two verses but cannot set them.

### Errors in the words

Hodgson's "errors in quantity" can be seen on the drums. The app marks these words; the notes are in
`data/lexicon.js`.

| Word | Problem |
|---|---|
| *trucida* | no such Latin adjective (only the verb *trucīdo*), and its first syllable is short |
| *decidunt* | *dēcĭdunt* ("fall away") has a short middle syllable; only *dēcīdunt* ("cut off") scans |
| *mala* | *mălă* ("evil"): short first syllable, so no spondee |
| *causabunt* | *causor* is deponent; the classical form is *causabuntur* |
| *ferra* | the plural of *ferrum* is late and rare |
| *sequa* | not a Latin word |
| *letha* | not a Latin word (perhaps for *lētālia*) |
| *patet*, *puto* | verbs, not the adverbial word the place needs |

*Sacra* and *nigra* are allowed: the vowel before a mute and a liquid is common (muta cum liquida). The verse
*opera* of 1845 also failed: *ŏpĕră* has three short syllables.

## Existing implementations

| Implementation | Licence | Used? |
|---|---|---|
| University of Exeter, *Poetry by Numbers* (2015): a virtual Eureka | none stated | link only; its word list was compared (facts only) |
| A CGI Eureka by Michael Everson | none stated | no |
| GitHub `jamesfishwick/eureka` | no LICENSE file | no |

This app uses none of their code.

## Discrepancies

* **Letters or words.** Nuttall (whole words) and Clark (separate letters) are both right about different
  stages; see the panel in the app and [design.md](design.md).
* **"86 million".** The figure is often quoted as the number of verses the machine can make. It has no
  support in the 1845 sources: the ILN gives "about 86 wheels". The drums give about 28 million (26 million in
  Sharples's count), and the 1845 press said "several millions of changes".
* **The bell.** Jealous puts an internal bell at the half cycle, when the verse is complete; the ILN puts "an
  audible notice" after the pause, before the decomposition. The app follows the ILN.
* **When the drums turn.** Clark speaks of the moment the verse is "conceived"; the mechanism kicks the drums
  at the end of a cycle, after the staves are reset. So the next verse is fixed while the machine stands. The
  app does the same and lets the kaleidoscope form its figure at the kick.
* **Dates.** Construction is given as 1830–1843, or as thirteen years from 1832. The exhibition opened in
  1845.
* **"Never repeated itself".** The 1845 claim is implausible for a random choice. With 27.9 million verses
  the first repeat is expected after about 6,600 verses, roughly four and a half days at a verse a minute. The
  *Numbers* card works this out.

## What is reconstruction

* Equal steps of one letter-space between the letters on a stave.
* 44 staves (as many as the longest drum words need: 7 + 6 + 6 + 12 + 7 + 6) instead of 47. Where the other
  three stand is not known.
* How the minute is divided between the phases, and the constant speed of the board.
* The kaleidoscope's figures, seeded from the verse number.
* The anthem is the traditional melody, synthesised; "Fly not yet" is not reconstructed.
* The syllable division and the glosses.
