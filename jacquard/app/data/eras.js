// The four machines, as one mechanism whose parts change hands. Sources: docs/research.md.
//   medium     what carries the pattern: tape | cards | cylinder | prism
//   endless    the medium is read as a loop (an ω-word) rather than to its end
//   holeLifts  a hole lifts its hook (Vaucanson, Jacquard); otherwise the solid place does (Bouchon, Falcon)
//   down       the selecting comb is pulled down by a treadle (Bouchon, Falcon) instead of a rising griffe
//   actors     who does each phase: m = the machine, op = the assistant (drawboy), w = the weaver

export const ERAS = {
  bouchon: {
    year: 1725, who: "Basile Bouchon", place: "Lyon", medium: "tape", endless: false, holeLifts: false, down: true,
    actors: { press: "op", lift: "op", pick: "w", lower: "op", beat: "w", turn: "op" },
    cs: "Papírová páska, jedna řada děr na prohoz, jedna řada vodorovných jehel. Pomocník přitlačí pásku ručním pravítkem; jehly proti plnému papíru se posunou a jejich smyčky zapadnou do hřebene, který pak šlapadlem stáhne dolů — tím přes šňůry náčinního stavu zvedne osnovu. Zvedá tedy plné místo, ne díra. Páska je konečná: vzor skončí s ní.",
    en: "A paper band, one row of holes per pick, one row of horizontal needles. An assistant presses it with a hand bar; the needles facing solid paper are pushed forward and their loops engage a comb, which a treadle then pulls down — raising the warp through the cords of the drawloom. So the solid paper lifts, not the hole. The band is finite: the pattern ends with it.",
    caveat: { cs: "Známe ho jen z Marinova modelu z roku 1855 (CNAM inv. 6233); originál se nedochoval.", en: "Known only from Marin's model of 1855 (CNAM inv. 6233); no original survives." },
    srcs: ["willis", "bell1723", "cnam83"],
  },
  falcon: {
    year: 1728, who: "Jean-Baptiste Falcon", place: "Lyon", medium: "cards", endless: true, holeLifts: false, down: true,
    actors: { press: "op", lift: "op", pick: "w", lower: "op", beat: "w", turn: "op" },
    cs: "Řetěz karet přes čtyřboký hranol a čtyři řady jehel: víc šňůr na malém místě, a vzor se mění výměnou karet bez přestavby stavu. Kartu stále přitlačuje ruční pravítko a hřeben stahuje šlapadlo; zvedá plné místo. Tahač už jen posouvá karty.",
    en: "A chain of cards over a square prism and four rows of needles: more cords in a small space, and the pattern changed by changing cards, without remounting the loom. A hand bar still presses each card and a treadle pulls the comb down; the solid card lifts. The drawboy only advances the cards.",
    caveat: { cs: "Podle Marinova modelu (CNAM inv. 6234). Nekonečný řetěz uvádí CNAM; Bell u modelu popisuje dvě schránky na karty.", en: "After Marin's model (CNAM inv. 6234). The endless chain is the CNAM's reading; Bell describes two receptacles for the cards on the model." },
    srcs: ["bell1723", "cnam83", "pj"],
  },
  vaucanson: {
    year: 1745, who: "Jacques de Vaucanson", place: "Paris", medium: "cylinder", endless: true, holeLifts: true, down: false,
    actors: { press: "m", lift: "m", pick: "m", lower: "m", beat: "m", turn: "m" },
    cs: "Mechanismus přímo nad stavem, bez šňůr tahače: háčky visí v očkách jehel a stoupající rám (griffe) zvedne ty, které karta neodsunula — zvedá díra. Velký děrovaný válec se po každém prohozu odsune a západkou pootočí; vzor se opakuje po jedné otáčce, takže jeho délka je omezená. Vačky pohánějí i člunek a bidlo, vše od jedné kliky.",
    en: "The mechanism sits on top of the loom, with no drawboy's cords: hooks hang in the eyes of needles and a rising frame (the griffe) lifts those the card did not push aside — the hole lifts. A large perforated cylinder draws back and turns one ratchet step each pick; the pattern repeats once per turn, so its length is bounded. Cams also drive the shuttle and the batten, all from one crank.",
    caveat: { cs: "Originál stojí v CNAM (inv. 00017-0001): stav na hladké látky z roku 1745 a vzorovací mechanismus z roku 1748.", en: "The original is in the CNAM (inv. 00017-0001): the plain-weave loom of 1745 and the figuring mechanism of 1748." },
    srcs: ["cnam83", "cnamv", "barlow"],
  },
  jacquard: {
    year: 1804, who: "Joseph-Marie Jacquard", place: "Lyon", medium: "prism", endless: true, holeLifts: true, down: false,
    actors: { press: "m", lift: "m", pick: "w", lower: "m", beat: "w", turn: "m" },
    cs: "Falconův řetěz karet na Vaucansonově mechanismu: čtyřboký hranol, jehly s pružinami, háčky a nože zdvihu, vše od šlapadla tkadlece. Díra zvedá. Řetěz je nekonečný a může mít libovolně mnoho karet; dolní západka otočí hranol zpět, když se musí vypárat chybný prohoz.",
    en: "Falcon's chain of cards on Vaucanson's mechanism: a square prism, sprung needles, hooks and griffe knives, all from the weaver's treadle. The hole lifts. The chain is endless and may have any number of cards; a lower catch turns the prism back when a faulty pick has to be unpicked.",
    caveat: { cs: "Brevet z 23. 12. 1801 na „stroj, který nahradí tahače“; mechanismus podle Posselta (1887) a Bella (1895).", en: "Brevet of 23 Dec 1801 for “a machine to take the place of the drawboy”; the mechanism after Posselt (1887) and Bell (1895)." },
    srcs: ["posselt", "bell", "barlow", "napo"],
  },
};

