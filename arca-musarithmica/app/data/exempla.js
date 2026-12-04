// Ready-made configurations for the "Exempla" selector.
// group "kircher": Kircher's own worked examples in Musurgia universalis II, book VIII — text, metre, tone,
//   mensuration and style as printed (page and e-rara id given). `printed` keeps the musarithms he prints
//   ([C, A, T, B] per line). Kircher mostly does not take them verbatim from his tables (he composes the example
//   freshly or mixes tones); `relation` says how they compare with our transcription. Where a line is printed
//   exactly as one permutation of the table, `choices` selects that permutation; otherwise the ark draws by lot.
// group "hymni": further settings of public-domain Latin texts that show other rods and styles.
// Syllables are divided with "-", long (stressed) syllables marked with "`" as in the text box.
// choices: per line { v, r } (permutation and rhythm row, 0-based) or null for the lot.
export const EXEMPLA = [
  // ---------------------------------------------------------------- Kircher, Syntagma I (simple style)
  {
    id: "k-nubibus", group: "kircher", page: 78, scanId: 8404114, la: "Nubibus atris", src: "Boethius, Cons. phil. I, m. 7",
    cs: "Adonský verš, Pinax III, tón VI; rytmy podle Kircherovy notové ukázky", en: "Adonic lines, Pinax III, tone VI; rhythms as in Kircher's staff example",
    style: "simplex", metrum: "adonium", tone: 6, mensura: "duple",
    text: "`Nu-bi-bus `a-tris\n`Con-di-ta `nul-lum\n`Fun-de-re `pos-sunt\n`Sy-de-ra `lu-men.",
    choices: [{ r: 0 }, { r: 1 }, { r: 1 }, { r: 0 }],
    printed: [["55355", "32878", "55123", "87651"], ["55545", "77867", "23322", "51125"], ["66555", "88878", "44323", "44151"], ["65565", "83388", "13543", "43341"]],
    relation: { cs: "Číslice ukázky v tabulce Pinaxu III doslova nejsou — Arca losuje vlastní permutace; rytmické řady jsou ty Kircherovy.", en: "The example's digits are not in the Pinax III table verbatim — the ark draws its own permutations; the rhythm rows are Kircher's." },
  },
  {
    id: "k-ave-simplex", group: "kircher", page: 81, scanId: 8404117, la: "Ave maris stella", src: "hymnus, 9. stol. / hymn, 9th c.",
    cs: "Eurípidovský šestislabičný verš, Pinax IV, tón II", en: "Euripidean six-syllable lines, Pinax IV, tone II",
    style: "simplex", metrum: "euripidaeum", tone: 2, mensura: "duple",
    text: "`A-ve `ma-ris `stel-la,\n`De-i `Ma-ter `al-ma,\n`At-que `sem-per `Vir-go,\n`Fe-lix `cae-li `por-ta.",
    printed: [["123423", "578878", "328855", "876458"], ["245545", "765867", "713322", "543825"], ["328323", "578777", "123345", "876373"], ["534123", "556455", "331171", "334658"]],
    relation: { cs: "Kircher tiskne vlastní musarithmy (v textu s. 82 navíc s tiskovými chybami); v tabulce nejsou doslova.", en: "Kircher prints musarithms of his own (with misprints in the text of p. 82); they are not in the table verbatim." },
  },
  {
    id: "k-o-ter", group: "kircher", page: 84, scanId: 8404120, la: "O ter quaterque felix", src: "Anacreontea (lat.)",
    cs: "Anakreontský verš, Pinax V, tón VIII", en: "Anacreontic lines, Pinax V, tone VIII",
    style: "simplex", metrum: "anacreonticum", tone: 8, mensura: "duple",
    text: "O ter qua-`ter-que `fe-lix\nCi-`ca-da, quae su-`pre-mis\nIn `ar-bo-rum vi-`re-tis\nCan-`ta-re `dul-ce `gau-des.",
    printed: [["5556555", "8776878", "3231123", "1534151"], ["3426656", "8876888", "5653434", "8456414"], ["3566234", "8228282", "6223266", "6526762"], ["5445655", "8825878", "3465423", "8423451"]],
    relation: { cs: "Kircher volí tón VIII, který hlavička Pinaxu V neuvádí (proto varování). První dvě sloky tiskne v C, další dvě v trojdobé, ale radí držet celé čtyřverší v jedné menzuře. Musarithmy ukázky v tabulce doslova nejsou.", en: "Kircher chooses tone VIII, which the header of Pinax V does not list (hence the warning). He prints the first two strophes in C and the other two in triple time, but advises one mensuration for the whole quatrain. The example's musarithms are not in the table verbatim." },
  },
  {
    id: "k-vexilla", group: "kircher", page: 86, scanId: 8404122, la: "Vexilla Regis prodeunt", src: "Venantius Fortunatus",
    cs: "Archilochův osmislabičný verš, Pinax VI, tón I, trojdobě („nos hic triplam elegimus“)", en: "Archilochian eight-syllable lines, Pinax VI, tone I, in triple time (“nos hic triplam elegimus”)",
    style: "simplex", metrum: "archilochicum", tone: 1, mensura: "tripleMajor",
    text: "Ve-`xil-la `Re-gis `pro-de-unt,\n`Ful-get `cru-cis my-`ste-ri-um,\nQua `vi-ta `mor-tem `per-tu-lit,\nEt `mor-te `vi-tam `pro-tu-lit.",
    printed: [["85766555", "33334223", "55588778", "88564558"], ["57755445", "33282222", "55487667", "33785225"], ["58765443", "33287777", "55533445", "88563773"], ["77766555", "33388778", "55543223", "33348551"]],
    relation: { cs: "Kircher volí tón I, který hlavička Pinaxu VI neuvádí (proto varování); jeho musarithmy v tabulce doslova nejsou.", en: "Kircher chooses tone I, which the header of Pinax VI does not list (hence the warning); his musarithms are not in the table verbatim." },
  },
  {
    id: "k-ave-regina", group: "kircher", page: 88, scanId: 8404124, la: "Ave Regina Angelorum", src: "antifona / antiphon",
    cs: "Devítislabičný verš, Pinax VII, tón VII, malá trojdobost C3", en: "Nine-syllable lines, Pinax VII, tone VII, minor triple C3",
    style: "simplex", metrum: "enneasyllabum", tone: 7, mensura: "tripleMinor",
    text: "`A-ve Re-`gi-na An-ge-`lo-rum,\n`A-ve me-`de-la po-pu-`lo-rum,\n`Sal-ve fons `vi-tae `sal-ve `por-ta,\nEx qua lux `mun-di `no-bis `or-ta.",
    printed: [["354365355", "886887678", "534542123", "112345651"], ["552354322", "882876867", "334622545", "887652125"], ["321234545", "876486567", "331432522", "856782325"], ["554315355", "886887678", "334562123", "112345651"]],
    relation: { cs: "Kircher volí tón VII, který hlavička Pinaxu VII neuvádí (proto varování); čtvrtý verš opakuje Altus a Bassus prvního. Musarithmy v tabulce doslova nejsou.", en: "Kircher chooses tone VII, which the header of Pinax VII does not list (hence the warning); the fourth line repeats Altus and Bassus of the first. The musarithms are not in the table verbatim." },
  },
  {
    id: "k-magne", group: "kircher", page: 90, scanId: 8404126, la: "Magne creator rerum omnium", src: "forma metri Pinacis VIII",
    cs: "Desetislabičný verš, Pinax VIII, tón VI („Accipe quosvis 4 ex toto Pinace Musarithmos“)", en: "Ten-syllable line, Pinax VIII, tone VI (“Accipe quosvis 4 ex toto Pinace Musarithmos”)",
    style: "simplex", metrum: "decasyllabum", tone: 6, mensura: "duple",
    text: "`Ma-gne cre-`a-tor `re-rum `om-ni-um",
    printed: [["5555534223", "7787888778", "2332356555", "5315184551"]],
    relation: { cs: "Kircher dovoluje vzít libovolné čtyři musarithmy celé tyče; jeho vlastní v tabulce doslova není.", en: "Kircher allows any four musarithms of the whole rod; his own is not in the table verbatim." },
  },
  {
    id: "k-ternos", group: "kircher", page: 92, scanId: 8404128, la: "Ternos vetusti congios Falerni", src: "Martialis",
    cs: "Faleukův jedenáctislabičný verš, Pinax IX, tón II", en: "Phalaecian hendecasyllables, Pinax IX, tone II",
    style: "simplex", metrum: "phalaecium", tone: 2, mensura: "duple",
    text: "`Ter-nos ve-`tus-ti `con-gi-os fa-`ler-ni\n`Hau-sit po-`ten-tum `Ro-mu-li ne-`po-tum,\nReg-`na-tor `au-dax, ar-bi-`ter-que `Re-gum.",
    printed: [["55323343545", "77171111517", "23555565212", "53151858765"], ["53323543222", "77777775545", "35545321767", "33373378525"], ["55565117171", "77717655455", "33335432123", "33363415651"]],
    choices: [null, null, { v: 0 }],
    relation: { cs: "Třetí verš: Altus, Tenor a Bassus jsou doslova permutace 0 sloupce III (v tisku ještě jednou jako perm. 6), Cantus se liší dvěma číslicemi (55565… proti 55533…) — Arca ji proto bere; v ostatních verších souhlasí jen bas.", en: "Third line: Altus, Tenor and Bassus are permutation 0 of column III verbatim (printed again as perm. 6), the Cantus differs in two digits (55565… against 55533…) — so the ark takes it; in the other lines only the bass agrees." },
  },
  {
    id: "k-utqueant", group: "kircher", page: 94, scanId: 8404130, la: "Ut queant laxis", src: "Paulus Diaconus (?)",
    cs: "Sapfická sloka, Pinax X (tři sloupce a „Adonia“), tón II; v notách Kircher podkládá „Iste Confessor“", en: "Sapphic strophe, Pinax X (three columns and “Adonia”), tone II; under the staff Kircher sets “Iste Confessor”",
    style: "simplex", metrum: "sapphicum", tone: 2, mensura: "duple",
    text: "Ut `que-ant `la-xis re-so-`na-re `fi-bris\n`Mi-ra ge-`sto-rum `fa-mu-li tu-`o-rum,\n`Sol-ve pol-`lu-ti `la-bi-i re-`a-tum,\n`Sanc-te Io-`an-nes.",
    printed: [["55122222171", "88877777555", "33355444323", "88655777851"], ["313171125445", "887655577877", "565423343323", "863458875673"], ["54323117123", "77555665355", "32177442171", "37853445651"], ["34123", "55455", "32171", "86651"]],
    relation: { cs: "Druhý verš má v tisku 12 číslic na 11 slabik; musarithmy v tabulce doslova nejsou.", en: "The second line prints 12 digits for 11 syllables; the musarithms are not in the table verbatim." },
  },
  {
    id: "k-maecenas", group: "kircher", page: 96, scanId: 8404132, la: "Maecenas atavis edite regibus", src: "Horatius, Carm. I, 1",
    cs: "Dvanáctislabičný (asklépiovský) verš, Pinax XI; tón Kircher neuvádí, finála F s bé ukazuje na VI; trojdobě", en: "Twelve-syllable (Asclepiad) line, Pinax XI; Kircher names no tone, the F final with a flat points to VI; triple time",
    style: "simplex", metrum: "dodecasyllabum", tone: 6, mensura: "tripleMajor",
    text: "Mae-`ce-nas `a-ta-vis `e-di-te `re-gi-bus",
    printed: [["354334443223", "822882888778", "556666665555", "152662441551"], ["332334533222", "887888788667", "555556555445", "885886378225"], ["335434332223", "862878778778", "555676555655", "887654534551"]],
    choices: [{ v: 6 }],
    relation: { cs: "Tři alternativy z prvních sloupců: Cantus a Altus prvních dvou (a Tenor druhé) jsou doslova permutace 6 (v tisku znovu jako perm. 8), zbylé hlasy se liší o 1–4 číslice — Kircher je zřejmě upravil. Arca bere perm. 6.", en: "Three alternatives from the first columns: Cantus and Altus of the first two (and the Tenor of the second) are permutation 6 verbatim (printed again as perm. 8), the other voices differ by 1–4 digits — Kircher apparently adapted them. The ark takes perm. 6." },
  },
  // ---------------------------------------------------------------- Kircher, Syntagma II (florid style)
  {
    id: "k-ave-floridus", group: "kircher", page: 105, scanId: 8404141, la: "Ave maris stella", src: "hymnus, 9. stol. / hymn, 9th c.",
    cs: "Florid, Pinax II (Syntagma II), tón I; text jako incipit, jak jej tiskne Kircher", en: "Florid, Pinax II (Syntagma II), tone I; the text as an incipit, as Kircher prints it",
    style: "floridus", metrum: "euripidaeum", tone: 1, mensura: "duple", underlay: "incipit",
    text: "`A-ve `ma-ris `stel-la,\n`De-i `Ma-ter `al-ma,\n`At-que `sem-per `Vir-go,\n`Fe-lix `cae-li `por-ta.",
    printed: [["56728767", "78234543282", "287656765432155", "543785"], ["2382878", "554323", "776655", "534451"], ["7758776567", "543322", "72876542545", "378825"], ["5787655", "12154323", "34565687878", "8763458"]],
    relation: { cs: "Kircher míchá musarithmy různých tónů („promiscue“) a rytmus neotiskuje — odkazuje na tabulku. V tabulce je doslova jen bas druhého verše (Stropha I, perm. 1).", en: "Kircher mixes musarithms of different tones (“promiscue”) and leaves out the rhythm, pointing to the table. Only the bass of the second line is in the table verbatim (Stropha I, perm. 1)." },
  },
  {
    id: "k-amant", group: "kircher", page: 115, scanId: 8404151, la: "Amant venena parricidae", src: "forma metri Pinacis V",
    cs: "Florid, Pinax V, tón II — jeden devítislabičný verš čtyřikrát, jednou z každé Strophy, jak jej Kircher tiskne", en: "Florid, Pinax V, tone II — one nine-syllable line four times, once from each Stropha, as Kircher prints it",
    style: "floridus", metrum: "enneasyllabum", tone: 2, mensura: "duple",
    text: "`A-mant ve-`ne-na par-ri-`ci-dae,\n`A-mant ve-`ne-na par-ri-`ci-dae,\n`A-mant ve-`ne-na par-ri-`ci-dae,\n`A-mant ve-`ne-na par-ri-`ci-dae.",
    choices: [{ v: 1 }, { v: 2 }, { v: 3 }, { v: 3 }],
    printed: [["3454321", "56517655455", "111171232123", "143415651"], ["7121776267", "55554545545", "23232122222", "5876527125"], ["565354323", "117176555", "342111711", "145634151"], ["56535434566545", "117176567111", "34211144323", "845634141"]],
    relation: { cs: "Kircherovy čtyři musarithmy (Stropha I–IV) jsou vzaty z tabulky: Stropha III a IV, perm. 3, doslova; Stropha II, perm. 2, až na jednu číslici Cantu (tabulka 7121776767, ukázka 7121776267); Stropha I, perm. 1, v Altu, Tenoru a Bassu, Cantus se liší. Arca hraje tyto permutace.", en: "Kircher's four musarithms (Strophae I–IV) are taken from the table: Strophae III and IV, perm. 3, verbatim; Stropha II, perm. 2, except one digit of the Cantus (table 7121776767, example 7121776267); Stropha I, perm. 1, in Altus, Tenor and Bassus, the Cantus differs. The ark plays these permutations." },
  },
  {
    id: "k-iam-satis", group: "kircher", page: 118, scanId: 8404154, la: "Iam satis terris nivis atque dirae", src: "Horatius, Carm. I, 2",
    cs: "Florid, Pinax VI, tón III — dvě sapfické sloky", en: "Florid, Pinax VI, tone III — two Sapphic strophes",
    style: "floridus", metrum: "sapphicum", tone: 3, mensura: "duple",
    text: "Iam `sa-tis `ter-ris `ni-vis `at-que `di-rae\n`Gran-di-nis `mi-sit `pa-ter et ru-`ben-te\n`Dex-te-ra `sa-cras ia-cu-`la-tus `ar-ces\n`Ter-ru-it `Ur-bem,\n\n`Ter-ru-it `gen-tes, `gra-ve ne re-`di-ret\n`Sae-cu-lum `Pyr-rhae `no-va `mon-stra `que-stae,\n`Om-ne cum `Pro-teus `pe-cus `e-git `al-tos\n`Vi-se-re `mon-tes.",
    printed: [["5564654234543543217765432121", null, "3342434712321321765543217171", "116748476437823451"]],
    relation: { cs: "Kircher tiskne jen Cantus, Tenor a Bassus prvního verše („Columnae III. Toni III“) a v tabulce doslova nejsou; adonský verš bere Arca z Pinaxu I (naše pravidlo).", en: "Kircher prints only Cantus, Tenor and Bassus of the first line (“Columnae III. Toni III”), not in the table verbatim; the ark takes the Adonic line from Pinax I (our rule)." },
  },
  {
    id: "k-gaudia", group: "kircher", page: 122, scanId: 8404158, la: "Gaudia mundi", src: "Propositio VI, Paradigma I",
    cs: "Florid, adonský verš (Pinax I), tón VI — Propositio VI, „prima operatio simplex“", en: "Florid, Adonic lines (Pinax I), tone VI — Propositio VI, “prima operatio simplex”",
    style: "floridus", metrum: "adonium", tone: 6, mensura: "duple",
    text: "`Gau-di-a `mun-di,\n`blan-da re-`mit-tit,\nsol-li-ci-`tu-do,\nre-li-gi-`o-sa.",
    printed: [["54323", "327517671", "54321", "87651"]],
    choices: [{ v: 0 }],
    relation: { cs: "Kircher bere jediný musarithmus a „mutuje“ jej čtyřikrát do jiných tónů (s. 123). Cantus a Bassus jsou doslova Pinax I, Stropha I, perm. 0 (tu Arca bere pro první verš); Altus a Tenor se liší.", en: "Kircher takes one musarithm and “mutates” it four times into other tones (p. 123). Cantus and Bassus are Pinax I, Stropha I, perm. 0 verbatim (the ark takes it for the first line); Altus and Tenor differ." },
  },
  // ---------------------------------------------------------------- further configurations (public-domain texts)
  {
    id: "laudate", group: "hymni", la: "Laudate Dominum omnes gentes", src: "Ps 116 (117), 1",
    cs: "Próza, prostý sloh — Pinax I a II podle délky předposlední slabiky", en: "Prose, simple style — Pinax I and II by the length of the penultimate",
    style: "simplex", metrum: "prosa", tone: 1, mensura: "duple",
    text: "Lau-da-te `Do-mi-num,\n`om-nes `gen-tes.",
  },
  {
    id: "veni-simplex", group: "hymni", la: "Veni Creator Spiritus", src: "Hrabanus Maurus (?)",
    cs: "Ambroziánský osmislabičný verš (Pinax VI), prostý sloh, C3 — Kircherův hlavní příklad (s. 55–76)", en: "Ambrosian eight-syllable lines (Pinax VI), simple style, C3 — Kircher's main example (pp. 55–76)",
    style: "simplex", metrum: "archilochicum", tone: 6, mensura: "tripleMinor",
    text: "Ve-ni Cre-`a-tor `Spi-ri-tus,\n`Men-tes tu-`o-rum `vi-si-ta,\n`Im-ple su-`per-na `gra-ti-a\nQuae tu cre-`a-sti `pec-to-ra.",
  },
  {
    id: "veni-floridus", group: "hymni", la: "Veni Creator Spiritus", src: "Hrabanus Maurus (?)",
    cs: "Florid (Pinax IV, kde jej Kircher uvádí jako „formu metri“, s. 112): verše 3–4 ve druhém tónu", en: "Florid (Pinax IV, where Kircher names it as the “forma metri”, p. 112): lines 3–4 in a second tone",
    style: "floridus", metrum: "archilochicum", tone: 8, mensura: "duple", underlay: "syllabatim",
    text: "Ve-ni Cre-`a-tor `Spi-ri-tus,\n`Men-tes tu-`o-rum `vi-si-ta,\n`Im-ple su-`per-na `gra-ti-a\nQuae tu cre-`a-sti `pec-to-ra.",
  },
  {
    id: "utqueant-floridus", group: "hymni", la: "Ut queant laxis", src: "Paulus Diaconus (?)",
    cs: "Sapfická sloka florid (Pinax VI; adonský verš z Pinaxu I), text jako incipit", en: "Sapphic strophe, florid (Pinax VI; the Adonic line from Pinax I), text as an incipit",
    style: "floridus", metrum: "sapphicum", tone: 2, mensura: "duple", underlay: "incipit",
    text: "Ut `que-ant `la-xis re-so-`na-re `fi-bris\n`Mi-ra ge-`sto-rum `fa-mu-li tu-`o-rum,\n`Sol-ve pol-`lu-ti `la-bi-i re-`a-tum,\n`Sanc-te Io-`an-nes.",
  },
];
