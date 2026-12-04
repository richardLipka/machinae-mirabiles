# The Logic Piano — Jevons's logical machine (1869)

*[Česky](README.cs.md)*

A web simulation of W. Stanley Jevons's logical machine, the "logic piano": the first machine to draw logical
conclusions mechanically (Manchester 1869, shown to the Royal Society on 20 January 1870; the original is
in the History of Science Museum, Oxford, inv. 18230). Part of [Machinae mirabiles](../README.md), a collection of period machines in this
repository; the first one is the [Arca musarithmica](../arca-musarithmica/README.md).

**Live:** <https://richardlipka.github.io/machinae-mirabiles/logic-piano/>

* **The 21 keys in Jevons's order.** Finis, Or, the mirrored subject letters, the copula "Is", the predicate
  letters, Or, Full Stop (Phil. Trans. 160, 1870, pl. XXXIII fig. 4). Premises are played key by key, by hand
  or from a typed proposition in his notation (`A = AB ·|· AC`, `A is B`).
* **The face as he built it.** Sixteen columns of letters behind four slits. A rejected combination is a blank
  column, because its rod has slid half an inch. Taking the door off shows the slips moving.
* **The mechanism.** A simplified section after plates XXXII and XXXIV shows rod pairs over a bar, the
  "negative" letter pins and the levers. The four rod positions of §39 are shown with their logical meaning;
  the pulled lever and the rods it catches light up.
* **The logic.**
  * The logical alphabet and the method of indirect inference (*Pure Logic*, 1864), on a logical slate.
  * Queries with the subject keys, as on the machine (§42).
  * The operator's reading of every term, simplified, with optional names for the terms. This is the step
    Jevons left to the user and Venn and Bradley criticised.
  * Detection of contradictory premises.
* **The record and the automatic reading.**
  * Above the machine, every premise played is written in Jevons's notation and in modern notation
    (`A = AB` → `A → A ∧ B ≡ A → B`).
  * The *Read the face* button below the machine finishes a premise being played and frames the columns
    that show letters.
  * It writes over each blank column the number of the premise that struck it out, and right of the slits
    what all the visible columns share.
  * It explains what is visible and lists the reading of each term: in Jevons's and modern notation, in
    words, and with the premises it rests on. A conclusion that no premise states alone is marked as new.
  * During a query it reads the face slit by slit.
* **Jevons's own examples.** The syllogism and its queries, the sorites, disjunctive predicate and subject,
  identity (played twice, §50), contradiction, and Boole's problem from the *Laws of Thought*. Each is checked
  against the results he printed.

Sources, the mechanism with page references, discrepancies in the literature and existing implementations:
[docs/research.md](docs/research.md). Design and decisions: [docs/design.md](docs/design.md).

## Run locally

No build step. Serve `logic-piano/app/` with any static server, e.g. `python -m http.server -d logic-piano/app`.
Tests: `cd logic-piano/app && npm test` (Node 20+, no dependencies). They check the mechanism against every
worked example in the 1870 paper and in *The Principles of Science*.

## Licence

Code MIT. Plates and texts by Jevons (1864–1877) are in the public domain; photographs of the surviving
machine are © History of Science Museum, Oxford, and are only linked.
