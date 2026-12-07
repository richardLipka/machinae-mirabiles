# Machinae mirabiles

*[Česky](README.cs.md)*

Wondrous machines: composing, logical, calculating, ciphering and weaving machines of past centuries, rebuilt as web
simulations straight from their period descriptions. Tables, keys, rods and pins are transcribed from the
print, every step points to the page of its source, and tests check that each machine gives the results its
inventor printed. Each machine shows both what it computes and how its moving parts do it.

**Live:** <https://richardlipka.github.io/machinae-mirabiles/>

## The machines

| Year | Machine | Maker | Kind | Folder |
|---|---|---|---|---|
| 1650 | [Arca musarithmica](https://richardlipka.github.io/machinae-mirabiles/arca-musarithmica/) | Athanasius Kircher, Rome | music | [arca-musarithmica/](arca-musarithmica/README.md) |
| 1802 | [Jefferson's wheel cypher](https://richardlipka.github.io/machinae-mirabiles/jefferson/) | Thomas Jefferson, Philadelphia | cipher | [jefferson/](jefferson/README.md) |
| 1804 | [The punched-card loom](https://richardlipka.github.io/machinae-mirabiles/jacquard/) | Bouchon, Falcon, Vaucanson, Jacquard, Lyon | weaving | [jacquard/](jacquard/README.md) |
| 1845 | [The Eureka](https://richardlipka.github.io/machinae-mirabiles/eureka/) | John Clark, Bridgwater | poetry | [eureka/](eureka/README.md) |
| 1869 | [The Logic Piano](https://richardlipka.github.io/machinae-mirabiles/logic-piano/) | W. Stanley Jevons, Manchester | logic | [logic-piano/](logic-piano/README.md) |

### Arca musarithmica (Rome 1650)

Kircher's composing ark from *Musurgia universalis*, vol. II, book VIII: a chest of wooden rods that sets a
Latin text for four voices without any knowledge of counterpoint. The user marks the long syllables, and the
ark pulls the rod for the metre, draws a permutation of digits and a rhythm, reads the digits through the tone
table on the lid and places the voices in their ranges.

The simulation contains:

* Syntagma I (prose and the ten metres) and Syntagma II (the florid style), all transcribed from the 1650
  print.
* Kircher's own worked examples.
* Output in mensural or modern notation, organ playback, MIDI and MEI.
* Kircher's pinned cylinder from book IX.

Details: [arca-musarithmica/README.md](arca-musarithmica/README.md).

### Jefferson's wheel cypher (before 1802)

Thomas Jefferson's "project of a cypher": a cylinder of white wood cut into 36 numbered wheels, each with
the alphabet jumbled, strung on an iron spindle in an agreed order. The message is set on one line; any of
the 25 other lines is the cipher. The correspondent sets the cipher and looks for the line that makes sense.

The simulation contains:

* The cylinder, turned wheel by wheel as Jefferson describes, with the key as the order of the wheels and
  his count of 36! orders.
* Enciphering and deciphering in blocks of 36, with all 26 lines of the cylinder and a score of how much
  each looks like language.
* The reader against the length of the block: why short blocks are ambiguous.
* An attack with a guessed word that rules out the wrong offsets and most of the wheels.
* Memory, state and chance, and Jefferson's text beside the machine.
* A second tab with Étienne Bazeries' cylinder of 1891: 20 wheels of 25 letters with his own alphabets
  (from rules and mottoes), the key from a word, numbers and stops between K's, his French text and figure.

Jefferson's alphabets are ours: he gives the method, not the letters. Details:
[jefferson/README.md](jefferson/README.md).

### The punched-card loom (Lyon 1725–1804)

The loom whose pattern is ruled by a punched medium, in four steps: Bouchon's paper band (1725), Falcon's
chain of cards (1728), Vaucanson's cylinder (1745) and Jacquard's head (1804). Each card is one pick of the
weft: its holes select hooks, the hooks lift their warp ends, and the shuttle weaves one row of the pattern.

The simulation contains:

* The head in section and the warp from above, running through the six phases of the cycle, for each of the
  four eras (who lifts, by the hole or the solid place, and whether the medium ends).
* A card editor and the point paper, with Barlow's weaves of 1878 and a repeated or point tie. A preview
  of the cloth the chain will weave marks loose floats and layers that fall apart (Clapham's criterion),
  next to the cloth actually woven.
* The abstraction beside the mechanism: selection as a function of the card, the cycle as a ring of
  states, and the chain as a word of a formal language.
* A real card of 400 hooks, and how memory and state divide between the machine and the chain of cards.

Details: [jacquard/README.md](jacquard/README.md).

### The Eureka (Bridgwater 1845)

John Clark's Latin verse machine, shown in London in 1845. In about a minute it composes a dactylic hexameter
to a fixed grammatical pattern. Six drums choose six words, and wooden staves spell them out letter by letter
in six windows across the front. Meanwhile a kaleidoscope forms a figure and a cylinder plays the National
Anthem.

The simulation contains:

* The front after the *Illustrated London News* engraving, and the machine's whole one-minute cycle.
* Drums that can be set by hand, and a stave with its wire showing how a letter is chosen.
* Scansion, a gloss, and the pattern of the verse after Nuttall (1845).
* The 105 words of the surviving machine's drums and all thirteen verses printed in 1845.
* How many verses the machine can make, and when it starts to repeat itself.

Details: [eureka/README.md](eureka/README.md).

### The Logic Piano (Manchester 1869)

Jevons's logical machine, the first one that drew logical conclusions mechanically (*Phil. Trans. R. Soc.*
160, 1870). Premises are played on 21 keys in his order: subject letters, the copula "Is", predicate letters,
"Or" and Full Stop. Rods with negative letter pins then strike out the combinations of four terms that
contradict the premises, and the face keeps what follows.

The simulation contains:

* The face as he built it.
* A simplified section of the mechanism after his plates.
* The logical slate.
* Queries, the operator's reading of the result, and detection of contradictory premises.
* All his examples, including Boole's problem.

Details: [logic-piano/README.md](logic-piano/README.md).

## Repository layout

```
machines.json          the list of machines (landing page, footer navigation, build check)
site/                  the collection landing page, published at the root
tools/build-site.mjs   assembles the published site into _site/
<machine>/
  README.md, README.cs.md
  docs/                research (sources, page references) and design notes
  app/                 the simulation: static ES modules, no build step
    index.html         published at /<machine>/
    tests/             node --test, never published
    package.json       "test" script, never published
```

Each machine is self-contained: it shares no code with the others, only the collection link in its footer.

## Run locally

Requires Node 20 or newer. No other tooling is needed.

```
node tools/build-site.mjs              # checks machines.json and writes _site/
python -m http.server -d _site 8000    # the whole collection at http://localhost:8000/
cd logic-piano/app && npm test         # the tests of one machine
```

A single machine also runs straight from its folder (`python -m http.server -d logic-piano/app`). In that
case only the footer link to the rest of the collection is missing.

On every push to `main`, GitHub Actions runs the tests of every machine and builds the site with the same
script. It then publishes the site to GitHub Pages (`.github/workflows/pages.yml`).

## Adding a machine

1. **Create the folder** `<machine>/` with a lowercase, hyphenated name. It holds:
   * `app/index.html` and its modules, with relative paths only;
   * `docs/` with the sources and design notes;
   * `README.md` and `README.cs.md`.

   The UI is bilingual (Czech and English); keep both languages in step.
2. **Add tests** in `app/tests/` with a `package.json` whose `test` script runs them
   (`node --test "tests/*.test.js"`). Check the machine against the results printed in its source. CI runs
   `npm ci` first if there is a `package-lock.json`.
3. **List the machine in `machines.json`.** Add an entry with these fields:

   | Field | Content |
   |---|---|
   | `id` | identifier |
   | `path` | `"<machine>/"` |
   | `title` | name, `{cs, en}` |
   | `maker` | inventor |
   | `place` | place of origin |
   | `year` | year |
   | `kind` | kind of machine, `{cs, en}`, e.g. music / logic / arithmetic |
   | `summary` | two or three sentences, `{cs, en}` |
   | `source` | the primary source |

   The build fails if a folder with `app/index.html` is missing from the list, or if an entry has no folder
   or a missing field.
4. **Link the collection from the footer.** Put `<span id="machines"></span>` in the footer and call
   `renderMachines("<id>", "../")` at start-up. Copy the function from `logic-piano/app/app.js`. It fetches
   `../machines.json` and links the collection and the other machines.
5. **Build the site** with `node tools/build-site.mjs` and check it locally, then push to `main`.

## Licence

The code is [MIT](LICENSE). The period sources the machines are built from are in the public domain. Each
machine's README says which images are shown and which are only linked (museum photographs, for example).
