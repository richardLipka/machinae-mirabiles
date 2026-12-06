# The punched-card loom — design notes

Status: **built** as the fourth machine of the collection (`jacquard/app/`, id `jacquard`). This document
began as the design of a mockup; §5 records how the app grew out of it. Sources: [research.md](research.md).

## 1. Aims

* Show **what a card controls**, and nothing more: *for one pick, which warp ends are up*. A card holds no
  colour, no stitch and no shape. The figure comes from the sequence of cards, the harness tie and the
  colours of the warp and weft.
* Show **how** the four machines do it, as one mechanism whose parts change hands:

  | | Bouchon 1725 | Falcon 1728 | Vaucanson 1745 | Jacquard 1804 |
  |---|---|---|---|---|
  | Medium | paper band | chain of cards over a prism | perforated cylinder | endless chain over a prism |
  | Length | finite | endless (CNAM) | one turn of the cylinder | unbounded |
  | Rows of needles | 1 | 4 (Marin model) | 2 (Marin model) | 8 or 12 |
  | Pressing the medium | by hand (bar) | by hand (latched bar) | machine (carriage) | machine (batten) |
  | Selecting the threads | comb pulled down by a treadle → tail → simple | as Bouchon | griffe on top of the loom | griffe on top of the loom |
  | What lifts | the **solid** place | the **solid** place | the **hole** | the **hole** |
  | Drawboy | still needed for the draw | only advances the cards | gone | gone |
  | Shuttle and batten | weaver | weaver | cams (one crank) | weaver |

* Show the machine **as a formal object** beside its mechanism, driven by the same clock: a transducer, a
  cycle of states, a language of chains, and a validator that decides whether a chain weaves cloth.

## 2. The simplest visual form

One idea governs the layout: **one card = one row of the cloth = one row of the point paper**. A hole (or,
for Bouchon and Falcon, a solid place) is a lifted hook, and a lifted hook is a column of the cloth that shows
the warp colour.

### The toy machine

* **Eight hooks**, one column of eight needles.
* **A straight tie repeated four times**, so 32 warp ends. Each hook carries 4 ends.

With eight hooks the section through the head shows **every** needle and hook. This is the section of
Posselt Fig. I and Bell Fig. 16, reduced to one card column. Nothing is hidden behind anything else. The
400-hook card (8 × 50 + peg and lace holes) appears only as a reference drawing of the real layout.

### Panels (all linked: hovering a hook lights its needle, cords, ends and column)

| # | Panel | Shows | Status |
|---|---|---|---|
| 1 | **The head in section** | Medium on the left (band / card on a plate / cylinder / prism). Eight needles with springs, eight hooks, the griffe (or Bouchon's and Falcon's comb, pulled **down**), the bottom board, the neck cords and the comber board. Needles facing a solid place are pushed and carry their hooks with them | app |
| 2 | **The warp from above** | The 32 ends in plan, the harness fanning from 8 hooks, the mails, the shuttle and the batten, and the cloth growing at the fell. A lifted end is drawn *over* the shuttle and weft, a lowered one *under* them: exactly what the cloth shows | app |
| 3 | **Designing the pattern** | Presets with their source. A card editor (◂ ▸, holes to punch or plug, blank / copy / invert / plug all / remove) with its own cursor, so a card can be edited ahead of the loom. The point paper (rows = cards, columns = hooks) and the chain with ↺ or ⊣. The cloth as designed, the chain repeated as the loom weaves it (clickable), beside the cloth as woven. Errors are drawn on the cloth: a float longer than k as a blue line along the loose thread, a layer that lifts off tinted green; the verdict list below, the bound k above. Clicking a verdict moves the loom to its card | app |
| 4 | **What the card controls** | Card → hooks → ends → row of cloth, in words and numbers. Selection as a function of the card `c / c∘τ` (Bouchon and Falcon: `c / ¬c∘τ`), drawn as a one-state Mealy machine | app |
| 5 | **The cycle automaton** | Six phases on a ring (read → lift → pick → lower → beat-up → next card). Each phase is labelled with who does it in the chosen era (assistant / machine / weaver). Also the state vector (phase, card mod m, shuttle side) and the period | app |
| 6 | **The chain as a word** | `(c₁ … c_m)^ω` or `c₁ … c_m ⊣`, the grammar of the medium, and the class of each language. Beside it **Memory and the states of the machine**: three layers (selection without memory, the cycle automaton, the chain as the memory of the pattern), the state (phase, card, shuttle side), and capacity growing with the medium | app |
| 7 | **A real card** of 400 hooks (8 × 50 + peg holes), the first column being the current card; Bell's Fig. 12 and the woven portrait of 1839 as public-domain images, museum photographs linked | Scale and real layout | app |
| — | The drawloom (simple, lashes, drawboy) for comparison | What Bouchon replaced | not done |

