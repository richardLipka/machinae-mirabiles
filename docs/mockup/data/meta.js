// Metadata for the mockup: tone table, voice ranges, errata and transcription notes, sources.
// Everything below is read from the 1650 print (e-rara scan, Public Domain Mark) unless stated otherwise.
import { PINAX_PRINT, LEGAL_PRINT, ERRATA_PRINT } from "./tables.js";

export const SCAN = {
  record: "https://doi.org/10.3931/e-rara-26092",
  holder: "Universitätsbibliothek Basel, kk I 9 (e-rara)",
  licence: "Public Domain Mark 1.0",
  iiif: (id, region = "full", width = 1600) => `https://www.e-rara.ch/i3f/v20/${id}/${region}/${width},/0/default.jpg`,
  pages: { mensa51: 8404087, plate: 8404221 },
};

// Rod headings, pages and scan ids; Pinax III–XI come from the transcription (heading as printed).
export const PINAX_INFO = {
  I:  { la: "Voces polysyllabae, quae penultimam longam habent", page: 60, scanId: 8404096 },
  II: { la: "Voces polysyllabae, quae penultimam brevem habent", page: 61, scanId: 8404097 },
  ...PINAX_PRINT,
};

// Tone table from the lid of the ark (Iconismus XIV, facing MU II p. 185).
// scale[i] = pitch for Kircher's digit i+1 (digit 8 = digit 1, an octave higher). "b" flat, "#" sharp.
// system: durus = no flat in the signature, mollis = one B flat in the signature.
// Pinax I and II may be used "omnibus tonis exceptis IV & V" (marginal note, p. 60).
export const TONES = [
  { n: 1,  name: "Dorius",          system: "durus",  scale: ["D", "E", "F", "G", "A", "Bb", "C#"],
    la: "Pius, religiosus, modestus",          cs: "zbožný, nábožný, skromný",           en: "pious, religious, modest" },
  { n: 2,  name: "Hypodorius",      system: "mollis", scale: ["G", "A", "Bb", "C", "D", "Eb", "F#"],
    la: "Laetus, vagabundus, impudicus, mollis", cs: "veselý, toulavý, nestoudný, měkký", en: "joyful, wandering, shameless, soft" },
  { n: 3,  name: "Phrygius",        system: "durus",  scale: ["A", "B", "C", "D", "E", "F", "G#"],
    la: "Lachrymosus, querulus, moestus",      cs: "plačtivý, naříkavý, truchlivý",      en: "tearful, plaintive, sorrowful" },
  { n: 4,  name: "Hypophrygius",    system: "durus",  scale: ["A", "B", "C#", "D", "E", "F", "G"],
    la: "Gemebundus, tristis, funeralis",      cs: "sténající, smutný, pohřební",        en: "groaning, sad, funereal" },
  { n: 5,  name: "Lydius",          system: "mollis", scale: ["Bb", "C", "D", "E", "F", "G", "A"],
    la: "Heroicus, vagus, hilaris",            cs: "hrdinský, těkavý, veselý",           en: "heroic, roving, cheerful" },
  { n: 6,  name: "Hypolydius",      system: "mollis", scale: ["F", "G", "A", "Bb", "C", "D", "E"],
    la: "Bellicus, incitatus, gloriosus",      cs: "válečný, vzrušený, slavný",          en: "warlike, roused, glorious" },
  { n: 7,  name: "Mixolydius",      system: "durus",  scale: ["G", "A", "B", "C", "D", "E", "F#"], metabolicus: true,
    la: "Subtristis, querulus, voluptuosus",   cs: "nasmutnělý, naříkavý, rozkošnický",  en: "somewhat sad, plaintive, voluptuous" },
  { n: 8,  name: "Hypomixolydius",  system: "durus",  scale: ["G", "A", "B", "C", "D", "E", "F#"],
    la: "Hilaris, vagus, iucundus, amoenus",   cs: "veselý, těkavý, příjemný, líbezný",  en: "cheerful, roving, pleasant, lovely" },
  { n: 9,  name: "Ionius",          system: "mollis", scale: ["D", "E", "F", "G", "A", "Bb", "C#"],
    la: "Timidus, tristis, fiducia plenus",    cs: "bázlivý, smutný, plný důvěry",       en: "timid, sad, full of trust" },
  { n: 10, name: "Hypoionius",      system: "durus",  scale: ["A", "B", "C", "D", "E", "F", "G"],
    la: "Mollis, amorosus, vanus",             cs: "měkký, milostný, marnivý",           en: "soft, amorous, vain" },
  { n: 11, name: "Iasticus",        system: "durus",  scale: ["C", "D", "E", "F", "G", "A", "B"],
    la: "Magnificus et maiestate plenus",      cs: "velkolepý a plný vznešenosti",       en: "magnificent and full of majesty" },
  { n: 12, name: "Hypoiasticus",    system: "mollis", scale: ["F", "G", "A", "Bb", "C", "D", "E"],
    la: "Severus, vagus, vehemens",            cs: "přísný, těkavý, prudký",             en: "severe, roving, vehement" },
];
// Pinax I and II: marginal note on p. 60. Pinax III–XI: the tone list printed at the head of each column
// ("T. I.II.III.IV.IX.X."); where columns differ, the tones common to all four.
export const LEGAL_TONES = { I: [1, 2, 3, 6, 7, 8, 9, 10, 11, 12], II: [1, 2, 3, 6, 7, 8, 9, 10, 11, 12], ...LEGAL_PRINT };

