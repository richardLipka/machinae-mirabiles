# Jefferson's wheel cypher (before 1802)

*[Česky](README.cs.md)*

A web simulation of Thomas Jefferson's "project of a cypher": a cylinder of white wood cut into 36 numbered
wheels, each with the 26 letters "jumbled, & without order", strung on an iron spindle in an order agreed
with the correspondent. The message is set on one line, and any of the 25 other lines is copied as the
cipher. The correspondent sets the cipher on his own cylinder and looks for the line that makes sense. A
second tab shows the same device as Étienne Bazeries re-invented it in 1891 (see below). Part of
[Machinae mirabiles](../README.md), a collection of period machines in this repository.

**Live:** <https://richardlipka.github.io/machinae-mirabiles/jefferson/> (Bazeries:
<https://richardlipka.github.io/machinae-mirabiles/jefferson/#bazeries>)

* **The cylinder** seen from the front: 36 wheels with their place on the spindle and their numbers, the
  inked lines between the letters, the head and the nut. Clicking a letter turns its wheel to bring that
  letter to the set line ("I turn the 1st. wheel till the letter y. presents itself"); a wheel reached with
  Tab turns with the arrow keys. The whole cylinder can be turned to see the back half of the rim.
* **Enciphering and deciphering** in blocks of 36 letters. "Set the line" turns the wheels one by one;
  then any line is copied, or one chosen by chance. Deciphering sets the cipher and lists all 26 lines with
  a score of how much each looks like language (letter pairs counted in *Gulliver's Travels*). Jefferson's
  own example is a preset, with its figures written out.
* **The key**: the order of the wheels, swapped by clicking or typed in, and the count of orders beside
  Jefferson's "372 with 39 cyphers". The alphabets on the wheels are listed.
* **The reader**: how often the best-scoring line really is the message, against the length of the block.
  At 36 letters it always is; at one to three letters other lines make sense too.
* **How to break it**: with the wheels known and the start of the message guessed, a wrong offset leaves
  some place without a wheel that fits. One offset survives and the possible wheels at each place shrink
  to one or two.
* **Memory, state and chance**: the key is the only lasting memory, the state while working is the place in
  the block, and the choice of line is the only chance; the reader, not the machine, recognises the sense.
* **Jefferson's text** beside the machine (with a Czech translation of our own), the step in progress
  highlighted.

**The alphabets are ours.** Jefferson prescribes how to make them, not which letters go where, and no set of
his is known. Ours are 36 permutations from a fixed seed (1802), no two alike; the seed can be changed. An
undated table of 30 jumbled alphabets in his hand (LoC, TJ Papers 128:22137) may belong to the cylinder; it
has not been read yet. Feasibility study and decisions: [docs/feasibility.md](docs/feasibility.md).

### Bazeries' cylinder (1891)

The second tab follows Bazeries, *Les chiffres secrets dévoilés* (Paris 1901), Note VII "Cryptographe
cylindrique", pp. 250–261, with his alphabets of pp. 204–205:

* **20 wheels of 25 letters** (no W: "pour chiffrer W, on chiffre deux V"), between a fixed disk with the
  fork that marks the line and a knurled disk screwed on at the other end.
* **His alphabets**, not ours: tables 1–6 by a rule (the alphabet, consonants then vowels, vowels in pairs
  between six consonants, each also reversed) and 7–20 from the mottoes A–N ("Allons enfants de la patrie…",
  "Dieu protège la France", "J'aime l'oignon frit à l'huile", …). The book does not say how a motto becomes
  an alphabet; the figure on p. 252 (wheels 1–20, the line JE SUIS INDECHIFFRABLE) settles it: the motto's
  letters at their first appearance, then the rest of the alphabet in order. Every printed line of the
  figure follows, but for two letters that differ from the rule by one stroke (E for F, C for G).
* **The key from a word**, repeated to twenty letters and numbered letter by letter; his BATAILLON gives
  6.1.19.2.9.11.12.17.15.7.3.20.4.10.13.14.18.16.8.5.
* **Numbers and stops between K's**: KAK for a full stop, KKCFAAKK for 2500, and the rest of his table,
  encoded before the cylinder and decoded after it.
* **His rule for short remainders**: five or six letters left over (or a line full of number letters) are
  enciphered with the line just above or below the fork, and read there.
* The reader is a French bigram model counted in Verne's *Le tour du monde en quatre-vingts jours* (1873)
  as it would go on the cylinder; the attack panel shows that his structured alphabets give way to a
  shorter guessed word than random ones.
* His text in French (public domain) with our Czech and English translations, and the figure of p. 252
  from the public-domain scan on Wikimedia Commons.

## Run locally

No build step. Serve `jefferson/app/` with any static server, e.g. `python -m http.server -d jefferson/app`.
Tests: `cd jefferson/app && npm test` (Node 20+, no dependencies). They check that:

* the 36 alphabets are whole, jumbled, no two alike, and fixed by the seed;
* Jefferson's example is set on one line wheel by wheel, y on the first, o beside it;
* deciphering undoes enciphering for every offset and order, also over several blocks;
* no letter enciphers to itself, and within a block the offset is the same on every wheel;
* 36! has 42 digits and the logarithm 41.5705351 that Jefferson gives, "372 with 39 cyphers";
* the scorer finds the message among the 25 lines for long blocks, and less often for short ones;
* a guessed beginning of 14 letters leaves only the true offset, with the true wheels among the candidates;
* Bazeries' 20 alphabets are whole and distinct, the motto tables begin with their motto;
* the figure of p. 252 is reproduced line by line (with its two one-stroke slips named);
* BATAILLON gives the printed order, and every printed example of the K convention comes out as printed
  (2500, 15/100, 1er, 1°, 7e, "5, 6, 7, et 8", n° 4, the full stop and the new paragraph), and back;
* on 25 sides deciphering still undoes enciphering and no letter enciphers to itself.

The bigram table and the sample texts are generated from the Project Gutenberg text of *Gulliver's Travels*
by `node jefferson/tools/gen-english.mjs <pg829.txt>`, the French ones from *Le tour du monde* by
`node jefferson/tools/gen-french.mjs <pg800.txt>`.

## Licence

Code MIT. Jefferson's text is in the public domain; the editorial notes of *The Papers of Thomas Jefferson*
(Princeton University Press) are only cited and linked. *Gulliver's Travels* (1726), Bazeries' book (1901),
its figure in `app/img/` and Verne's novel (1873) are in the public domain.
Photographs of the surviving cylinder at the National Cryptologic Museum and of the replica at Monticello are
only linked.
