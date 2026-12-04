# Jevons's logical machine ("logic piano") — sources and how it works

Compiled 2026-12-04 from the scans of Jevons's own texts (page images opened) and from the secondary
literature. **[J]** = stated by Jevons, with page; **[S]** = secondary source; **[inf.]** = our inference.

## 1. Primary sources (all public domain by age; Jevons died 1882)

| Work | Scan | What we use |
|---|---|---|
| **"On the Mechanical Performance of Logical Inference"**, *Phil. Trans. R. Soc.* 160 (1870) 497–518, plates XXXII–XXXIV; received 16 Oct 1869, read 20 Jan 1870 (DOI 10.1098/rstl.1870.0022) | [archive.org `philtrans01714956`](https://archive.org/details/philtrans01714956) (Public Domain Mark); page *p* = image n(*p* − 497); plates: [XXXII](https://archive.org/download/philtrans01714956/page/n22.jpg), [XXXIII](https://archive.org/download/philtrans01714956/page/n23.jpg), [XXXIV](https://archive.org/download/philtrans01714956/page/n24.jpg) | the mechanism (§§32–51), the keyboard, the rod positions, worked examples |
| Abstract, *Proc. R. Soc.* 18 (1869–70) 166–169 | [archive.org](https://archive.org/details/paper-doi-10_1098_rspl_1869_0038) | layout confirmed |
| *The Principles of Science*, 1st ed. 1874, vol. I, pp. 119–130 | [archive.org `principlesofscie01jevouoft`](https://archive.org/details/principlesofscie01jevouoft) — [frontispiece](https://archive.org/download/principlesofscie01jevouoft/page/n5.jpg) "the predicate-key C is depressed", keyboard table p. 125, face p. 126 | the equational way of playing, the key table |
| *The Principles of Science*, 2nd ed. 1877, pp. 93–113 | [archive.org `ajn1869.0001.001.umich.edu`](https://archive.org/details/ajn1869.0001.001.umich.edu) — [frontispiece](https://archive.org/download/ajn1869.0001.001.umich.edu/page/n3.jpg), p. 109 keyboard and face | disjunctions, conversion rule (p. 111), limits |
| *Pure Logic* (1864), ch. XI "Of Indirect Inference", §§111–115, 161–164 | [archive.org `purelogicorlogi00jevogoog`](https://archive.org/details/purelogicorlogi00jevogoog) (Google scan) | the method the machine mechanises |
| *The Substitution of Similars* (1869), pp. 40, 54–60, 81–86 | [archive.org `substitutionofsi00jevorich`](https://archive.org/details/substitutionofsi00jevorich) | logical slate and abacus |
| *Elementary Lessons in Logic* (1896 printing), Lesson XXIII, pp. 198–200 | [archive.org `b21724891`](https://archive.org/details/b21724891) | short description |
| *Letters and Journal* (1886), pp. 213, 236–237, 241, 248–250, 351–352 | [archive.org `lettersjournalof00jevouoft`](https://archive.org/details/lettersjournalof00jevouoft) | history of the build |

## 2. Secondary sources

* **History of Science Museum, Oxford**, inv. 18230, "Logic Machine, by W. Stanley Jevons, Manchester, 1869" —
  [catalogue](https://www.hsm.ox.ac.uk/collections-online#/item/hsm-catalogue-6547): wood, paper, bone, metal;
  786 × 320 × 477 mm, 11.95 kg; side panels removable; given by Jevons's son to the Science Museum 1914, passed to
  Oxford 1934. Video: [David Dunning presents the machine](https://www.youtube.com/watch?v=yupTb20ke0A).
  Photos © HSM — **link only**.
* L. Barrett, M. Connell, "Jevons and the Logic 'Piano'", *The Rutherford Journal* 1 (2005) —
  [article](https://rutherfordjournal.org/article010103.html).
* D. E. Dunning, "Logical Piano Lessons", Computer History Museum blog, 2022 —
  [blog](https://computerhistory.org/blog/logical-piano-lessons/).
* W. Aspray (ed.), *Computing Before Computers* (1990), ch. 3 "Logic Machines", pp. 110–113 —
  [PDF](https://ed-thelen.org/comp-hist/CBC-Ch-03.pdf): Bradley's objection (no conclusion, only combinations),
  Venn's, the Marquand machine.
* J. Venn, *Symbolic Logic* (1881), ch. V, pp. ≈119–123 —
  [archive.org](https://archive.org/details/symboliclogic00venniala): the four steps of which a machine does one.
* M. Gardner, *Logic Machines and Diagrams* (1958), ch. 5 — cited, not used.
* Royal Society referee reports RR/7/36–41 (Hirst, Ellis, Smith, Stokes) —
  [Making Science](https://makingscience.royalsociety.org/items/rr_7_36/).

## 3. The machine

**History [J, Letters].** A design "played upon like a piano" in Nov 1865; after the logical abacus (shown to the
Manchester Lit. & Phil. 3 Apr 1866) and two unsuccessful attempts, a young Salford clockmaker, never named, built the
machine from Sept 1867; the new design with four terms and 21 keys was begun 23 June 1868, working before June 1869,
French-polished in Oct 1869, shown to the Royal Society 20 Jan 1870. "About three feet high" (HSM: 786 mm).

**Keyboard [J, plate XXXIII fig. 4; Principles 1874 p. 125].** 21 keys, "exactly like white piano keys" (letter
of 23 June 1868), from left to right:

```
Finis | Or | d D c C b B a A | Copula | A a B b C c D d | Or | Full Stop
         ←—— subject ———→              ←—— predicate ——→
```

The subject letters are mirrored, so A of both sides is next to the copula. Lower case = the negative term.

**Face [J, §§32–33, plate XXXIII fig. 5].** Each of the 16 combinations is a **pair of square baywood rods** joined by
a cord over two round bars, balancing each other and sliding vertically in collars. Each rod carries a slip 8½ × 1 in
with its letters, ½ in high and 1½ in apart. The doors in front and back have four horizontal slits; in the neutral
position the letters show through them, so the alphabet is legible from both sides, in the order ABCD, ABCd, …
abcd. A rod moved by ½ in shows blank paper: **a rejected combination is a blank column**, not a dimmed one.

**Pins and levers [J, §§34–35, plates XXXII, XXXIV].** 272 brass pins on the inner side of the rods. Letter pins
are placed **negatively**: the rods of AbCd carry pins at a, B, c, D, i.e. at every letter the combination lacks.
Each key pulls, by a copper wire, a long flat lever pivoted inside the frame; the lever catches the pins in its row.
Subject levers act at the back, predicate levers at the front (§§37–38). The operation pins are the same on every
rod; they are placed so that a lever reaches only rods standing in given positions.

**Four positions [J, §39].** 1 neutral (letters visible, letter pins facing the letter levers); 2 thrown by a subject
key; 3 thrown the other way by a predicate key; 4 half an inch beyond 3. Each step is ½ in.

**Key actions [J, §§37–49] — the model we simulate:**

| Key | Effect | Source |
|---|---|---|
| Subject letter X | 1 → 2 for rods without X | §37, fig. 6 |
| Predicate letter X | 1 → 3 for rods without X; rods in 2 untouched | §§38, 40, fig. 11 |
| Copula | 3 → 1 | §40, fig. 9 |
| Full Stop | 2 → 1 (pin α), 3 → 4 (pin β) | §41, fig. 7 |
| Or (predicate) | 3 → 1 and 1 → 2 at once | §48, fig. 10 |
| Or (subject) | 2 → 1 and 1 → 3 at once | §49, fig. 12 |
| Finis | everything → 1 (ordinary lever and broad lever over pulley *q*) | §45, figs. 8, 13 |

Positions map onto *Pure Logic*'s classification of combinations against a premise (§§111–115): 2 = "excluded"
(outside the subject), 3 = in the subject, not yet found in the predicate, 4 = "contradictory", struck out for good.
[inf.] 272 / 16 = 17 pins per pair: 8 letter pins and 9 operation pins.

**Playing a premise.** "A is B": A, Copula, B, Full Stop (§40); in equational form A = AB: A (left), Copula,
A, B (right), Full Stop (Principles 1874 p. 125) — the same result. Disjunctions: A = AB ·|· AC → A, Copula, A, B,
Or, A, C, Full Stop; B ·|· C = BD ·|· CD → B, Or, C, Copula, B, D, Or, C, D, Full Stop (Principles 1877 p. 110).
Negatives use the small letters: "A is not B" = A = Ab. **The machine reads a premise one way** (subject ⊆
predicate): an identity such as A = B, AB = CD, A ·|· B = C ·|· D is played twice, as it stands and converted
(§50; Principles 1877 p. 111).

**Reading the result.** Press the subject keys of a term: everything outside it disappears; read the columns left;
Full Stop restores them (§42). Inconsistent premises show as a letter that has vanished from the whole face (Principles
1877 p. 111). Turning the remaining combinations into a conclusion is left to the operator (§52) — Bradley's and
Venn's criticism.

**Worked examples [J]** (all reproduced by our tests): A is B, B is C (§§40–43) and its queries; the sorites with C
is D (§44); A = AB ·|· AC; B ·|· C = BD ·|· CD; six propositions making A–D identical leave ABCD, abcd (§50);
Boole's problem from the *Laws of Thought* p. 118 (§51) → ABcD, AbCD, AbCd, AbcD, aBCd, aBcD, abcd.

**Limits [J].** Four terms (§32); usefulness mainly theoretical and for teaching (§§55–56). No ten-term machine is
described in Jevons's texts; the plans reported by secondary sources (10 terms per Aspray, 16 per Barrett &
Connell) are not confirmed.

## 4. Discrepancies in the literature

| Point | Versions | We use |
|---|---|---|
| date | 1869 (HSM, Jevons) vs 1866 (some web pages: that is the abacus) | 1869 |
| keys | white (Jevons's letter) vs "black-and-white" (Aspray) | white, as the HSM photos |
| height | "about three feet" (Jevons) vs 786 mm (HSM) | both, cited |
| maker | "W. S. Jevons" (HSM catalogue) vs an unnamed Salford clockmaker (Jevons's letters) | designed by Jevons, built by the clockmaker |
| lights | some web summaries | none: purely mechanical |
| Principles of Science | 1873 (old HSM label) vs 1874 | 1874 |

## 5. Images and their use

| Image | Licence | Use |
|---|---|---|
| Phil. Trans. plates XXXII–XXXIV, Principles frontispieces | public domain | link and show |
| Commons [Logic Piano (Powerhouse 2006, N. Minar)](https://commons.wikimedia.org/wiki/File:William_Stanley_Jevons_Logic_Piano.jpg), [keys (2011)](https://commons.wikimedia.org/wiki/File:William_Stanley_Jevons_Logic_Piano_keys.jpg) | CC BY-SA 2.0 | link (could be shown with attribution) |
| Commons [Logical Piano (tpholland 2013)](https://commons.wikimedia.org/wiki/File:William_Jevons%27_Logical_Piano.jpg) | CC BY 2.0 | link |
| HSM photos, CHM blog photos, Rutherford Journal photos | © HSM / Rylands | link only |

## 6. Existing implementations

No simulation of the mechanism or of the 21-key machine was found (web, GitHub code and repository search, 2026-12):

* [DavidWise01/william-stanley-jevons](https://github.com/DavidWise01/william-stanley-jevons) — a toy with three
  terms and premise toggles; no keyboard, no copula / Full Stop / Finis; dates the machine 1866.
* A. Davison, [PropCards](https://coe.psu.ac.th/ad/logicCards/index.html) — Java, Gardner's window cards, three
  terms: the method, not the machine.
* HSM [home-made logic machines](https://www.mhs.ox.ac.uk/home-made-logic-machines/) — 1950s student devices.
* Electrical successors: Burkhardt–Kalin (1947), Mays & Prinz relay machine (1950).

A simulation faithful to the keys, the four rod positions and the pins is therefore new.