// Voice ranges from the "Scala musica" on the front of the ark (natural clefs C1, C3, C4, F4).
// [letter, octave] with c4 = middle C. "metabolicus" = the transposed clef set Kircher offers as a remedy.
export const RANGES = {
  naturalis:   { C: [["c", 4], ["f", 5]], A: [["f", 3], ["a", 4]], T: [["d", 3], ["f", 4]], B: [["f", 2], ["b", 3]] },
  metabolicus: { C: [["e", 4], ["g", 5]], A: [["a", 3], ["c", 5]], T: [["f", 3], ["a", 4]], B: [["a", 2], ["d", 4]] },
};
// Clef sets on the front of the ark: shape + staff line (1 = bottom line).
export const CLEFS = {
  naturalis:   { C: { shape: "C", line: 1 }, A: { shape: "C", line: 3 }, T: { shape: "C", line: 4 }, B: { shape: "F", line: 4 } },
  metabolicus: { C: { shape: "G", line: 2 }, A: { shape: "C", line: 2 }, T: { shape: "C", line: 3 }, B: { shape: "F", line: 3 } },
};

// Probable misprints in the 1650 tables: the printed digit makes a second or seventh in a
// note-against-note sonority; the emendation restores a triad. col, perm, pos = 0-based indices.
export const ERRATA = [
  ...ERRATA_PRINT,
  { pinax: "I", col: 1, perm: 2, voice: "T", pos: 2, print: 5, emend: 4 },
  { pinax: "I", col: 1, perm: 4, voice: "B", pos: 2, print: 1, emend: 5 },
  { pinax: "I", col: 3, perm: 1, voice: "C", pos: 4, print: 5, emend: 6 },
  { pinax: "I", col: 3, perm: 2, voice: "A", pos: 3, print: 8, emend: 7 },
  { pinax: "II", col: 3, perm: 7, voice: "A", pos: 3, print: 8, emend: 7 },
];

// Places where our reading of the print differs from Cashner's transcription (github.com/andrewacashner/kircher,
// read for comparison only) and the print was kept, plus other notes on the transcription.
export const NOTES = [
  { pinax: "I", col: 4, perm: 0, voice: "T", text: "print 332123 (consonant); Cashner reads 332223" },
  { pinax: "II", col: 0, perm: 5, voice: "B", text: "print 35 (consonant, bass on the third); Cashner reads 85 as in perm. 0" },
  { pinax: "II", col: 4, perm: 7, voice: "B", text: "second digit is damaged type; read as 2 (the only consonant reading)" },
  { pinax: "II", col: 4, perm: 9, voice: "T", text: "print 225655; Cashner reads 325655" },
  { pinax: "I",  syllables: 3, rperm: ["duple", 2], text: "first rest has the minim-rest shape as in row 3; Cashner reads a semibreve rest" },
  { pinax: "II", syllables: 3, rperm: ["duple", 1], text: "print MnD Sm Sb; Cashner reads SmD Mn Sb" },
  { pinax: "II", syllables: 4, rperm: ["tripleMajor", 2], text: "print BrR Sb Br Sb BrD; Cashner reads semiminims for the two semibreves" },
  { tone: 12, text: "the lid lists eight degrees for tone XII; Cashner's table has a ninth entry" },
];

export const SOURCES = [
  { key: "MU", cite: "A. Kircher, Musurgia universalis, Rome 1650, vol. II, book VIII", url: "https://doi.org/10.3931/e-rara-26092", note: "e-rara, UB Basel — Public Domain Mark" },
  { key: "plate", cite: "Iconismus XIV — the ark (lid: tone table; front: Scala musica)", url: "https://www.e-rara.ch/i3f/v20/8404221/full/2000,/0/default.jpg", note: "e-rara" },
  { key: "cyl", cite: "A. Kircher, Musurgia universalis II, book IX, pp. 312–315 — Cylindrus phonotacticus (panel V)", url: "https://www.e-rara.ch/zuz/content/pageview/8404358", note: "e-rara — Public Domain Mark" },
  { key: "HAB", cite: "Arca musarithmica, Herzog August Bibliothek Wolfenbüttel, Cod. Guelf. 90 Aug. 8° — 157 photographs", url: "http://diglib.hab.de/mss/90-aug-8f/start.htm", note: "public domain per HAB" },
  { key: "DE", cite: "Musurgia universalis — complete German translation (HMT Leipzig, DHI Rom), 2025", url: "https://doi.org/10.5281/zenodo.14979230", note: "CC BY 4.0" },
  { key: "C24", cite: "A. A. Cashner, Athanasius Kircher's Arca musarithmica (1650) as a Computational System, JCMS 8/1 (2024)", url: "https://doi.org/10.5920/jcms.1325", note: "CC BY-ND 4.0" },
  { key: "C22", cite: "A. A. Cashner, Kircherizers and Trisectors, Anuario musical 77 (2022)", url: "https://doi.org/10.3989/anuariomusical.2022.77.04", note: "CC BY 4.0" },
  { key: "arca1650", cite: "A. A. Cashner, digital Arca (Haskell, MEI/Verovio)", url: "https://www.arca1650.info", note: "" },
  { key: "B09", cite: "J. Bumgardner, Kircher's Mechanical Composer: A Software Implementation, Bridges 2009", url: "https://archive.bridgesmathart.org/2009/bridges2009-21.html", note: "" },
  { key: "BS", cite: "Arca musarithmica (Braunschweig) — transcribed rods, ed. C. Hust, 2025", url: "https://doi.org/10.5281/zenodo.14980242", note: "CC BY 4.0" },
  { key: "Chier", cite: "C. M. Chierotti, La Musurgia universalis di A. Kircher — thesis and transcriptions", url: "https://kircher.chierotti.it/", note: "" },
  { key: "P26", cite: "E. J. Park, Analysis of harmonic structure of Kircher's Arca Musarithmica…, HSSC 13 (2026)", url: "https://doi.org/10.1057/s41599-026-08419-x", note: "CC BY 4.0" },
];
