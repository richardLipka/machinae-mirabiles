# The punched-card loom — Bouchon, Falcon, Vaucanson, Jacquard (Lyon 1725–1804)

*[Česky](README.cs.md)*

A web simulation of the loom whose pattern is ruled by a punched medium, in the four steps from Basile
Bouchon's paper band (1725) through Jean-Baptiste Falcon's chain of cards (1728) and Jacques de Vaucanson's
cylinder (1745) to Joseph-Marie Jacquard's head (1804). One card is one pick of the weft: the card selects
hooks, the hooks lift their warp ends, the shuttle passes under them, and a row of the pattern is woven. Part
of [Machinae mirabiles](../README.md), a collection of period machines in this repository.

**Live:** <https://richardlipka.github.io/machinae-mirabiles/jacquard/>

* **Four eras on tabs.** Each draws its own medium (a band pressed by hand, a card on a plate, a pegged
  cylinder, a prism with an endless chain) and says who does each step: the drawboy, the machine or the
  weaver. Bouchon and Falcon lift by the *solid* place, so their comb is pulled **down** and the cloth shows
  its reverse face; Vaucanson and Jacquard lift by the hole. Bouchon's band ends, the others go round. Our
  knowledge of the first two rests on Marin's models of 1855, and the tabs say so.
* **The head in section** with eight needles and their springs, eight hooks, the griffe, the cords and the
  comber board. Hovering a hook lights its needle, its cords and its ends.
* **The warp from above.** Lifted ends lie over the shuttle, lowered ends under it, and every beat-up adds a
  row of cloth. The tie can be repeated (8 hooks × 4 = 32 ends) or pointed (28 ends, a mirrored design).
* **Point paper = the chain of cards.** Rows are cards, columns are hooks; click to punch or plug a hole, add
  or remove cards. The designs are Barlow's of 1878 (plain weave, twill, zigzag, satinet, satin, and a
  diamond on the point tie), each with its page, plus three faulty chains.
* **The cycle**: read → lift → pick → lower → beat-up → next card, step by step, a pick at a time, or woven
  at speed. The lower catch turns the prism back one card and unpicks the last pick.
* **The abstraction beside the mechanism:**
  * what one card controls, in words and numbers, and the loom as a one-state Mealy transducer;
  * the machine's own cycle as a ring of six states with the shuttle side and the chain position;
  * the chain as a word of a formal language and its grammar;
  * a validator: no thread may float over more than *k* threads, and the cloth must not fall apart into
    layers (Clapham's criterion). The loom would weave the faulty chains too; checking is the designer's
    job.
* **A real card** of 400 hooks (8 × 50 plus peg holes), to show why a portrait needs thousands of cards.
* **Is it a finite automaton?** No: it is a transducer, not an acceptor, and its memory is on the cards.
  The cycle has a finite state, the medium can be read backwards, and the languages of valid chains are
  regular; there is no conditional jump (Lovelace, Note C).

Sources with page references, the formal analysis and what is reconstruction:
[docs/research.md](docs/research.md). Design and decisions: [docs/design.md](docs/design.md).

## Run locally

No build step. Serve `jacquard/app/` with any static server, e.g. `python -m http.server -d jacquard/app`.
Tests: `cd jacquard/app && npm test` (Node 20+, no dependencies). They check that:

* a hole lifts exactly the ends tied to its hook, and the point tie mirrors the design;
* Barlow's weaves have the proportions he gives (the satin shows seven-eighths weft);
* the good designs make cloth that holds together, and each faulty chain fails for its own reason;
* Clapham's test agrees with brute force on every 3 × 3 cloth, and windows of *k* + 1 cards decide the
  floats (strict locality);
* the loom's state is periodic with period 6 · lcm(*m*, 2);
* the six phases run in order, Bouchon's band ends, and the catch takes out one pick;
* polarity changes no verdict: it is the other face of the same cloth.

## Licence

Code MIT. Barlow (1878), Posselt (1887) and Bell (1895) are in the public domain; the period images shown
(Bell's Fig. 12 and the woven portrait of Jacquard, 1839) are public-domain files on Wikimedia Commons.
Photographs of the surviving looms and models are only linked.
