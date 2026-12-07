# Jefferson's wheel cypher — can it be built here?

Feasibility study for a fifth machine of the collection (2026-12-07). Status: **built on option A (our
alphabets), see §9; Bazeries (option C) added as a second tab, see §10; the LoC table (option B) is
still to be read.**
[O] = read in the source or its transcription; [S] = secondary report only.

## 1. Verdict

**Yes, and it is one of the cheaper machines.** Jefferson's own description is complete enough to build the
device and its use exactly as he wrote them. The model is a few hundred lines; most of the work is the view
of the cylinder. There is one gap that must be decided, not researched away: **Jefferson's alphabets
are not known.** He prescribes how to make them ("jumbled, & without order, so that no two shall be alike"),
not which letters go where, so any set we show is ours (§4).

It fits the brief for this batch: a wooden instrument of the late 18th century, built on chance (alphabets
scrambled by hand, a row chosen at will), and its use rests on something the machine cannot do: someone
has to *recognise* which of the 25 rows is language.

## 2. The source

* **Jefferson, "Description of a Wheel Cipher"**, [before 22 March 1802], *Papers of Thomas Jefferson*
  37:102–107; transcription on Founders Online
  (<https://founders.archives.gov/documents/Jefferson/01-37-02-0082>) [O]. Manuscripts: LoC, TJ Papers
  128:22138 (fair copy, with notes by Robert Patterson), press copy 232:41576, damaged draft 232:41575 headed
  "The wheel cypher". Jefferson's text is public domain; the Princeton editors' notes are not (link only).
* **Date.** Uncertain: the editors favour 1797–1800 (possibly 1801–02); the often quoted early 1790s rests
  on a 1792 purchase of punches (Bedini). The latest date is 22 March 1802, when Jefferson tells Patterson
  that Patterson's cipher is "so much more convenient in practice than my wheel cypher" (01-37-02-0083) [O].
  No evidence that Jefferson built one.
* **The device** [O]:
  * a cylinder of "white wood of about 2. Inches diameter, & 6. or 8. I. long" on an iron spindle with a
    head at one end and a nut and screw at the other;
  * its rim is divided "into 26. equal parts", and it is cut into wheels "about ⅙ of an inch thick", each
    numbered on one side as it is cut off;
  * each wheel carries the alphabet "jumbled, & without order, so that no two shall be alike";
  * a 6-inch cylinder "will contain 36. wheels".
* **Use** [O]:
  * the key is the order of the wheels on the spindle;
  * to encipher, set the message along one line; the cylinder then shows "25. other lines", and you
    "copy any one of them";
  * to decipher, set the cipher along one line, examine the other 25 lines and take the one that makes
    sense;
  * figures are written as letters "with dots over them": the six vowels and four liquids (l, r, m, n per
    the editors);
  * the worked example is "your favor of the 22d. is recieved";
  * he counts the keys as n! and, for 36 wheels, gives "372 with 39 cyphers" (36! ≈ 3.72 × 10⁴¹).

To do before building: read the fair copy on the LoC scan against the transcription. The LoC site showed
the research agent a bot check.

## 3. Formal model

Let the wheels be permutations A₁ … A₃₆ of the 26 letters, and let the key σ be their order on the spindle.
A block of n ≤ 36 letters p₁ … pₙ is enciphered with an offset k ∈ {1, …, 25} chosen freely:

  cᵢ = A_σ(i)[ pos_σ(i)(pᵢ) + k  (mod 26) ].

| Property | Why | What the app shows |
|---|---|---|
| **No letter enciphers to itself** | k ≠ 0 and each wheel holds each letter once | a "never itself" check; the same weakness as Enigma |
| **One offset per block** | the cylinder turns as one line | all 25 rows at once; the chosen one framed |
| **Enciphering is a relation, not a function** | k is free, so each block has 25 encipherments | the same message enciphered twice comes out different |
| **Deciphering needs a reader** | the inverse gives 25 candidates; the machine cannot say which is language | the 25 rows ranked by a letter-frequency score, the user picks |
| **Period = number of wheels** | wheel i serves positions i, i+36, … | polyalphabetic substitution with period 36 |
| **Key space** | n! orders | Jefferson's own figure next to 36! computed |

In the collection's terms, the cylinder is a **finite-state transducer whose state is the position in the
block** (a counter mod 36, as the loom's state is the place in the chain). It is **nondeterministic** while
enciphering (the free offset) and **ambiguous** while deciphering. Choosing among the 25 rows is a
**recogniser for the language "English"**, and here the human is the recogniser. The scorer is there to show what
"makes sense" means and when it fails: for a short last block two rows can both look like words. This is
measurable: the chance of a second sensible row against block length.

## 4. The alphabets: options

| Option | What | Honesty | Cost |
|---|---|---|---|
| **A. Ours, made his way** | 36 alphabets from a fixed, published seed, shuffled "without order", no two alike | labelled "our wheels: Jefferson gives the method, not the letters" | nil |
| **B. Jefferson's table?** | LoC TJ Papers 128:22137: an undated grid in his hand, 30 numbered columns, each a scrambled 26-letter alphabet. It may be the wheel alphabets or another cipher; Weber 1979 pp. 178–9, 612 may reproduce it | if it is the wheels, the best possible source; but 30 ≠ 36 | someone has to read the LoC scan (bot check) or Weber |
| **C. Bazeries 1891** | *Les chiffres secrets dévoilés* (Paris 1901, PD scan on Commons), Note VII pp. 250–261: 20 wheels of 25 letters (W written VV), key from a keyword (example BATAILLON), numbers framed by K. The alphabets are those of his earlier 20-table system (pp. 204–205): six by rule, fourteen from mottoes ("Allons enfants de la patrie…", "Dieu protège la France", …) | a period source with its letters, but the rule for turning a motto into an alphabet is not stated and the 20 alphabets are not printed as a table | read pp. 204–205 and 250–261; likely needs our reading of the rule |
| **D. M-94 (1922)** | 25 disks, US Army | lists online have no primary source; the 1922 pamphlet (Signal Office Training Pamphlet No. 2) is unseen | belongs to the later 19th–20th-century batch anyway |

**Recommendation:** build on **A**, marked as ours, and ask for **B** to be checked before release. If the
LoC table turns out to be the wheels, it replaces A as a data swap. Add **C** later as a second tab (the
same device re-invented ninety years on), once pp. 204–205 are read.

The surviving cylinder at the NSA's National Cryptologic Museum (bought from a West Virginia antique dealer,
link to Jefferson "unproven" per NSA [O]; 35 of 40 disks with 42 characters, French, probably 19th c. [S]) is
**not** Jefferson's and its alphabets are not published. It is mentioned with a link only.

## 5. The app (proposal)

1. **The cylinder.** SVG in white wood: 36 numbered wheels on the spindle, a guide bar marking the line,
   six rows visible above and below. Each wheel turns by drag or arrow keys. The nut is screwed on to lock
   the order.
2. **The key.** Thread the wheels in the agreed order (drag, or type the order); show the count of orders
   beside Jefferson's "372 with 39 cyphers".
3. **Enciphering.** Type the message; the wheels turn one by one to spell it on the line (animated, as by
   hand); then choose any of the 25 other rows, or let chance choose. Copy the cipher. Figures as dotted
   letters.
4. **Deciphering.** Set the cipher; all 25 rows are shown; the user picks the one that reads. A score per
   row (letter frequencies of English) can be switched on, with a note on when it is ambiguous.
5. **How it can be broken.** With the wheels known and a few words of plaintext guessed (a crib), every
   position allows only the wheels whose shift from plain to cipher letter equals the common offset.
   A table of wheels × positions shrinks to the key. This is our illustration of the known-plaintext attack
   (Kahn; Friedman 1918); de Viaris's own method of 1893 is not read yet and is not claimed.
6. **Memory and state** in the manner of the loom: the device remembers nothing; the key is the order on
   the spindle, the state while working is the position in the block, the choice of row is the only chance.
7. **The source beside it:** Jefferson's text (PD) with the step it describes highlighted, and Patterson's
   verdict of 1802.

## 6. Tests

* Deciphering inverts enciphering for every offset and random keys and messages.
* No letter enciphers to itself; within a block the offset is the same on every wheel.
* Our 36 alphabets are permutations, no two alike, reproducible from the seed.
* 36! agrees with Jefferson's "372 with 39 cyphers".
* The crib attack recovers the wheel order of a sample message; the ambiguity count for short blocks matches
  a brute-force count.
* Figures round-trip through the dotted letters.

## 7. Licences and images

* Jefferson's text: PD; the Princeton editorial notes: link only.
* LoC manuscript scans: to be checked when read (LoC usually marks Jefferson papers as without known
  restrictions).
* Bazeries 1901: PD scan on Wikimedia Commons.
* NSA web images: probably US-government PD, unconfirmed; link only until checked.
* Monticello's photo is a modern 24-wheel replica: link only.
* Existing simulators (dCode, WCSU, UVA cs588, several unlicensed GitHub repos): not inspected; nothing is
  taken from them.

## 8. Open questions

1. What is LoC 128:22137 (the 30-column table), and does Weber 1979 print it?
2. Bazeries: the rule from motto to alphabet, pp. 204–205.
3. De Viaris 1893: his method (a partial scan exists at Lille).
4. Whether to show the NSA cylinder at all, given that it is not Jefferson's.

## 9. As built (2026-12-07)

The app in `../app/` follows §5 with these decisions:

* **Alphabets: option A.** `makeWheels(1802)`: 36 shuffles by a seeded generator (mulberry32), the plain
  alphabet and duplicates rejected. The seed can be changed in the key panel; both correspondents must use
  the same one.
* **Figures are not enciphered.** Jefferson writes them as dotted letters (the six vowels and the four
  liquids) but gives no assignment, and the dot is not on the wheels, so the reader would have to infer it.
  Figures are left out with a notice; his example is a preset with "the twenty second" written out.
* **The reader** is a letter-bigram model (add-one smoothing, log10) counted in the Project Gutenberg text of
  *Gulliver's Travels*, generated by `tools/gen-english.mjs`. The chart of panel 5 uses random passages of
  the Lagado chapter (part III, ch. V), 160 per length. It also picks Czech text written without accents.
* **Turning a wheel:** clicking a letter brings it to the set line; a wheel with the focus turns with the
  arrow keys. The mouse wheel is not captured, so the page scrolls over the cylinder.
* **The attack** (panel 6) takes the first cipher block and a guessed beginning (16 letters by default;
  with 12 letters two or three offsets sometimes survive). It counts the assignments of distinct wheels to
  the guessed places (capped at a million) and marks the true wheel among the candidates.
* **The source panel** gives Jefferson's text (public domain) and our Czech translation; the step being
  done is highlighted. The Princeton editorial notes are only cited.

## 10. Bazeries' cylinder (added 2026-12-07)

Read in the public-domain scan of *Les chiffres secrets dévoilés* (Paris 1901) on Wikimedia Commons
(PDF page = book page + 12) [O]:

* **Device** (pp. 252–253): a cylindrical body with a fixed disk bearing the "fourche indicatrice" and a
  knurled closing disk ("disque moleté") screwed on; 20 numbered "rondelles-alphabets" of 25 letters; a
  "baguette-arrêtoir" in a groove that catches notches inside the wheels. No W, because the Hughes and Baudot
  telegraphs have none: W is enciphered as VV. Presented in 1891 (Congrès de Marseille).
* **Alphabets** (pp. 204–205; p. 251: the cylinder "conserva les mêmes alphabets"): tables 1–6 by rule,
  7–20 from fourteen mottoes A–N. The rule from motto to alphabet is not stated. The figure on p. 252
  (order 1–20, line JE SUIS INDECHIFFRABLE, three lines above and below, a fourth half cut off) decides it:
  the motto's letters at first appearance, then the rest of the 25 in order; tables 3 and 5 put each pair of
  vowels before six consonants. All 140 visible cells of the seven whole lines follow except two, row −1
  wheel 16 (E printed, F by the rule: wheel J reads … N F R …) and row +3 wheel 7 (C printed, G by the rule:
  wheel A reads … U G V …, and the half line below continues with V). Both differ by one stroke and are taken
  as slips of the print. Table 2 is printed "voyelles de A à B", read as "A à Y".
* **Key** (p. 254): a word repeated to 20 letters, numbered by alphabetical rank, ties left to right;
  BATAILLON → 6.1.19.2.9.11.12.17.15.7.3.20.4.10.13.14.18.16.8.5. Key count (p. 250): 20!, "deux
  quintillions en chiffres ronds"; the 25 turnings of each wheel deliberately not counted.
* **Use** (pp. 255–257): twenty letters at a time on the line of the fork; any other line is the cipher, "au
  gré et au caprice du chiffreur"; a remainder of five or six letters, or a line with many number letters,
  is taken from the line just above or below the fork; deciphering finds the one line that makes words.
* **Convention** (pp. 257–259): a stop is its letter between two K (A . B , C ; D : E ' F ! G ? H - I new
  paragraph J brackets), a number its letters between two double K (digits 0–9 = A–J, L fraction bar, M
  "ième", N "er/°", O comma between figures, P "numéro", Q "et" between figures). All printed examples are
  tests.
* **De Viaris** (1893) is said by Bazeries (p. 251) to have found "en théorie" a formula of deciphering that
  failed on Lucas's cryptogram. De Viaris's book has not been read; the app claims nothing about his method.

As built: `app/bazeries.js` (tables, key, convention), `tools/gen-french.mjs` (bigrams of Verne's *Le tour du
monde*, encoded as on the cylinder; picks the true line of 20 letters in all trials, of 5 letters in 81 %),
a device switch in `app/app.js` with its own state per device and `#bazeries` in the URL, the drawing with
fork and knurled disk in `app/view.js`. Our additions are labelled: the threshold for "many number letters"
(a third of the line), and the attack panel (with these alphabets eight guessed letters leave a single
offset in 93 % of our trials).