/** The sources cited by the eras and the page, with links. */
export const SOURCES = {
  willis: { text: "R. Willis, Report on the Paris Exhibition of 1855, quoted by A. Barlow, The History and Principles of Weaving, 1878, p. 141", url: "https://archive.org/details/historyprinciple00barl" },
  barlow: { text: "A. Barlow, The History and Principles of Weaving by Hand and by Power, London 1878: ch. VI (pp. 98–100), X–XIII (pp. 128–165)", url: "https://archive.org/details/historyprinciple00barl" },
  bell1723: { text: "T. F. Bell, Jacquard Weaving and Designing, London 1895, pp. 17–23, Figs. 11–13 (Marin's models)", url: "https://archive.org/details/gri_33125001153218" },
  bell: { text: "T. F. Bell, Jacquard Weaving and Designing, London 1895, ch. II (pp. 27–50)", url: "https://archive.org/details/gri_33125001153218" },
  posselt: { text: "E. A. Posselt, The Jacquard Machine Analyzed and Explained, Philadelphia 1887, pp. 9–19, Figs. I–XVII", url: "https://archive.org/details/jacquardmachinea00poss" },
  cnam83: { text: "CNAM, Jacques Vaucanson (exhibition catalogue), Paris 1983, p. 15 and nos. 51–58", url: "https://cnum.cnam.fr/PDF/cnum_M5566.pdf" },
  cnamv: { text: "Musée des arts et métiers, inv. 00017-0001: Métier à tisser les étoffes façonnées de Vaucanson", url: "https://www.arts-et-metiers.net/musee/metier-tisser-les-etoffes-faconnees-de-vaucanson-destine-remplacer-lancien-metier-la-tire" },
  pj: { text: "Musée des arts et métiers, Petit Journal “Du fil au tissu”, pp. 2–3", url: "https://www.arts-et-metiers.net/sites/arts-et-metiers/files/2021-10/field_media_document-348-pj_textile.pdf" },
  napo: { text: "Fondation Napoléon, Jacquard, Joseph-Marie (1752–1834): the brevet of 1801 and the decrees of 1805–1806", url: "https://www.napoleon.org/histoire-des-2-empires/biographies/jacquard-joseph-marie-1752-1834-mecanicien-tisserand/" },
  lovelace: { text: "A. A. L. [Ada Lovelace], Notes by the Translator, Note A and Note C, Scientific Memoirs 3 (1843)", url: "https://en.wikisource.org/wiki/Scientific_Memoirs/3/Sketch_of_the_Analytical_Engine_invented_by_Charles_Babbage,_Esq./Notes_by_the_Translator" },
  clapham: { text: "C. R. J. Clapham, When a fabric hangs together, Bull. London Math. Soc. 12 (1980) 161–164", url: "https://doi.org/10.1112/blms/12.3.161" },
  griswold: { text: "R. E. Griswold, When a Fabric Hangs Together (Or Doesn't), 2004; Constrained Patterns", url: "https://www2.cs.arizona.edu/patterns/weaving/webdocs.html" },
};