### Controls

* **Weave**: run the cycle.
* **Phase ▸** and **Pick ▸▸**: step one phase or one whole pick.
* **◂ Card back**: the lower catch that turns the prism back to unpick a pick.
* **Cut off the cloth.**
* **Speed.**
* **Era tabs.**
* **Tie**: repeated (8 hooks × 4 = 32 ends) or point (28 ends).
* **Presets**, Barlow 1878 with page and figure: plain weave (ch. IV), twill 1/3 (p. 98), zigzag (p. 99),
  satinet (pp. 99–100), 8-end satin (p. 100) and diamonds on the point tie (p. 164), and three faulty
  chains:
  * all hooks up;
  * an end that never goes down;
  * a double cloth that falls apart.

## 3. The machine as a formal object

This analysis is our own: no source classifies the loom formally (research.md §5). The claims are checked in
`app/tests/weave.test.js`.

### 3.1 Objects

* **Card.** c ∈ Σ = {0,1}ⁿ, where n is the number of hooks (8 here; 400 or 600 on a real head).
* **Chain.** A word u = c₁ … c_m ∈ Σ⁺. The endless chain is read as the periodic ω-word u^ω. Bouchon's band
  is a finite word followed by an end marker ⊣.
* **Tie.** τ : {1 … W} → {1 … n} sends warp end e to its hook. As a matrix, T is n × W with exactly one 1 in
  each column.
* **Polarity.** π = identity for Vaucanson and Jacquard, π = ¬ for Bouchon and Falcon.
* **Cloth.** F[t][e] = π(c_t)[τ(e)], or F = π(C) · T: the point paper read through the harness. This is the
  shaft loom's drawdown (threading × tie-up × treadling) with tie-up and treadling folded into the cards.

### 3.2 Is it a deterministic finite automaton?

**Yes, but trivially, and it is the wrong kind.** The honest answer has three layers.

1. **Selection is memoryless.**
   * The shed of pick t depends on card t alone: s_t = π(c_t) ∘ τ.
   * The loom is a *letter-to-letter transducer*: a Mealy machine with **one state**, which is a morphism
     h : Σ → Γ with Γ = {0,1}^W.
   * It is not an acceptor. It has no accepting states and rejects no card that fits it. A blank card or a
     fully punched card is woven as willingly as any other.
2. **The mechanism has a small finite memory, but not of the pattern.**
   * Q = phase (6) × shuttle side (2), times the shuttle boxes if there are several wefts.
   * With the chain mounted, the chain position ℤ_m joins the state. The loom then becomes an *autonomous*
     DFA over the one-letter alphabet {treadle stroke}. Its run is purely periodic, with period
     6 · lcm(m, 2) strokes: an odd chain needs two passes before the shuttle is back on the same side.
3. **The weaver's backing catch** makes the reading head two-way on a cyclic, read-only tape. A two-way
   read-only finite automaton recognises nothing more than a one-way one (Rabin–Scott, Shepherdson 1959),
   so the class does not change.

All the memory of the pattern is on the cards, none in the machine. The loom computes nothing: McLean's
"the computation is not in the machine, but in the weave".

The **control-flow graph** of the "program" is a single cycle. No card can change which card comes next.
Lovelace's Note C asks exactly for that, the prism turning "backwards … at pleasure", and Babbage adds the
condition, "running up" (Bromley 1982). In this sense the loom sits at the bottom of the hierarchy:

* the loom: a straight-line program, a periodic tape;
* Lovelace's backing: loops;
* the Analytical Engine: loops and conditional branches, and Turing power with a finite store (Rojas
  2024).

### 3.3 The grammar of the medium (syntax)

```
Chain   → Card⁺                     (endless: the last card is laced to the first)
Card    → Peg Lace Body Lace Peg    (peg holes register the card on the prism pegs)
Body    → Col^c                     (400-hook head: c = 50 or 51; 600: rows of 12)
Col     → Cell^r                    (r = 8 or 12 needles high; toy: r = 8, c = 1)
Cell    → ● | ○
```

