// The six drums of the Eureka and the words on them. Each drum holds the words for one place in the verse;
// the grammar and quantity of every place are P. A. Nuttall's analysis (Athenæum, 28 June 1845, p. 638).
// The words are those of the thirteen verses printed in 1845 (data/verses.js), the only public-domain record:
// the surviving machine holds more (15–20 per drum), but its full lists are only in copyrighted modern work.
// Syllables are ours, divided as for scansion; glosses are ours, word for word.
//
// flag: "quantity"  the natural quantity does not fit the place (Hodgson saw "errors in quantity", 1845)
//       "form"      not a classical Latin word or form
//       "slot"      the right metre but not the grammar Nuttall describes for the place

export const SLOTS = [
  {
    id: 1, foot: [1, 0, 0],
    role: { cs: "přídavné jméno, stř. rod množ. č.", en: "adjective, neuter plural" },
    metre: { cs: "daktyl", en: "dactyl" },
    words: [
      { w: "horrida", syl: ["hor", "ri", "da"], cs: "hrozná", en: "dreadful" },
      { w: "sontia", syl: ["son", "ti", "a"], cs: "vinná", en: "guilty" },
      { w: "bellica", syl: ["bel", "li", "ca"], cs: "válečná", en: "warlike" },
      { w: "aspera", syl: ["as", "pe", "ra"], cs: "drsná", en: "harsh" },
      { w: "effera", syl: ["ef", "fe", "ra"], cs: "divoká", en: "savage" },
      { w: "barbara", syl: ["bar", "ba", "ra"], cs: "barbarská", en: "barbarous" },
      { w: "trucida", syl: ["tru", "ci", "da"], cs: "„vražedná“", en: "“murderous”", flag: ["form", "quantity"],
        note: { cs: "Takové přídavné jméno latina nemá (je jen sloveso trucīdo); první slabika je navíc krátká.",
          en: "Latin has no such adjective (only the verb trucīdo), and its first syllable is short." } },
      { w: "lurida", syl: ["lu", "ri", "da"], cs: "sinalá", en: "lurid" },
      { w: "impia", syl: ["im", "pi", "a"], cs: "bezbožná", en: "impious" },
    ],
  },
  {
    id: 2, foot: [1, 0],
    role: { cs: "podstatné jméno, stř. rod množ. č., začíná souhláskou", en: "noun, neuter plural, beginning with a consonant" },
    metre: { cs: "trochej", en: "trochee" },
    words: [
      { w: "sponsa", syl: ["spon", "sa"], cs: "sliby", en: "pledges" },
      { w: "tela", syl: ["te", "la"], cs: "střely", en: "missiles" },
      { w: "vota", syl: ["vo", "ta"], cs: "přísahy", en: "vows" },
      { w: "pila", syl: ["pi", "la"], cs: "oštěpy", en: "javelins" },
      { w: "castra", syl: ["cas", "tra"], cs: "tábor", en: "camp" },
      { w: "regna", syl: ["reg", "na"], cs: "říše", en: "kingdoms" },
      { w: "fræna", syl: ["fræ", "na"], cs: "uzdy", en: "bridles" },
      { w: "verba", syl: ["ver", "ba"], cs: "slova", en: "words" },
      { w: "facta", syl: ["fac", "ta"], cs: "činy", en: "deeds" },
      { w: "sacra", syl: ["sa", "cra"], cs: "obřady", en: "rites",
        note: { cs: "Slabika sa- před cr je obojetná (muta cum liquida), v básni smí být dlouhá.",
          en: "The syllable sa- before cr is common (muta cum liquida) and may be long in verse." } },
    ],
  },
  {
    id: 3, foot: [0, 1],
    role: { cs: "slovo příslovečného významu", en: "a word of adverbial meaning" },
    metre: { cs: "jamb", en: "iamb" },
    words: [
      { w: "reis", syl: ["re", "is"], cs: "obžalovaným", en: "to the accused" },
      { w: "bonis", syl: ["bo", "nis"], cs: "dobrým", en: "to the good" },
      { w: "modis", syl: ["mo", "dis"], cs: "způsoby", en: "in ways" },
      { w: "patet", syl: ["pa", "tet"], cs: "je zjevné", en: "lies open", flag: ["slot"],
        note: { cs: "Sloveso, ne příslovce; -tet je dlouhá jen pozicí před souhláskou slovesa.",
          en: "A verb, not an adverb; -tet is long only by position before the verb’s consonant." } },
      { w: "fere", syl: ["fe", "re"], cs: "téměř", en: "almost" },
      { w: "quidem", syl: ["qui", "dem"], cs: "jistě", en: "indeed" },
      { w: "cito", syl: ["ci", "to"], cs: "rychle", en: "quickly" },
      { w: "malis", syl: ["ma", "lis"], cs: "zlým", en: "to the wicked" },
      { w: "domi", syl: ["do", "mi"], cs: "doma", en: "at home" },
      { w: "focis", syl: ["fo", "cis"], cs: "u krbů", en: "at the hearths" },
    ],
  },
  {
    id: 4, foot: [1, 1, 1],
    role: { cs: "sloveso, 3. os. množ. č.", en: "verb, third person plural" },
    metre: { cs: "molossus (tři dlouhé)", en: "molossus (three longs)" },
    words: [
      { w: "promittunt", syl: ["pro", "mit", "tunt"], cs: "slibují", en: "promise" },
      { w: "causabunt", syl: ["cau", "sa", "bunt"], cs: "„způsobí“", en: "“will cause”", flag: ["form"],
        note: { cs: "Sloveso causor je deponens; klasický tvar by byl causabuntur.",
          en: "The verb causor is deponent; the classical form would be causabuntur." } },
      { w: "promulgant", syl: ["pro", "mul", "gant"], cs: "vyhlašují", en: "proclaim" },
      { w: "depromunt", syl: ["de", "pro", "munt"], cs: "vynášejí", en: "bring forth" },
      { w: "confirmant", syl: ["con", "fir", "mant"], cs: "potvrzují", en: "confirm" },
      { w: "præmonstrant", syl: ["præ", "mon", "strant"], cs: "předvádějí", en: "foreshow" },
      { w: "progignunt", syl: ["pro", "gig", "nunt"], cs: "plodí", en: "beget" },
      { w: "prositant", syl: ["pro", "si", "tant"], cs: "(nejasné)", en: "(unclear)", flag: ["form", "quantity"],
        note: { cs: "Klasické sloveso prosito neexistuje a prostřední slabika by byla krátká.",
          en: "There is no classical verb prosito, and its middle syllable would be short." } },
      { w: "conquirunt", syl: ["con", "qui", "runt"], cs: "vyhledávají", en: "seek out" },
      { w: "corradunt", syl: ["cor", "ra", "dunt"], cs: "shrabují", en: "scrape together" },
      { w: "prænarrant", syl: ["præ", "nar", "rant"], cs: "předpovídají", en: "foretell" },
    ],
  },
  {
    id: 5, foot: [1, 0, 0],
    role: { cs: "podstatné jméno, stř. rod množ. č.", en: "noun, neuter plural" },
    metre: { cs: "daktyl", en: "dactyl" },
    words: [
      { w: "tempora", syl: ["tem", "po", "ra"], cs: "časy", en: "times" },
      { w: "agmina", syl: ["ag", "mi", "na"], cs: "šiky", en: "columns" },
      { w: "crimina", syl: ["cri", "mi", "na"], cs: "zločiny", en: "crimes" },
      { w: "prælia", syl: ["præ", "li", "a"], cs: "bitvy", en: "battles" },
      { w: "vincula", syl: ["vin", "cu", "la"], cs: "pouta", en: "chains" },
      { w: "nubila", syl: ["nu", "bi", "la"], cs: "mračna", en: "clouds" },
      { w: "jurgia", syl: ["jur", "gi", "a"], cs: "hádky", en: "quarrels" },
      { w: "somnia", syl: ["som", "ni", "a"], cs: "sny", en: "dreams" },
      { w: "opera", syl: ["o", "pe", "ra"], cs: "díla", en: "works", flag: ["quantity"],
        note: { cs: "Ŏpĕră má všechny tři slabiky krátké, takže daktyl nevznikne.",
          en: "Ŏpĕră has three short syllables, so it does not make a dactyl." } },
      { w: "fulgura", syl: ["ful", "gu", "ra"], cs: "blesky", en: "lightnings" },
    ],
  },
  {
    id: 6, foot: [1, 1],
    role: { cs: "přídavné jméno, stř. rod množ. č.", en: "adjective, neuter plural" },
    metre: { cs: "spondej (poslední slabika obojetná)", en: "spondee (last syllable anceps)" },
    words: [
      { w: "densa", syl: ["den", "sa"], cs: "hustá", en: "dense" },
      { w: "crebra", syl: ["cre", "bra"], cs: "častá", en: "frequent" },
      { w: "fusca", syl: ["fus", "ca"], cs: "temná", en: "dark" },
      { w: "quædam", syl: ["quæ", "dam"], cs: "jakási", en: "certain" },
      { w: "nequam", syl: ["ne", "quam"], cs: "ničemná", en: "worthless" },
      { w: "dura", syl: ["du", "ra"], cs: "tvrdá", en: "hard" },
      { w: "cara", syl: ["ca", "ra"], cs: "drahá", en: "dear" },
      { w: "mœsta", syl: ["mœs", "ta"], cs: "smutná", en: "sad" },
      { w: "dira", syl: ["di", "ra"], cs: "strašná", en: "dire" },
      { w: "mira", syl: ["mi", "ra"], cs: "podivuhodná", en: "wondrous" },
    ],
  },
];

// The six feet of the hexameter as printed in 1845 (D D S S D S) and how the words fill them:
// word 1 = foot 1; word 2 + first syllable of word 3 = foot 2; last syllable of word 3 + first of word 4 =
// foot 3; the rest of word 4 = foot 4; word 5 = foot 5; word 6 = foot 6.
export const FEET = ["D", "D", "S", "S", "D", "S"];
