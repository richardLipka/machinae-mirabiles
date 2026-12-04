// The six drums of the Eureka and the words on them, in the order of the drums' rows.
//
// The words are those of the surviving machine as listed by D. W. Blandford (Greece & Rome 10, 1963) and
// printed again by P. Sharples (IEEE Annals 45, 2023, Table 1). Single words are facts and are taken over;
// the syllable division, the glosses and the notes are ours. Where the modern list and the verses printed in
// 1845 (data/verses.js) disagree, the reading chosen and the reason are in `note`; `alt` lists the spellings
// under which a drum word appears in the 1845 print. The grammar and quantity of every place are P. A.
// Nuttall's analysis (Athenæum, 28 June 1845, p. 638).
//
// flag: "quantity"  the natural quantity does not fit the place (Hodgson saw "errors in quantity", 1845)
//       "form"      not a classical Latin word or form
//       "slot"      the right metre but not the grammar Nuttall describes for the place

const N = (cs, en) => ({ cs, en });

export const SLOTS = [
  {
    id: 1, foot: [1, 0, 0],
    role: N("přídavné jméno, stř. rod množ. č.", "adjective, neuter plural"),
    metre: N("daktyl", "dactyl"),
    words: [
      { w: "fervida", syl: ["fer", "vi", "da"], cs: "žhavá", en: "fiery" },
      { w: "trucida", syl: ["tru", "ci", "da"], cs: "„vražedná“", en: "“murderous”", flag: ["form", "quantity"],
        note: N("Takové přídavné jméno latina nemá (je jen sloveso trucīdo); první slabika je navíc krátká.",
          "Latin has no such adjective (only the verb trucīdo), and its first syllable is short.") },
      { w: "invida", syl: ["in", "vi", "da"], cs: "závistivá", en: "envious" },
      { w: "martia", syl: ["mar", "ti", "a"], cs: "válečná", en: "martial" },
      { w: "turpia", syl: ["tur", "pi", "a"], cs: "hanebná", en: "shameful" },
      { w: "lurida", syl: ["lu", "ri", "da"], cs: "sinalá", en: "lurid" },
      { w: "pessima", syl: ["pes", "si", "ma"], cs: "nejhorší", en: "worst" },
      { w: "aspera", syl: ["as", "pe", "ra"], cs: "drsná", en: "harsh" },
      { w: "ignea", syl: ["ig", "ne", "a"], cs: "ohnivá", en: "fiery" },
      { w: "altera", syl: ["al", "te", "ra"], cs: "jiná", en: "other" },
      { w: "barbara", syl: ["bar", "ba", "ra"], cs: "barbarská", en: "barbarous" },
      { w: "impia", syl: ["im", "pi", "a"], cs: "bezbožná", en: "impious" },
      { w: "horrida", syl: ["hor", "ri", "da"], cs: "hrozná", en: "dreadful" },
      { w: "sontia", syl: ["son", "ti", "a"], cs: "vinná", en: "guilty" },
      { w: "bellica", syl: ["bel", "li", "ca"], cs: "válečná", en: "warlike" },
    ],
  },
  {
    id: 2, foot: [1, 0],
    role: N("podstatné jméno, stř. rod množ. č., začíná souhláskou", "noun, neuter plural, beginning with a consonant"),
    metre: N("trochej", "trochee"),
    words: [
      { w: "tela", syl: ["te", "la"], cs: "střely", en: "missiles" },
      { w: "vota", syl: ["vo", "ta"], cs: "přísahy", en: "vows",
        note: N("Blandford a Sharples tisknou NOTA; tisk z roku 1845 má dvakrát „vota“ a seznam z Exeteru (2015) má VOTA. Bereme vota.",
          "Blandford and Sharples print NOTA; the 1845 print has “vota” twice and the Exeter list (2015) has VOTA. We read vota.") },
      { w: "castra", syl: ["cas", "tra"], cs: "tábory", en: "camps" },
      { w: "signa", syl: ["sig", "na"], cs: "korouhve", en: "standards" },
      { w: "regna", syl: ["reg", "na"], cs: "říše", en: "kingdoms" },
      { w: "jura", syl: ["ju", "ra"], cs: "práva", en: "laws" },
      { w: "facta", syl: ["fac", "ta"], cs: "činy", en: "deeds" },
      { w: "templa", syl: ["tem", "pla"], cs: "chrámy", en: "temples" },
      { w: "ferra", syl: ["fer", "ra"], cs: "meče", en: "swords", flag: ["form"],
        note: N("Množné číslo od ferrum („železo, meč“) je pozdní a vzácné.", "The plural of ferrum (“iron, sword”) is late and rare.") },
      { w: "damna", syl: ["dam", "na"], cs: "škody", en: "losses" },
      { w: "verba", syl: ["ver", "ba"], cs: "slova", en: "words" },
      { w: "frœna", syl: ["frœ", "na"], cs: "uzdy", en: "bridles", alt: ["fræna"],
        note: N("Na bubnu FRŒNA (Blandford), r. 1845 otištěno „fræna“; obojí je dobový pravopis slova frēna.",
          "FRŒNA on the drum (Blandford), printed “fræna” in 1845; both are period spellings of frēna.") },
      { w: "vincla", syl: ["vin", "cla"], cs: "pouta", en: "chains" },
      { w: "sacra", syl: ["sa", "cra"], cs: "obřady", en: "rites",
        note: N("Slabika sa- před cr je obojetná (muta cum liquida), v básni smí být dlouhá.",
          "The syllable sa- before cr is common (muta cum liquida) and may be long in verse.") },
      { w: "pila", syl: ["pi", "la"], cs: "oštěpy", en: "javelins" },
      { w: "sponsa", syl: ["spon", "sa"], cs: "sliby", en: "pledges" },
    ],
  },
  {
    id: 3, foot: [0, 1],
    role: N("slovo příslovečného významu", "a word of adverbial meaning"),
    metre: N("jamb", "iamb"),
    words: [
      { w: "foris", syl: ["fo", "ris"], cs: "venku", en: "abroad" },
      { w: "suis", syl: ["su", "is"], cs: "svým", en: "to their own" },
      { w: "sequa", syl: ["se", "qua"], cs: "(nejasné)", en: "(unclear)", flag: ["form"],
        note: N("Latinské slovo sequa neexistuje; snad zkomolené sequi nebo secus.", "There is no Latin word sequa; perhaps a corruption of sequi or secus.") },
      { w: "puto", syl: ["pu", "to"], cs: "myslím", en: "I think", flag: ["slot"],
        note: N("Sloveso v 1. osobě, ne příslovce; metricky (pŭtō) sedí.", "A verb in the first person, not an adverb; the metre (pŭtō) fits.") },
      { w: "feris", syl: ["fe", "ris"], cs: "divým", en: "to the wild" },
      { w: "patet", syl: ["pa", "tet"], cs: "je zjevné", en: "lies open", flag: ["slot"],
        note: N("Sloveso, ne příslovce; -tet je dlouhá jen pozicí před souhláskou slovesa.",
          "A verb, not an adverb; -tet is long only by position before the verb’s consonant.") },
      { w: "fere", syl: ["fe", "re"], cs: "téměř", en: "almost" },
      { w: "reis", syl: ["re", "is"], cs: "obžalovaným", en: "to the accused" },
      { w: "bonis", syl: ["bo", "nis"], cs: "dobrým", en: "to the good" },
      { w: "modis", syl: ["mo", "dis"], cs: "způsoby", en: "in ways" },
      { w: "palam", syl: ["pa", "lam"], cs: "veřejně", en: "openly" },
      { w: "domi", syl: ["do", "mi"], cs: "doma", en: "at home" },
      { w: "quidem", syl: ["qui", "dem"], cs: "jistě", en: "indeed" },
      { w: "focis", syl: ["fo", "cis"], cs: "u krbů", en: "at the hearths",
        note: N("Blandford a Sharples mají na tomto bubnu dvakrát FORIS; Nuttall r. 1845 otiskl verš s „focis“. Druhé FORIS je tedy nejspíš FOCIS a buben má 17 různých slov.",
          "Blandford and Sharples list FORIS twice on this drum; Nuttall printed a verse with “focis” in 1845. The second FORIS is most likely FOCIS, so the drum holds 17 different words.") },
      { w: "malis", syl: ["ma", "lis"], cs: "zlým", en: "to the wicked" },
      { w: "cito", syl: ["ci", "to"], cs: "rychle", en: "quickly" },
      { w: "tuis", syl: ["tu", "is"], cs: "tvým", en: "to yours" },
    ],
  },
  {
    id: 4, foot: [1, 1, 1],
    role: N("sloveso, 3. os. množ. č.", "verb, third person plural"),
    metre: N("molossus (tři dlouhé)", "molossus (three longs)"),
    words: [
      { w: "promulgant", syl: ["pro", "mul", "gant"], cs: "vyhlašují", en: "proclaim" },
      { w: "depromunt", syl: ["de", "pro", "munt"], cs: "vynášejí", en: "bring forth" },
      { w: "portendunt", syl: ["por", "ten", "dunt"], cs: "věští", en: "portend" },
      { w: "confirmant", syl: ["con", "fir", "mant"], cs: "potvrzují", en: "confirm" },
      { w: "præmonstrant", syl: ["præ", "mon", "strant"], cs: "předvádějí", en: "foreshow" },
      { w: "conjungunt", syl: ["con", "jun", "gunt"], cs: "spojují", en: "join",
        note: N("Blandford a Sharples tisknou CONJUGUNT, které latinsky neexistuje; čteme conjungunt.",
          "Blandford and Sharples print CONJUGUNT, which is not Latin; we read conjungunt.") },
      { w: "progignunt", syl: ["pro", "gig", "nunt"], cs: "plodí", en: "beget" },
      { w: "decidunt", syl: ["de", "ci", "dunt"], cs: "padají", en: "fall away", flag: ["quantity"],
        note: N("Dēcĭdunt („padají“) má prostřední slabiku krátkou; dlouhou má jen dēcīdunt („odsekávají“).",
          "Dēcĭdunt (“fall away”) has a short middle syllable; only dēcīdunt (“cut off”) has it long.") },
      { w: "proritant", syl: ["pro", "ri", "tant"], cs: "dráždí", en: "provoke", alt: ["prositant"],
        note: N("Na bubnu PRORITANT (Blandford), r. 1845 otištěno „prositant“, které latinsky neexistuje: R a S se v tisku zaměnily.",
          "PRORITANT on the drum (Blandford), printed “prositant” in 1845, which is not Latin: R and S were confused in print.") },
      { w: "prænarrant", syl: ["præ", "nar", "rant"], cs: "předpovídají", en: "foretell" },
      { w: "producunt", syl: ["pro", "du", "cunt"], cs: "vyvádějí", en: "lead forth" },
      { w: "declarant", syl: ["de", "cla", "rant"], cs: "oznamují", en: "declare" },
      { w: "conquirunt", syl: ["con", "qui", "runt"], cs: "vyhledávají", en: "seek out" },
      { w: "monstrabunt", syl: ["mon", "stra", "bunt"], cs: "ukážou", en: "will show" },
      { w: "profundunt", syl: ["pro", "fun", "dunt"], cs: "vylévají", en: "pour out" },
      { w: "corradunt", syl: ["cor", "ra", "dunt"], cs: "shrabují", en: "scrape together" },
      { w: "promittunt", syl: ["pro", "mit", "tunt"], cs: "slibují", en: "promise" },
      { w: "causabunt", syl: ["cau", "sa", "bunt"], cs: "„způsobí“", en: "“will cause”", flag: ["form"],
        note: N("Blandford a Sharples tisknou CASUABUNT, r. 1845 otištěno „causabunt“. Sloveso causor je ale deponens; klasicky causabuntur.",
          "Blandford and Sharples print CASUABUNT, the 1845 print “causabunt”. But causor is deponent; classically causabuntur.") },
    ],
  },
  {
    id: 5, foot: [1, 0, 0],
    role: N("podstatné jméno, stř. rod množ. č.", "noun, neuter plural"),
    metre: N("daktyl", "dactyl"),
    words: [
      { w: "vulnera", syl: ["vul", "ne", "ra"], cs: "rány", en: "wounds" },
      { w: "nomina", syl: ["no", "mi", "na"], cs: "jména", en: "names" },
      { w: "munera", syl: ["mu", "ne", "ra"], cs: "dary", en: "gifts" },
      { w: "tristia", syl: ["tris", "ti", "a"], cs: "strasti", en: "sorrows" },
      { w: "tempora", syl: ["tem", "po", "ra"], cs: "časy", en: "times" },
      { w: "agmina", syl: ["ag", "mi", "na"], cs: "šiky", en: "columns" },
      { w: "crimina", syl: ["cri", "mi", "na"], cs: "zločiny", en: "crimes" },
      { w: "lumina", syl: ["lu", "mi", "na"], cs: "světla", en: "lights" },
      { w: "prœlia", syl: ["prœ", "li", "a"], cs: "bitvy", en: "battles", alt: ["prælia", "prelia"],
        note: N("Blandford a Sharples tisknou PRELIA, Clark sám píše PRŒLIA a r. 1845 otištěno „prælia“; řídíme se Clarkem.",
          "Blandford and Sharples print PRELIA, Clark himself writes PRŒLIA and the 1845 print has “prælia”; we follow Clark.") },
      { w: "carmina", syl: ["car", "mi", "na"], cs: "písně", en: "songs" },
      { w: "vincula", syl: ["vin", "cu", "la"], cs: "pouta", en: "bonds" },
      { w: "spicula", syl: ["spi", "cu", "la"], cs: "hroty", en: "darts" },
      { w: "nubila", syl: ["nu", "bi", "la"], cs: "mračna", en: "clouds" },
      { w: "verbera", syl: ["ver", "be", "ra"], cs: "rány bičem", en: "lashes" },
      { w: "fœdera", syl: ["fœ", "de", "ra"], cs: "smlouvy", en: "treaties" },
      { w: "jurgia", syl: ["jur", "gi", "a"], cs: "hádky", en: "quarrels" },
      { w: "fulgura", syl: ["ful", "gu", "ra"], cs: "blesky", en: "lightnings" },
      { w: "somnia", syl: ["som", "ni", "a"], cs: "sny", en: "dreams" },
      { w: "organa", syl: ["or", "ga", "na"], cs: "nástroje", en: "instruments" },
    ],
  },
  {
    id: 6, foot: [1, 1],
    role: N("přídavné jméno, stř. rod množ. č.", "adjective, neuter plural"),
    metre: N("spondej (poslední slabika obojetná)", "spondee (last syllable anceps)"),
    words: [
      { w: "sæva", syl: ["sæ", "va"], cs: "krutá", en: "cruel" },
      { w: "senta", syl: ["sen", "ta"], cs: "trnitá", en: "rough" },
      { w: "cara", syl: ["ca", "ra"], cs: "drahá", en: "dear" },
      { w: "firma", syl: ["fir", "ma"], cs: "pevná", en: "firm" },
      { w: "dira", syl: ["di", "ra"], cs: "strašná", en: "dire" },
      { w: "mœsta", syl: ["mœs", "ta"], cs: "smutná", en: "sad" },
      { w: "torva", syl: ["tor", "va"], cs: "zachmuřená", en: "grim" },
      { w: "mira", syl: ["mi", "ra"], cs: "podivuhodná", en: "wondrous" },
      { w: "mala", syl: ["ma", "la"], cs: "zlá", en: "evil", flag: ["quantity"],
        note: N("Mălă („zlá“) má první slabiku krátkou, takže spondej nevznikne.", "Mălă (“evil”) has a short first syllable, so it does not make a spondee.") },
      { w: "nigra", syl: ["ni", "gra"], cs: "černá", en: "black",
        note: N("Slabika ni- před gr je obojetná (muta cum liquida), v básni smí být dlouhá.",
          "The syllable ni- before gr is common (muta cum liquida) and may be long in verse.") },
      { w: "rara", syl: ["ra", "ra"], cs: "vzácná", en: "rare" },
      { w: "multa", syl: ["mul", "ta"], cs: "mnohá", en: "many" },
      { w: "letha", syl: ["le", "tha"], cs: "„smrtelná“", en: "“deadly”", flag: ["form"],
        note: N("Takové přídavné jméno latina nemá; snad míněno lētālia („smrtelná“) od lētum.",
          "Latin has no such adjective; perhaps meant for lētālia (“deadly”), from lētum.") },
      { w: "quædam", syl: ["quæ", "dam"], cs: "jakási", en: "certain" },
      { w: "nequam", syl: ["ne", "quam"], cs: "ničemná", en: "worthless" },
      { w: "dura", syl: ["du", "ra"], cs: "tvrdá", en: "hard" },
      { w: "densa", syl: ["den", "sa"], cs: "hustá", en: "dense" },
      { w: "crebra", syl: ["cre", "bra"], cs: "častá", en: "frequent" },
      { w: "fusca", syl: ["fus", "ca"], cs: "temná", en: "dark" },
      { w: "prava", syl: ["pra", "va"], cs: "zvrácená", en: "depraved" },
    ],
  },
];

// The six feet of the hexameter as printed in 1845 (D D S S D S) and how the words fill them:
// word 1 = foot 1; word 2 + first syllable of word 3 = foot 2; last syllable of word 3 + first of word 4 =
// foot 3; the rest of word 4 = foot 4; word 5 = foot 5; word 6 = foot 6.
export const FEET = ["D", "D", "S", "S", "D", "S"];

// Words printed in 1845 that are on none of the surviving drums: the machine's vocabulary seems to have
// changed after 1845, or the words were misheard. Verses with them cannot be set on these drums.
export const LOST_1845 = [
  { slot: 0, w: "effera", cs: "divoká", en: "savage" },
  { slot: 4, w: "opera", cs: "díla", en: "works" },
];

// For the count in the Numbers card: Sharples's figure, which takes the repeated FORIS as one word.
export const SHARPLES_SIZES = [15, 16, 16, 18, 19, 20];
