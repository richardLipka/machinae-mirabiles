# Logic piano — design

## Place in the repository

The repository is becoming a small collection of period "machines". Each new machine is a folder of its own at
the top level, `<machine>/app` (the page, no build step, tests with `node --test`) and `<machine>/docs`. The Arca
keeps its place (`docs/mockup`) and its URL; GitHub Pages publishes the Arca at the root and this machine at
`/logic-piano/`.

## What the page shows

1. **Machina** — the front of the machine: the door with four slits and sixteen columns of letters, and the
   21-key keyboard in Jevons's order. A key press moves the rod pairs; a rejected combination is a **blank
   column** (the slip has slid half an inch behind the wood), as in plate XXXIII fig. 5. A switch takes the door
   off ("cutaway"): the slips are seen sliding and the letters leaving the slits.
2. **Mechanismus** — a simplified section after plate XXXII fig. 1: each combination is a pair of rods (back rod
   with the subject pins, front rod with the predicate pins) slung over a bar; the eleven lever rows on each side
   are horizontal lines. Letter pins are drawn where Jevons puts them (negatively); the pressed key's lever lights
   up and the rods it catches move. Because only a rod in position 1 has its letter pins on the lever lines, one
   sees why a lever passes by a rod already thrown. The positions 1–4 are labelled with their logical meaning.
   Simplification: operation pins are drawn as one mark per row; the α/β offsets of plate XXXIV are described in
   the legend, not drawn.
3. **Propositio** (configuration) — the premise as it is being played, in Jevons's notation, built key by key;
   an input for a whole premise (`A = AB ·|· AC`, or `A is B` for the one-way reading of 1870) that the page
   plays key by key; the list of premises entered; names for the terms A–D.
4. **Lectio** (reading) — query keys for each term (they play the subject keys, the face shows the description,
   Full Stop restores it); the operator's reading of every term (what the machine leaves to the user, §52),
   in letters and with the names; the check that no letter has vanished (inconsistent premises).
   *The record and the automatic reading* (`reading.js`) belong to the machine panel.
   * Above the face, every premise is listed as played, in Jevons's notation and as `subject → predicate`
     in modern notation, with a simplified equivalent.
   * Below it, *Read the face* frames the columns in position 1. It marks above each column ▼ (shows),
     · (hidden by a query) or the number of the premise that struck it out (position 4). It writes right of
     each slit the letter that every visible column shares.
   * The panel below explains what this means: the face at rest, a query (§42), or a premise half played,
     which it first ends with Full Stop.
   * Each term worth reading is listed, with the smallest set of premises it follows from: the premises'
     faces are played one by one and intersected. A term is worth reading when something under it is
     struck and its term is not free.
   * A conclusion that needs more than one premise is the machine's inference and is marked as a new
     conclusion.
5. **Tabula logica** — the logical slate: the sixteen combinations, their position and which premise struck
   each out. It is the same method on paper (Pure Logic 1864).
6. **Exempla** — Jevons's own worked examples with their key sequences and page references.

## Modules

| File | Role |
|---|---|
| `logic.js` | the logical alphabet, parsing Jevons's notation, elimination, reading off (minimised description), consistency |
| `machine.js` | the 21 keys, pins, the four rod positions and the action of every key (Phil. Trans. §§37–49), keys for a premise, conversion |
| `data/examples.js` | Jevons's examples |
| `app.js`, `view.js` | page state, playing key sequences with animation, SVG drawing of face, keyboard and mechanism |
| `i18n.js` | Czech and English texts |

## Decisions

* **D1 One-way reading.** The machine plays "subject is predicate". A premise typed with `=` is played as it
  stands and, if the converse says something, converted (§50); `is` plays it once. The logic layer treats `=` as
  an equation and `is` as inclusion; tests check that the two agree for every example.
* **D2 Readings use the settled state** (rods not in position 4). The machine itself only shows columns; the
  minimised description is marked as the operator's work.
* **D3 Style.** A Victorian scientific instrument: French-polished mahogany case, bone keys, baywood slips with
  printed letters, brass; the mechanism drawn as an engraved plate (black line on toned paper). Type: Old Standard
  TT (a revival of late-19th-century book faces).
* **D4 Images.** Only public-domain plates and frontispieces are shown; museum photographs are linked.
