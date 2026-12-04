# Arca musarithmica

*[Česky](README.cs.md)*

A working web re-enactment of Athanasius Kircher's composing ark, the *Arca musarithmica* from
*Musurgia universalis* (Rome 1650), vol. II, book VIII. Type a Latin text, mark its long syllables, and
the ark sets it for four voices exactly as Kircher's user did: it pulls the rod (*pinax*) for the metre,
draws a permutation of digits and a rhythm, reads the digits through the tone table on the lid and places
the voices in their ranges. Every step is shown with its source page.

**Live:** <https://richardlipka.github.io/arca-musarithmica/>

**Also in this repository:** [the Logic Piano](logic-piano/README.md), Jevons's logical machine of 1869, key by key with its rods and pins — <https://richardlipka.github.io/arca-musarithmica/logic-piano/>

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

## Run locally

No build step. Serve `docs/mockup/` with any static server, e.g.

```sh
python -m http.server 8000 --directory docs/mockup
```

and open <http://localhost:8000/>. Tests (Node 22+): `cd docs/mockup && npm test`.

## Machines in this repository

The repository is a small collection of period machines, each simulated from its own sources:

| Machine | Folder | Live |
|---|---|---|
| Arca musarithmica (Kircher, 1650) | [docs/mockup](docs/mockup) | <https://richardlipka.github.io/arca-musarithmica/> |
| The Logic Piano (Jevons, 1869) | [logic-piano](logic-piano/README.md) | <https://richardlipka.github.io/arca-musarithmica/logic-piano/> |

### Adding a machine

1. Create a top-level folder `<machine>/` with `app/` (the page: `index.html`, plain ES modules, no build step)
   and `docs/` (sources and design), plus `README.md` and `README.cs.md`.
2. Put tests in `app/tests/*.test.js` and an `app/package.json` whose `npm test` runs them
   (`node --test "tests/*.test.js"`). A `package-lock.json` makes the workflow run `npm ci` first.
3. Add an entry to [machines.json](machines.json) (`id`, `path: "<machine>/"`, `title` in cs/en, `maker`,
   `year`). The footer of every page lists the other machines from this file; the workflow fails if a folder
   with `app/index.html` is missing from it.
4. Give the footer of the new page a `<span id="machines">` and call `renderMachines("<id>", "../")` (copy the
   function from `logic-piano/app/app.js`).
5. Add a preview server on a free port to the local launch config, and a row to the table above.

On a push to `main` the Pages workflow runs the tests of the Arca and of every `*/app`, then publishes the
Arca at the root and each machine at `/<machine>/`. Nothing else needs changing.

## Documents

[docs/README.md](docs/README.md) lists the research notes: how the ark works, the sources and their
licences, a comparison with the existing implementations and period devices, the transcription with its
errata, and the architecture proposal for the full version.

## Sources

The primary source is the 1650 print, cited page by page in the program and in
[docs/research/sources.md](docs/research/sources.md); scans are linked through IIIF from
[e-rara](https://doi.org/10.3931/e-rara-26092). Other implementations (A. A. Cashner's *arca1650*,
J. Bumgardner's *Organum Mathematicum*) and scholarship are cited there. Cashner's code and data are not
licensed for reuse and are not part of this repository; they were used only to point at places to re-read
on the scan.

## Licence

Code and documents: MIT, see [LICENSE](LICENSE). The transcribed tables reproduce a public-domain print.
The University of West Bohemia / FAV mark in the footer is not covered by the licence.

© 2026 [Richard Lipka](https://home.zcu.cz/~lipka/), [Department of Computer Science and Engineering
(KIV)](https://www.kiv.zcu.cz/), Faculty of Applied Sciences, University of West Bohemia, Pilsen.
