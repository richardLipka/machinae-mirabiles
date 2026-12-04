# The Arca musarithmica — structure and algorithm

Status: research note, rev. 2 (2026-12-02); §3 checked against the plate. Basis: Kircher, *Musurgia universalis* (Rome 1650), vol. II, book VIII
("Musurgia mirifica"); Cashner 2024 (JCMS 8/1); Bumgardner 2009 (Bridges); the source of Cashner's Haskell
program `andrewacashner/kircher` (read as documentation, see `sources.md` for its licence). Page references
"MU II" = *Musurgia universalis*, vol. II.

## 1. What the device is

A wooden box ("arca") holding sets of wooden rods ("pinakes", sing. *pinax*; Kircher also says *columnae*,
*tariffae*). The rods carry tables of digits (pitches) and of mensural note values (rhythms). A user with no
musical training follows Kircher's rules to set a text for four voices (Cantus, Altus, Tenor, Bassus). The
lid carries the tone table (*tabula tonorum*, engraved in *Iconismus XIV*, facing MU II p. 185); the front
carries the clef combinations and voice ranges.

It is not a machine in the mechanical sense: every step is done by hand. It is, however, a complete
symbolic encoding with explicit lookup rules — which is why it can be implemented as a program, and why it
is a good teaching example of a table-driven algorithm.

```
text ──► syllables + penult length ──► metre ──► pinax ──► column ──► (vperm, rperm) ──► tone table ──► pitches
                                                    ▲          ▲            ▲                ▲              │
                                                 style     line/syll.   free choice       tonus       ranges, ficta
                                                                       (Kircher: open)                     ▼
                                                                                                   4-voice score
```

## 2. Hierarchy of the data

| Level | Kircher's term | Count | Selected by |
|---|---|---|---|
| Style | *syntagma* | 3 (I simple, II florid, III rhetorical) | user's choice of style |
| Rod | *pinax* | S I: 12 rods (I, II, IIIa, IIIb, IV–XI); S II: 6; S III: — | poetic metre of the text |
| Column | *columna* | S I Pinax I–II: 5; other S I: 4; S II: 4 (Pinax 6: 3) | syllable count (prose) or position of the line in the strophe |
| Voice permutation (*vperm*) | numbered set of four digit rows | typically 10 per column | free choice (Kircher gives no rule) |
| Rhythm permutation (*rperm*) | row of note values | S I: per column and mensuration, 1–8; S II: one per vperm | free choice (S I); fixed (S II) |
| Tone | *tonus* | 12 | user ("mood", plus legality per pinax) |

### 2.1 Syntagma I — simple style (note-against-note, homorhythmic)

* A **vperm** is four rows of digits 1–8 (C, A, T, B), all of the same length = syllables in the phrase.
* A **rperm** is one row of note values shared by all four voices. Each column has rperms grouped by
  mensuration: duple (C / ¢), triple major (¢3, three semibreves) and triple minor (C3, three minims).
  Pinax IX has no triple-minor group. An rperm may begin with a rest, so it can be one value longer than
  the vperm; rests take no syllable.
* **Pinax I** (prose, long penultimate) and **Pinax II** (prose, short penultimate): five columns for 2, 3,
  4, 5, 6 syllables. Longer prose must be split into phrases of 2–6 syllables.
* **Pinax III–XI** (poetic metres): four columns, used in turn for lines 1–4 of a quatrain.