Every card has the same length, so Σ is a **finite** language. Σ⁺ is regular, and so is the language of
the machine's possible input. The variants by era:

| Medium | Language of the medium |
|---|---|
| Bouchon's band | Σ* ⊣ (finite; the loom stops at ⊣) |
| Falcon's and Jacquard's chain | Σ⁺, read as u^ω |
| Vaucanson's cylinder | Σ^{≤C}, read as u^ω. C is the number of rows round the cylinder, which is not known. The set of possible patterns is finite |

The syntax is enforced by the card cutter and the peg holes. A card that does not fit the needle board
cannot be laced.

### 3.4 Validity: does the chain weave cloth?

The loom weaves anything that fits, so validity is a property of the **chain**, checked before the cards
are cut. It is not checked by the machine. Three conditions with a bound k on the float (the longest
stretch of a thread without interlacing):

| Condition | Meaning | Class (fixed loom: n, τ fixed) | Check |
|---|---|---|---|
| **Weft float** | Every pick interlaces, and no weft passes over or under more than k ends. So a card that lifts every hook, or none, is invalid | A restriction of the alphabet: Σ_ok ⊂ Σ, decided card by card (in Σ_ok⁺) | A DFA with 2k + 1 states read along the card through τ (cyclic across the width) |
| **Warp float** | No end stays up or down for more than k successive picks | **Strictly locally testable**, SL_{k+1}: the forbidden factors are the windows of k + 1 cards in which some hook does not change | A sliding window of k + 1 cards. For the endless chain, the cyclic word u · c₁…c_k |
| **Hangs together** | No set of threads can be lifted off the rest (Grünbaum–Shephard; Clapham 1980) | Depends only on **the set** of cards that occur, not on their order or number. So it is 1-locally testable | Clapham: the over/under digraph of picks and ends must be strongly connected (Kosaraju, O(m·W)) |

All three are regular, so the language of valid chains, Σ_ok⁺ ∩ SL_{k+1} ∩ LT_1, is **regular** and
**locally testable**. Points to show the user:

* **The DFA exists, but nobody would draw it.** The warp-float automaton is a *product* of n small automata,
  one per hook, each with states 0¹ … 0ᵏ, 1¹ … 1ᵏ and a dead state ✗. That is 2k + 1 states per hook and
  (2k)ⁿ + 1 for the product: about 16.8 million for n = 8 and k = 4, and astronomically many for 400 hooks.
  Panel 6 therefore shows the n small automata running in parallel, not the product.
* **Order does not matter for holding together.** Fix the warp half W₁ of a liftable set. Every card must
  then either lower all ends outside W₁ (and may lie in the lifted part) or raise all ends inside W₁ (and may
  lie in the rest). With a fixed width there are finitely many choices of W₁, so the condition depends only
  on which cards occur. This is checked against shuffled chains in the tests.
* **Short floats do not make cloth.** The double cloth has floats of at most 3, yet it falls apart into two
  layers. Floats are local; holding together is global in the picture.
* **Polarity is the other face.** Bouchon's and Falcon's solid-lifts and Jacquard's hole-lifts give
  complementary cloths, the same fabric seen from the back. Floats and holding together are unchanged.
* **The two-dimensional view.**
  * The cloth is a binary picture. The float bounds make a local picture language with windows (k+1) × 1 and
    1 × (k+1). Holding together is a global (connectivity) property, so it is not local in two dimensions.
  * It collapses to a property of the set of cards only because the loom's width is fixed.
  * Griswold's "constrained patterns" are this in all but name. Giammarresi–Restivo give the theory.
* **Where context-freeness would come in.** A designer's grammar of *symmetric* chains of any length,
  {w wᴿ} (a vertical mirror), is context-free and not regular. The loom does not need it:
  * a horizontal mirror is wired into the hardware by the point tie;
  * a vertical mirror is cut into the cards;
  * a chain of fixed length is a finite object anyway.

### 3.5 Tested claims (`app/tests/`, 24 tests)

* A hole lifts exactly the ends tied to its hook. The point tie mirrors the design.
* The cloth is the point paper read through the tie.
* Plain weave, twill, satin and the diamond are valid. Each faulty preset fails for its own reason (weft,
  warp, falls apart).
* The double cloth splits into its two layers, the even hooks with every other pick.
* Clapham's strong-connectivity test agrees with brute force on all 512 cloths of 3 × 3.
* The per-hook float automaton and the sliding window of k + 1 cards agree on 300 random chains (strict
  locality).
