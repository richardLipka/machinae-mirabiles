# Arca musarithmica

*[Česky](README.cs.md)*

A working web re-enactment of Athanasius Kircher's composing ark, the *Arca musarithmica* from
*Musurgia universalis* (Rome 1650), vol. II, book VIII. Type a Latin text, mark its long syllables, and
the ark sets it for four voices exactly as Kircher's user did: it pulls the rod (*pinax*) for the metre,
draws a permutation of digits and a rhythm, reads the digits through the tone table on the lid and places
the voices in their ranges. Every step is shown with its source page.

**Live:** <https://richardlipka.github.io/machinae-mirabiles/arca-musarithmica/>


* **Syntagma I complete** — prose (Pinax I–II) and the ten metres (Pinax III–XI), all twelve tones, three
  mensurations with mensural perfection, *musica ficta*, voice ranges from the plate (Iconismus XIV).
* **Syntagma II, the florid style** (Pinax I–VI, pp. 103–121): staggered entries, melismas, every voice
  with its own rhythm; underlay syllable by syllable or as an incipit (Kircher gives no rule). All 230
  permutations transcribed and re-read; 22 misprints emended, 6 corrupt ones left out of the lot. Where a
  rod's column headers split the tones (Pinax IV), lines outside the main tone are sung in a second tone
  (*Tonus B*).
* **Exempla:** Kircher's own worked examples (pp. 78–122: *Nubibus atris*, *Vexilla Regis*, *Ave Regina*,
  *Amant venena*, *Iam satis terris*, *Gaudia mundi* …) with their texts, tones and mensurations, the
  musarithms he printed and how they relate to his tables; plus further settings of public-domain texts.
* **Our own transcription** of every table from the 1650 print (e-rara, UB Basel, public domain), read
  twice, with a blind third reading where readings differed; misprints are kept and corrected by an
  errata layer that cites its evidence (consonance test, parallel copies).
* **Output:** white mensural notation or modern notation (engraved by [Verovio](https://www.verovio.org/),
  LGPL, loaded from a CDN), organ playback, MIDI (four tracks, syllables as lyrics), MEI 5 download, a trace
  "why it came out this way".
* **Cylindrus phonotacticus** (another period source, book IX, pp. 312–315): the ark's output, or
  Kircher's own four-voice example, pinned onto his music cylinder and played; the example is checked
  against the pinned grid printed on p. 315.
* Czech and English interface, period style (ebony, ivory, IM Fell types); a "?" beside every control explains
  its Latin name, what it does to the music, and links to the page of the source. Playback lights up the
  sounding notes in the score and the digits on the rod and the lid together.
* **Period criticism** under "Quid est Arca?": Swift's word engine at Lagado (*Gulliver's Travels*, 1726,
  III, 5), quoted, and what separates it from the ark: Lagado draws single words, the ark only tried phrases.

## Run locally

No build step. Serve `arca-musarithmica/app/` with any static server, e.g.

```sh
python -m http.server 8000 --directory arca-musarithmica/app
```

and open <http://localhost:8000/>. Tests (Node 22+): `cd arca-musarithmica/app && npm test`.

## Documents

[docs/README.md](docs/README.md) lists the research notes: how the ark works, the sources and their
licences, a comparison with the existing implementations and period devices, the transcription with its
errata, and the architecture proposal for the full version.

## Sources

The primary source is the 1650 print, cited page by page in the program and in
[arca-musarithmica/docs/research/sources.md](arca-musarithmica/docs/research/sources.md); scans are linked through IIIF from
[e-rara](https://doi.org/10.3931/e-rara-26092). Other implementations (A. A. Cashner's *arca1650*,
J. Bumgardner's *Organum Mathematicum*) and scholarship are cited there. Cashner's code and data are not
licensed for reuse and are not part of this repository; they were used only to point at places to re-read
on the scan.

## Licence

Code and documents: MIT, see [LICENSE](../LICENSE). The transcribed tables reproduce a public-domain print.
The University of West Bohemia / FAV mark in the footer is not covered by the licence.

© 2026 [Richard Lipka](https://home.zcu.cz/~lipka/), [Department of Computer Science and Engineering
(KIV)](https://www.kiv.zcu.cz/), Faculty of Applied Sciences, University of West Bohemia, Pilsen.