| Pinax | Metre (Cashner's names) | Syllables | Legal tones |
|---|---|---|---|
| I | prose, penult long | 2–6 | all except IV, V |
| II | prose, penult short | 2–6 | all except IV, V |
| IIIa | Adonium | 5 | all, especially II, VI |
| IIIb | Dactylicum | 6 | all, especially II, VI |
| IV | Iambicum Euripidaeum | 6 | I, II, III, IV, IX, X |
| V | Anacreonticum | 7 | I, II, III, IV, IX, X |
| VI | Iambicum Archilochicum | 8 | V, VI, VIII, XII |
| VII | (Iambicum) Enneasyllabicum | 9 | V, VI, VIII, X, XII |
| VIII | Decasyllabicum | 10 | V, VI, VII, VIII, XI, XII |
| IX | (Phaleucium) Hendecasyllabicum | 11 | I, II, III, IV, VII |
| X | Sapphicum (11+11+11+5) | 11 | I, II, III, IV, IX, X |
| XI | Dodecasyllabicum | 12 | V, VI, VII, VIII, XI, XII |

Checked on the scan (December 2026): the legal tones are printed at the head of each column (Pinax III and
IX: in the margin) and agree with this table. Each rod has 10 permutations per column, except **Pinax IX**
(9) and **Pinax V**, whose four strophe columns are each printed twice side by side (20 permutations,
twice the rhythm rows). Pinax IX has no C3 rows; the engine falls back to duple and says so.

### 2.2 Syntagma II — florid style (imitative, melismatic)

* Each column holds pairs (vperm, rperm) — **each voice has its own rhythm**, and voices may have more
  notes than the phrase has syllables (melismas) and rests (staggered entries).
* Duple mensuration only.
* Pinax 1 Adonic/Dactylic, 2 Iambic Euripidaean, 3 Anacreontic, 4 Iambic Archilochian, 5 nine/ten-syllable,
  6 hendecasyllabic/Sapphic (three columns: Sapphic strophe lines 1–3; Cashner cycles `line mod 3`).
* Pinax 4 uses a **second tone** for lines 3–4 of each quatrain (`toneB`).
* *Our reading of the print (pp. 103–121) confirms and sharpens this:* Pinax I–V have four columns of ten
  permutations, Pinax VI three. Pinax IV's column headers name two disjoint tone groups (Strophae I–II: V–VIII,
  XI, XII; III–IV: I–IV, IX, X), which is where the second tone comes from; the mockup sings a line in the main
  tone where its column allows it, otherwise in *Tonus B*. Pinax II prints no tone headers ("omnibus tonis
  commoda", p. 107). Pinax VI has no column for the Adonic fourth line; we take it from Pinax I. Note values go
  down to the semifusa (once, Pinax III). Details: `transcription/florid/README.md`.
* Kircher gives no rule for text underlay of melismas. Cashner puts the whole phrase under the first note.
  Our engine needs an explicit underlay policy (see architecture, open decision D4).

### 2.3 Syntagma III — rhetorical figures

Ornamented variants applied to simple counterpoint to depict words. Not implemented by Cashner or
Bumgardner; whether it can be automated is open. Out of scope for the first versions.

## 3. Pitch: from digits to notes

1. The digit (1–8) indexes the scale of the chosen tone; 1 and 8 are both the final (Kircher writes 8 when
   the line should be read an octave higher; implementations treat both as the same pitch class).
2. **Tone table** (12 tones; read from the lid of the ark, Iconismus XIV — agrees with Cashner's reading
   except for his ninth entry in tone XII):

| Tone | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | System |
|---|---|---|---|---|---|---|---|---|---|
| I | D | E | F | G | A | B♭ | C♯ | D | durus |
| II | G | A | B♭ | C | D | E♭ | F♯ | G | mollis |
| III | A | B | C | D | E | F | G♯ | A | durus |
| IV | A | B | C♯ | D | E | F | G | A | durus |
| V | B♭ | C | D | E | F | G | A | B♭ | mollis |
| VI | F | G | A | B♭ | C | D | E | F | mollis |
| VII | G | A | B | C | D | E | F♯ | G | durus |
| VIII | G | A | B | C | D | E | F♯ | G | durus |
| IX | D | E | F | G | A | B♭ | C♯ | D | mollis |
| X | A | B | C | D | E | F | G | A | durus |
| XI | C | D | E | F | G | A | B | C | durus |
| XII | F | G | A | B♭ | C | D | E | F | mollis |

   *Mollis* = one flat in the signature. Accidentals in the table that are not in the signature are
   *ficta* suggestions.
3. **Conflicting sources.** MU II p. 51 (*mensa tonographica*) disagrees with the engraving: tone IV there
   has an E final with B♭ and G♯, and tone VIII appears twice (C final, durus and mollis). The p. 51 table is
   also keyed by pitch name rather than digit, so it cannot be used as a lookup. Cashner, and the Puebla
   copyist before him, use the engraving (Cashner 2024, §3; Bohnert 2010, 65–77).
4. **Checked on the plate (e-rara 8404221):**
   * Tones VII and VIII really share one scale (G with F♯); the lid marks VII as *metabolicus*.
   * Tone V has E natural (Cashner's "should this be Fl?" — no).
   * Tone XII has eight degrees; Cashner's ninth entry is a slip.
   * Tone IX = tone I with a flat signature.
   * The lid also gives each tone its name and **affect**: I *Dorius* — pius, religiosus, modestus;
     II *Hypodorius* — laetus, vagabundus, impudicus, mollis; III *Phrygius* — lachrymosus, querulus, moestus;
     IV *Hypophrygius* — gemebundus, tristis, funeralis; V *Lydius* — heroicus, vagus, hilaris;
     VI *Hypolydius* — bellicus, incitatus, gloriosus; VII *Mixolydius* — subtristis, querulus, voluptuosus;
     VIII *Hypomixolydius* — hilaris, vagus, iucundus, amoenus; IX *Ionius* — timidus, tristis, fiducia plenus;
     X *Hypoionius* — mollis, amorosus, vanus; XI *Iasticus* — magnificus et maiestate plenus;
     XII *Hypoiasticus* — severus, vagus, vehemens. Plus rows for *mixtura tonorum*.
5. **Octave placement.** The *Scala musica* on the front of the ark gives the ranges: Cantus (C1) c4–f5,
   Altus (C3) f3–a4, Tenor (C4) d3–f4, Bassus (F4) f2–b3; and the transposed (*metabolicus*) set Cantus (G2)
   e4–g5, Altus (C2) a3–c5, Tenor (C3) f3–a4, Bassus (F3) a2–d4. Cashner's program uses wider ranges
   (Cantus a3–f5, Altus d3–b4, Tenor b2–g4, Bassus e2–c4). Kircher's specification of where to put each
   digit is **incomplete**:
   * Cashner builds every in-range path, rejects leaps larger than a sixth (except the octave) and picks the
     lowest score *ambitus + 2·Σ(leaps > 4th) + 10·Σ(degrees out of range)*.
   * Bumgardner picks an octave per voice from the "class 5" register columns and then keeps stepwise
     motion, letting the line stray slightly out of range.
6. **Musica ficta.** Kircher marks likely accidentals in the tone table but gives no complete rule set.
   Cashner's module applies rules to the bass first, then to the upper voices relative to the bass (cross
   relations, augmented fifths, some tritones), and favours the upper voice where they disagree. He calls
   it incomplete, especially for florid style.

7. **Consonance of the tables.** In simple style every sonority is a triad (root or sixth chord) or a
   prepared suspension resolving down by step (*syncopatio*, e.g. the cadential ii⁶₅). Applied to Pinax I
   and II, this test fails at exactly five places in the 1650 print — probable misprints, listed in
   `sources.md` §6 — and at none after emendation.

## 4. Rhythm

Mensural values: longa, brevis, semibrevis, minima, semiminima, fusa; dotted forms and rests of each.
Cashner's tempo mapping for MIDI (quarter-note bpm): duple 120, triple minor 180, triple major 320. Kircher
distinguishes a minim pulse (C) from a semibreve pulse (¢) within duple; Cashner does not, and we must decide
(open decision D5). Converting to MIDI needs a tick value per mensural unit and a proportion rule for
triple mensurations.

**Perfection (found in the transcription of Pinax I–XI, 2026-12-03).** The triple rows are printed in
mensural notation and must be read by its rules, not value by value:

* in ¢3 the breve, in C3 the semibreve is **perfect** (three of the next value) unless a neighbouring
  group of smaller values leaves one over. The print therefore writes plain `Br Br` or `Sb Sb` at
  cadences (Pinax I 6 syll. `Br Sb Br Sb Br Br`; Pinax V `Br Br Sb Br Sb Br BrD`); a final dot appears in
  some columns and not in others of the same row (Pinax V, XI), so it is not needed for the reading.
  Cashner's data write dots on both notes (`BrD BrD`), which is the same duration made explicit;
* a single smaller value left over **imperfects** the neighbouring breve — after it (*a parte post*,
  `Br Sb` = 3) or, if that breve is already imperfect or absent, before it (*a parte ante*, `Mn Sb` in C3);
* two left over before a breve **alter** the second (`SbR Sb Br Sb` = 1 + 2 + 2 + 1);
* dotted values and duple rows are taken as written.

The engine (`mensurate()` in `core.js`) applies these rules; with them every triple row of Pinax I–XI fills
whole perfections (a test checks this), once two misprinted rows are emended — Pinax X C3 row 1, a black
note for a white one in Stropha I–III, and Pinax XI Stropha I ¢3 row 0, a missing dot — and the final rest
of Pinax IIIa ¢3 row 1 is read as a semibreve rest. The Ratio panel lists the imperfect and
altered notes.

## 5. Text input

* The user must divide syllables and mark the long (stressed) syllables. Cashner's input format: hyphens
  between syllables, a backtick before a long syllable, one phrase per line, `<lg>` = strophe, and per
  section the attributes `textMeter`, `style`, `musicMeter`, `tone`, `toneB` (XML + DTD).
* Only two features of a phrase are used: the **syllable count** and the **length of the penultimate**.
* Kircher says nothing about poems that are not in quatrains, or about mixing metres. Cashner's web app
  sets all free text as prose (no metre detection).
* Possible help for the user: automatic syllabification for Latin (rule-based), Czech and English
  (hyphenation patterns), with manual correction; marking long syllables stays a user decision.

## 6. What Kircher leaves open (decisions for the implementation)

| # | Gap | Options |
|---|---|---|
| G1 | How to choose a vperm or rperm within a column | user picks (didactic mode) · seeded RNG (automatic mode) · both |
| G2 | Octave placement | literal Kircher (register table plus remedies) · Cashner's badness search · Bumgardner's stepwise rule — selectable, shown in the trace |
| G3 | Ficta | off · table suggestions only · rule set (documented, each rule switchable) |
| G4 | Florid underlay | whole phrase under first note (Cashner) · syllable per note where counts agree · rule from the scan — the mockup offers *syllabatim* (default) and *incipit*; Kircher's florid examples on pp. 105 and 122 print the text only as an incipit |
| G5 | Non-quatrain poetry, metre mixing | continue the column cycle · restart per strophe |
| G6 | Conflicting tone tables | engraving (default) · p. 51 as a comparison view only |
| G7 | Errors in Kircher's own tables | keep the original and add an errata layer with corrections that can be switched on and off |

## 7. Data volume (for transcription planning)

From Cashner's source: Syntagma I ≈ 14 900 digits + ≈ 1 600 note values; Syntagma II ≈ 8 800 digits +
≈ 9 200 note values. Typically 10 vperms per column. Independent transcription of Syntagma I is a few days of
careful work with a purpose-built entry tool; Syntagma II is about as large again.