* The loom's own state is periodic with period 6 · lcm(m, 2).
* Whether the endless cloth holds together is unchanged by shuffling or repeating cards.
* Polarity changes no verdict.
* `errorCells` puts each error on the cells it covers: a warp float down its end through every card, a weft
  float along its pick wrapping round the width, a loose layer as its picks and ends.
* Barlow's weaves have his proportions: the twill lifts 2 of 8 hooks, the satin 1 of 8 with step 3 and each
  hook once per repeat, the satinet 2 of 8.
* The machine (`machine.test.js`): the six phases in order; the shed is open from the lift to the beat-up;
  each pick weaves the row its card selects through either tie; Bouchon and Falcon weave the reverse face;
  Bouchon's band ends after its last card while the chains go round; the lower catch turns back one card
  and takes out its pick; the actors by era; every design names its source and only the faulty ones fail.
* `site.test.js`: the machine is listed in `machines.json` and every entry is complete.

## 4. Decisions

* **The polarity follows the sources.** Solid lifts for Bouchon and Falcon (CNAM catalogue, Bell p. 21);
  the hole lifts for Vaucanson and Jacquard. In the section the comb of the first two is drawn moving
  **down**, as the treadle pulls it.
* **Six phases, separated.** In the real head the motions overlap: the cylinder starts out as the griffe
  rises, and turns as it swings away (ICS p. 18). The order follows single lift, with the beat-up on a
  closed shed (Bell ch. II). The overlap is stated in the panel text.
* **Actors by era.**
  * Bouchon and Falcon: the assistant presses, works the comb treadle and advances the medium; the weaver
    picks and beats.
  * Vaucanson: everything is driven by cams from one crank.
  * Jacquard: the weaver's treadle drives the head; the weaver picks and beats.
* **The Marin caveat** is shown on the Bouchon and Falcon tabs.
* **How the machine is explained as an automaton.** The page does not argue about which kind of automaton
  the loom is not. It says which abstraction fits: selection without memory, a small cycle automaton, and
  the chain as the memory of the pattern, read like a program with the chain position as its counter. The
  formal classification (§3.2) stays in this document.
* **The editor has its own cursor.** Editing a card does not move the loom, so the cloth as designed and
  the cloth as woven can differ, and the user sees an edit reach the cloth when the loom gets to the card.
* **Validation is the designer's, not the machine's.** The panel says so. The loom would weave the faulty
  chains too.
* **Style.** A Lyon silk workshop: walnut, buff pasteboard cards, point paper with green rules, a crimson
  warp and a gold weft. Fonts are Cormorant Garamond and Inter, plus JetBrains Mono for the words of the
  language.

## 5. The app

| Module | Content |
|---|---|
| `weave.js` | The formal model of §3: ties, shed, cloth, runs, `validate`, Clapham's `liftableSet` (Kosaraju), the float automaton, the loom's state and period |
| `machine.js` | The toy loom: 8 hooks, the two ties, polarity by era, the six phases with their kinematics, pick, card back, rewind |
| `view.js` | The SVG panels: section, warp, Mealy transducer, cycle ring, the 400-hook card |
| `i18n.js` | cs/en texts, the explanation of one card, the verdicts, the table of language classes |
| `data/eras.js` | The four eras: medium, polarity, endless or finite, actors per phase, caveats, sources |
| `data/designs.js` | Barlow's designs with page and figure, and the faulty chains |
| `app.js` | State, rendering, play loop (0.7 s a phase at 1×), language switch, collection footer |

The mockup was removed once the app replaced it. Its toy point paper presets (2/2 twill, a long float) gave
way to Barlow's printed designs, so that every good preset has a period source.

### Not done

* **More wefts.** Several shuttles and the shuttle boxes driven by the reserve hooks. The weft colour then
  becomes part of the letter, and the shuttle-side state grows to one bit per shuttle.
* **The drawloom** (the simple, the lashes and the drawboy) as a "before" view, to make plain what Bouchon
  automated.
* **16 hooks** (two needle columns), which would make the point tie visible in the head as well.
* **The cloth woven from a 400-hook card** at full density; the card is shown only as a drawing.

## 6. Open questions

* The dimensions of the cards and the needle counts of the 18th-century machines are unknown
  (research.md §7). The toy's 8 needles must not be presented as historical.
