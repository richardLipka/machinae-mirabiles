// Jevons's own worked examples on the machine. `premises` are played in order; `names` are our own
// illustration of the letters (Jevons uses bare letters in the 1870 paper), marked as such in the page.
// `expect` is the face after the premises, as Jevons gives it.

export const EXAMPLES = [
  {
    id: "syllogism",
    title: { cs: "Sylogismus: A je B, B je C", en: "Syllogism: A is B, B is C" },
    src: "Phil. Trans. 1870, §§40–43, p. 511; Principles of Science 1874, p. 125",
    page: "https://archive.org/details/philtrans01714956/page/n14/mode/1up",
    premises: ["A = AB", "B = BC"],
    names: { cs: ["železo", "kov", "prvek", ""], en: ["iron", "metal", "element", ""] },
    expect: ["ABCD", "ABCd", "aBCD", "aBCd", "abCD", "abCd", "abcD", "abcd"],
    note: {
      cs: "Dotaz klávesou A (podmět) nechá ABCD, ABCd: A je B i C. Dotaz c nechá abcD, abcd: co není C, není ani A, ani B.",
      en: "A query with the subject key A leaves ABCD, ABCd: A is both B and C. A query c leaves abcD, abcd: what is not C is neither A nor B.",
    },
  },
  {
    id: "sorites",
    title: { cs: "Sorites: A je B, B je C, C je D", en: "Sorites: A is B, B is C, C is D" },
    src: "Phil. Trans. 1870, §44, p. 512",
    page: "https://archive.org/details/philtrans01714956/page/n15/mode/1up",
    premises: ["A = AB", "B = BC", "C = CD"],
    names: { cs: ["železo", "kov", "prvek", "látka"], en: ["iron", "metal", "element", "substance"] },
    expect: ["ABCD", "aBCD", "abCD", "abcD", "abcd"],
    note: { cs: "Řetěz závěrů: A = ABCD.", en: "A chain of conclusions: A = ABCD." },
  },
  {
    id: "disj-pred",
    title: { cs: "Disjunktivní přísudek: A = AB ·|· AC", en: "Disjunctive predicate: A = AB ·|· AC" },
    src: "Principles of Science 1877, p. 110",
    page: "https://archive.org/details/ajn1869.0001.001.umich.edu/page/n153/mode/1up",
    premises: ["A = AB ·|· AC"],
    names: { cs: ["", "", "", ""], en: ["", "", "", ""] },
    expect: ["ABCD", "ABCd", "ABcD", "ABcd", "AbCD", "AbCd", "aBCD", "aBCd", "aBcD", "aBcd", "abCD", "abCd", "abcD", "abcd"],
    note: {
      cs: "Klávesa Or na straně přísudku odloží kombinace, které už vyhověly první možnosti, a vrátí ty ostatní k další volbě.",
      en: "The Or key on the predicate side parks the combinations that have satisfied the first alternative and gives the others a new chance.",
    },
  },
  {
    id: "disj-subj",
    title: { cs: "Disjunktivní podmět: B ·|· C = BD ·|· CD", en: "Disjunctive subject: B ·|· C = BD ·|· CD" },
    src: "Principles of Science 1877, p. 110",
    page: "https://archive.org/details/ajn1869.0001.001.umich.edu/page/n153/mode/1up",
    premises: ["A = AB ·|· AC", "B ·|· C = BD ·|· CD"],
    names: { cs: ["", "", "", ""], en: ["", "", "", ""] },
    expect: ["ABCD", "ABcD", "AbCD", "aBCD", "aBcD", "abCD", "abcD", "abcd"],
    note: { cs: "Závěr: A je vždy D; co není D, není A, B ani C.", en: "Conclusion: A is always D; what is not D is not A, B or C." },
  },
  {
    id: "identity",
    title: { cs: "Totožnost: A = B, B = C, C = D", en: "Identity: A = B, B = C, C = D" },
    src: "Phil. Trans. 1870, §50, p. 515; Principles of Science 1877, p. 111",
    page: "https://archive.org/details/philtrans01714956/page/n18/mode/1up",
    premises: ["A = B", "B = C", "C = D"],
    names: { cs: ["", "", "", ""], en: ["", "", "", ""] },
    expect: ["ABCD", "abcd"],
    note: {
      cs: "Stroj čte premisu jen jedním směrem (podmět je přísudek), proto se rovnost hraje dvakrát: jak stojí a obráceně. Šest propozic nechá jen ABCD a abcd.",
      en: "The machine reads a premise one way only (subject is predicate), so an identity is played twice, as it stands and converted. Six propositions leave only ABCD and abcd.",
    },
  },
  {
    id: "contradiction",
    title: { cs: "Spor: A je B, A není B", en: "Contradiction: A is B, A is not B" },
    src: "Principles of Science 1874, p. 128; 1877, p. 111",
    page: "https://archive.org/details/ajn1869.0001.001.umich.edu/page/n154/mode/1up",
    premises: ["A = AB", "A = Ab"],
    names: { cs: ["", "", "", ""], en: ["", "", "", ""] },
    expect: ["aBCD", "aBCd", "aBcD", "aBcd", "abCD", "abCd", "abcD", "abcd"],
    note: {
      cs: "Písmeno A zmizí z celého čela: premisy si odporují (A by neexistovalo). Zápor se zadává malými písmeny: „A není B“ = A = Ab.",
      en: "The letter A disappears from the whole face: the premises contradict each other (A could not exist). A negative is entered with small letters: “A is not B” = A = Ab.",
    },
  },
  {
    id: "boole",
    title: { cs: "Booleova úloha (Laws of Thought, s. 118)", en: "Boole's problem (Laws of Thought, p. 118)" },
    src: "Phil. Trans. 1870, §51, pp. 515–516",
    page: "https://archive.org/details/philtrans01714956/page/n18/mode/1up",
    premises: ["AB is Cd ·|· cD", "BC is AD ·|· ad", "ab = cd"],
    names: { cs: ["", "", "", ""], en: ["", "", "", ""] },
    expect: ["ABcD", "AbCD", "AbCd", "AbcD", "aBCd", "aBcD", "abcd"],
    note: {
      cs: "Jevons hraje první dvě premisy jedním směrem („is“), třetí jako rovnost oběma směry. Dotaz A pak dává Booleův závěr; dotaz b, C nechá AbCD, AbCd.",
      en: "Jevons plays the first two premises one way (“is”) and the third as an identity both ways. A query A then gives Boole's conclusion; a query b, C leaves AbCD, AbCd.",
    },
  },
];
