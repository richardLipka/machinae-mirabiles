// Help popovers: what each part of the ark and each control means and how it changes the music that comes out.
// Opened by the small "?" buttons (qm(key) makes one); texts in Czech and English, with links to the sources.
// Page links go to the 1650 print (e-rara, UB Basel, Public Domain Mark).

const PAGE = n => `https://www.e-rara.ch/i3f/v20/${8404036 + n}/full/1600,/0/default.jpg`; // MU II pp. 51–123
const PLATE = "https://www.e-rara.ch/i3f/v20/8404221/full/2400,/0/default.jpg"; // Iconismus XIV
const DOI = "https://doi.org/10.3931/e-rara-26092";
const S = {
  mu: { t: "Kircher, Musurgia universalis II, Romae 1650 (e-rara)", url: DOI },
  plate: { t: "Iconismus XIV — Arca (rytina / engraving)", url: PLATE },
  wiki: { t: "Wikipedia: Arca Musarithmica", url: "https://en.wikipedia.org/wiki/Arca_Musarithmica" },
  cashner: { t: "A. A. Cashner, JCMS 8/1 (2024)", url: "https://doi.org/10.5920/jcms.1325" },
  hab: { t: "Wolfenbüttel, HAB, Cod. Guelf. 90 Aug. 8° (dochovaná Arca / a surviving ark)", url: "http://diglib.hab.de/mss/90-aug-8f/start.htm" },
  de: { t: "Musurgia universalis, německý překlad / German translation (Zenodo, CC BY)", url: "https://doi.org/10.5281/zenodo.14979230" },
  ficta: { t: "Wikipedia: Musica ficta", url: "https://en.wikipedia.org/wiki/Musica_ficta" },
  mensural: { t: "Wikipedia: Mensural notation", url: "https://en.wikipedia.org/wiki/Mensural_notation" },
  modes: { t: "Wikipedia: Mode (music)", url: "https://en.wikipedia.org/wiki/Mode_(music)" },
  mei: { t: "MEI — Music Encoding Initiative", url: "https://music-encoding.org/" },
  verovio: { t: "Verovio", url: "https://www.verovio.org/" },
  swift: { t: "J. Swift, Gulliver's Travels (1726), III, 5 (Project Gutenberg)", url: "https://www.gutenberg.org/ebooks/829" },
  p: (n, what) => ({ t: `MU II, p. ${n}${what ? ` — ${what}` : ""}`, url: PAGE(n) }),
};

export const HELP = {
  arca: {
    cs: `<b>Arca musarithmica</b> — „skříňka hudebních čísel“ (<i>musarithmus</i> = hudební číslo, z <i>musa</i> a řec. <i>arithmos</i>). Athanasius Kircher ji popsal v <i>Musurgia universalis</i> (Řím 1650, sv. II, kniha VIII): dřevěná skříňka s tyčemi (<i>pinakes</i>), na nichž jsou tabulky číslic a rytmů. Kdo neumí skládat, vybere tyč podle verše svého textu, z ní řádek číslic a rytmus, přečte číslice tabulkou tónu na víku — a má čtyřhlasou skladbu pro Cantus, Altus, Tenor a Bassus. Nejde o stroj: každý krok se dělá rukou podle pravidel. Tato stránka ty kroky provádí a ukazuje.<br><b>Dobová kritika.</b> Představa, že lze tvořit skládáním hotových dílů bez nadání, měla i své posměvače. Jonathan Swift v <i>Gulliverových cestách</i> (1726, díl III, kap. 5) líčí v akademii v Lagadu rám dvacet stop v čtverci, poskládaný z dřevěných kostek s nalepenými slovy. Čtyřicet žáků najednou otočí klikami, třicet šest čte řádky, a kde se sejdou tři čtyři slova, která by mohla být částí věty, nadiktují je čtyřem písařům. Profesor slibuje, že díky stroji <i>„i ten nejnevzdělanější člověk za přiměřený poplatek a s trochou tělesné námahy může psát knihy z filozofie, poezie, politiky, práva, matematiky a teologie bez sebemenší pomoci nadání či studia“</i> (náš překlad). Swift nikoho nejmenuje, satira se ale obvykle čte jako výsměch kombinatorickému umění (<i>ars combinatoria</i>) od Llulla po Kirchera a Leibnize. Rozdíl je v tom, z čeho se losuje: v Lagadu jednotlivá slova, takže smysl dává jen málokterý řádek; Arca losuje jen z hotových, předem vyzkoušených čtyřhlasých frází, takže správně zní každý los. Kircher tedy nespoléhá na náhodu, ale na tabulky, které omezí, co vůbec může vyjít.`,
    en: `<b>Arca musarithmica</b> — “the ark (chest) of music-numbers” (<i>musarithmus</i> = music-number, from <i>musa</i> and Greek <i>arithmos</i>). Athanasius Kircher described it in <i>Musurgia universalis</i> (Rome 1650, vol. II, book VIII): a wooden box of rods (<i>pinakes</i>) carrying tables of digits and rhythms. Someone who cannot compose picks the rod for the verse of the text, a row of digits and a rhythm from it, reads the digits through the tone table on the lid — and has a four-part piece for Cantus, Altus, Tenor and Bassus. It is no machine: every step is done by hand, by rules. This page performs and shows those steps.<br><b>Period criticism.</b> The idea that one could create by combining ready-made parts without talent had its mockers. In <i>Gulliver's Travels</i> (1726, part III, ch. 5) Jonathan Swift describes, in the academy of Lagado, a frame twenty feet square made of wooden blocks with words pasted on them. Forty pupils turn its handles at once, thirty-six read the lines, and wherever three or four words might make part of a sentence they dictate them to four scribes. The professor promises that with it <i>“the most ignorant person, at a reasonable charge, and with a little bodily labour, might write books in philosophy, poetry, politics, laws, mathematics, and theology, without the least assistance from genius or study.”</i> Swift names no one, but the satire is usually read as aimed at the combinatorial art (<i>ars combinatoria</i>) from Llull to Kircher and Leibniz. The difference lies in what is drawn: at Lagado single words, so few lines make sense; the ark draws only from ready, tried four-part phrases, so every lot sounds right. Kircher does not trust chance but tables that limit what can come out at all.`,
    src: [S.mu, S.plate, S.hab, S.wiki, S.cashner, S.swift],
  },
  textus: {
    cs: `<b>Textus</b> — text, který se má zhudebnit (latinsky; Arca je dělaná na latinskou prozódii). Slabiky odděl pomlčkou, dlouhou (přízvučnou) slabiku označ obráceným apostrofem <code>\`</code>. Na tom záleží: počet slabik určuje sloupec tyče a v próze rozhoduje délka <b>předposlední</b> slabiky mezi Pinaxem I (dlouhá) a II (krátká) — tedy kde a jak verš kadencuje. Každý řádek je jedna fráze (próza, 2–6 slabik) nebo jeden verš; prázdný řádek začíná novou sloku.`,
    en: `<b>Textus</b> — the text to be set (Latin; the ark is made for Latin prosody). Separate syllables with a hyphen and mark the long (stressed) syllable with a backtick <code>\`</code>. It matters: the number of syllables picks the column of the rod, and in prose the length of the <b>penultimate</b> syllable decides between Pinax I (long) and II (short) — that is, where and how the phrase cadences. Each line is one phrase (prose, 2–6 syllables) or one verse; a blank line starts a new strophe.`,
    src: [S.p(60, "Pinax I"), S.p(61, "Pinax II")],
  },
  exempla: {
    cs: `<b>Exempla</b> — příklady. Hotová nastavení: text, metrum, tón, sloh a menzura. Skupina „Kircher“ jsou jeho vlastní ukázky z knihy VIII se stranou tisku; poznámka pod výběrem říká, jaké číslice Kircher vytiskl a zda je vzal z tabulek (většinou ne — skládal volně nebo míchal tóny). Kde tisk s tabulkou souhlasí, Arca hraje přesně jeho permutaci, jinak losuje.`,
    en: `<b>Exempla</b> — examples. Ready-made settings: text, metre, tone, style and mensuration. The “Kircher” group are his own worked examples from book VIII, with the page of the print; the note below says which digits Kircher printed and whether he took them from his tables (mostly not — he composed freely or mixed tones). Where the print agrees with a table the ark plays his very permutation, otherwise it draws by lot.`,
    src: [S.p(78, "Nubibus atris"), S.p(115, "Amant venena"), S.p(122, "Gaudia mundi")],
  },
  stylus: {
    cs: `<b>Stylus</b> — sloh. Tyče jsou v Arce seřazeny do souborů (<b>syntagma</b>, řec. „sestava“), jeden na každý sloh.<br><b>Simplex</b> (Syntagma I, prostý sloh): nota proti notě, všechny hlasy zpívají slabiku současně — srozumitelný, chorálně sevřený zvuk.<br><b>Floridus</b> (Syntagma II, květnatý či „umělý“ sloh): hlasy nastupují postupně, mají vlastní rytmus a melismata — živější, polyfonní zvuk; jen menzura C a Pinax I–VI.<br>Syntagma III (rétorické figury) Kircher jen naznačuje; zde není.`,
    en: `<b>Stylus</b> — style. The ark's rods are grouped in sets (<b>syntagma</b>, Greek “arrangement”), one per style.<br><b>Simplex</b> (Syntagma I, simple style): note against note, all voices sing each syllable together — clear, chordal sound.<br><b>Floridus</b> (Syntagma II, florid or “artful” style): voices enter one after another, each with its own rhythm and melismas — livelier, polyphonic sound; duple time and Pinax I–VI only.<br>Syntagma III (rhetorical figures) Kircher only sketches; not here.`,
    src: [S.p(60, "Syntagma I"), S.p(103, "Syntagma II")],
  },
  underlay: {
    cs: `<b>Textus</b> (podklad textu) ve floridu: hlas má víc not než slabik a Kircher neříká, kam slabiky patří.<br><b>Syllabatim</b> — „po slabikách“: slabiky jdou postupně na noty, poslední slabika na poslední notu, mezi nimi melisma (naše pravidlo).<br><b>Incipit</b> — „začíná“: celý verš pod první notou, jak Kircher tiskne své florid ukázky (s. 105, 122). Hudba se nemění, jen to, co se zpívá kde.`,
    en: `<b>Underlay</b> in the florid style: a voice has more notes than syllables and Kircher does not say where the syllables go.<br><b>Syllabatim</b> — “syllable by syllable”: syllables go onto the notes in turn, the last one on the last note, a melisma between (our rule).<br><b>Incipit</b> — “it begins”: the whole line under the first note, as Kircher prints his florid examples (pp. 105, 122). The music stays the same; only what is sung where changes.`,
    src: [S.p(105), S.p(122)],
  },
  metrum: {
    cs: `<b>Metrum</b> — veršová míra textu; podle ní se vytáhne tyč (<b>pinax</b>). <i>Oratio soluta (prosa)</i> = nevázaná řeč: Pinax I nebo II podle předposlední slabiky, sloupec podle počtu slabik. Ostatní jsou latinská metra s pevným počtem slabik: <i>Adonium</i> (5), <i>Dactylicum</i> (6), <i>Iambicum Euripidaeum</i> (6), <i>Anacreonticum</i> (7), <i>Iambicum Archilochicum</i> (8, ambroziánský hymnus), <i>Enneasyllabum</i> (9), <i>Decasyllabum</i> (10), <i>Phalaecium</i> (11), <i>Sapphicum</i> (11+11+11+5), <i>Dodecasyllabum</i> (12). U veršů jde i o rytmus: každá tyč má rytmy šité na přízvuky svého metra a čtyři sloupce (<i>Stropha</i> I–IV) pro čtyři verše sloky.`,
    en: `<b>Metrum</b> — the metre of the text; it picks the rod (<b>pinax</b>). <i>Oratio soluta (prosa)</i> = unbound speech: Pinax I or II by the penultimate, the column by the number of syllables. The others are Latin metres with a fixed number of syllables: <i>Adonium</i> (5), <i>Dactylicum</i> (6), <i>Iambicum Euripidaeum</i> (6), <i>Anacreonticum</i> (7), <i>Iambicum Archilochicum</i> (8, the Ambrosian hymn), <i>Enneasyllabum</i> (9), <i>Decasyllabum</i> (10), <i>Phalaecium</i> (11), <i>Sapphicum</i> (11+11+11+5), <i>Dodecasyllabum</i> (12). For verse the rhythm follows too: each rod has rhythms cut to the stresses of its metre, and four columns (<i>Stropha</i> I–IV) for the four lines of a strophe.`,
    src: [S.p(78, "Pinax III"), S.p(86, "Pinax VI"), S.p(94, "Pinax X")],
  },
  exemplum: {
    cs: `<b>Exemplum</b> — příklad: vloží ukázkový text, který se do zvoleného metra vejde.`,
    en: `<b>Exemplum</b> — example: loads a sample text that fits the chosen metre.`,
  },
  tonus: {
    cs: `<b>Tonus</b> — tón (církevní modus). Číslice na tyčích jsou stupně stupnice 1–8; teprve tón z nich udělá noty: tabulka tónů na víku Arky říká, který tón je stupeň 1 (finála) a jaké má stupnice posuvky. Stejná permutace tak zní v tónu I jinak než v tónu VI. Kircher ke každému tónu připisuje afekt (např. I <i>pius, religiosus, modestus</i> — zbožný, nábožný, skromný; VI <i>bellicus</i> — válečný) — volíš tedy náladu. Ne každá tyč dovoluje každý tón (seznam je v záhlaví sloupců); nepovolené tóny jsou ve výběru zašedlé.`,
    en: `<b>Tonus</b> — tone (church mode). The digits on the rods are scale degrees 1–8; only the tone turns them into notes: the tone table on the ark's lid says which note is degree 1 (the final) and which accidentals the scale has. So the same permutation sounds different in tone I and in tone VI. Kircher gives every tone an affect (e.g. I <i>pius, religiosus, modestus</i> — pious, devout, modest; VI <i>bellicus</i> — warlike) — you are choosing a mood. Not every rod allows every tone (the list is at the head of its columns); tones not allowed are greyed out.`,
    src: [S.plate, S.p(51, "mensa tonographica"), S.modes],
  },
  tonusB: {
    cs: `<b>Tonus B</b> — druhý tón. Ve florid Pinaxu IV dělí záhlaví sloupců tóny na dvě skupiny (Stropha I–II: V–VIII, XI, XII; III–IV: I–IV, IX, X), takže žádný tón neplatí pro celou sloku. Verše, jejichž sloupec hlavní tón nepovoluje, se zpívají v tónu B — sloka tak modulačně „odbočí“ a vrátí se. Výchozí párování (V↔I, VI↔II, VII↔III, VIII↔IV, XI↔IX, XII↔X) je naše, ne Kircherovo.`,
    en: `<b>Tonus B</b> — the second tone. In florid Pinax IV the column headers split the tones into two groups (Strophae I–II: V–VIII, XI, XII; III–IV: I–IV, IX, X), so no tone fits a whole strophe. Lines whose column does not allow the main tone are sung in tone B — the strophe “turns aside” and comes back. The default pairing (V↔I, VI↔II, VII↔III, VIII↔IV, XI↔IX, XII↔X) is ours, not Kircher's.`,
    src: [S.p(112, "Pinax IV floridus")],
  },
  mensura: {
    cs: `<b>Mensura</b> — míra, tj. takt a tempo menzurální notace. Každá tyč má zvláštní rytmické řady pro každou menzuru:<br><b>C</b> — <i>tempus imperfectum</i>, „nedokonalý čas“: dvoudobý pohyb, klidný.<br><b>¢3</b> — <i>proportio tripla maior</i>, „trojná proporce větší“: tři semibrevis na brevis, trojdobý, živější pohyb ve velkých hodnotách.<br><b>C3</b> — <i>proportio tripla minor</i>, „menší“: tři minimy na semibrevis, trojdobý pohyb v drobnějších hodnotách.<br>V trojdobé čte Arca noty podle pravidel perfekce (brevis platí za tři, pokud ji soused „neudělá nedokonalou“). Floridus zná jen C.`,
    en: `<b>Mensura</b> — measure, i.e. the metre and pace of mensural notation. Each rod has separate rhythm rows for each mensuration:<br><b>C</b> — <i>tempus imperfectum</i>, “imperfect time”: duple, calm motion.<br><b>¢3</b> — <i>proportio tripla maior</i>, “greater triple proportion”: three semibreves to a breve, a livelier triple motion in large values.<br><b>C3</b> — <i>proportio tripla minor</i>, “lesser”: three minims to a semibreve, triple motion in smaller values.<br>In triple time the ark reads the notes by the rules of perfection (a breve counts three unless a neighbour “imperfects” it). The florid style has C only.`,
    src: [S.p(60, "Pinax I"), S.mensural],
  },
  ambitus: {
    cs: `<b>Ambitus</b> — rozsah. Číslice říká jen stupeň, ne oktávu; Kircher dává hlasům rozsahy (<i>Scala musica</i> na čele Arky) a umístění do oktávy nechává zpěvákovi. Arca ho dělá dvěma způsoby:<br><b>Optimus</b> — „nejlepší“: celá melodie hlasu najednou tak, aby zůstala v rozsahu a měla co nejmenší skoky — plynulé linky.<br><b>Proximus</b> — „nejbližší“: každý tón co nejblíž předchozímu — linka se může vzdalovat k okraji rozsahu.`,
    en: `<b>Ambitus</b> — range. A digit gives only the degree, not the octave; Kircher gives each voice a range (<i>Scala musica</i> on the front of the ark) and leaves the octave to the singer. The ark does it in two ways:<br><b>Optimus</b> — “best”: the voice's whole melody at once, kept in range with the smallest leaps — smooth lines.<br><b>Proximus</b> — “nearest”: each note as close as possible to the previous one — the line may drift to the edge of the range.`,
    src: [S.plate],
  },
  claves: {
    cs: `<b>Claves</b> — klíče a s nimi rozsahy hlasů, jak je dává <i>Scala musica</i> na čele Arky.<br><b>Naturales</b> — „přirozené“: C1, C3, C4, F4; běžné polohy (Cantus c′–f″, Bassus F–b).<br><b>Metabolicae</b> — „proměněné“ (řec. <i>metabolé</i>, změna; tzv. chiavette): G2, C2, C3, F3; všechny hlasy asi o tercii výš — jasnější, světlejší zvuk.`,
    en: `<b>Claves</b> — clefs, and with them the voice ranges given by the <i>Scala musica</i> on the front of the ark.<br><b>Naturales</b> — “natural”: C1, C3, C4, F4; the ordinary positions (Cantus c′–f″, Bassus F–b).<br><b>Metabolicae</b> — “changed” (Greek <i>metabolē</i>, change; the so-called chiavette): G2, C2, C3, F3; every voice about a third higher — a brighter sound.`,
    src: [S.plate],
  },
  tabulae: {
    cs: `<b>Tabulae</b> — tabulky. Tisk z roku 1650 má v číslicích a rytmech tiskové chyby (chybějící tečka, číslice navíc…), které dávají disonance nebo nestejně dlouhé hlasy.<br><b>Editio 1650</b> — „vydání 1650“: hraje se přesně podle tisku, i s chybami.<br><b>Emendatae</b> — „opravené“: použije se oprava; každá je doložena (test konsonance, srovnání hlasů) a v tabulce označena vlnovkou. Porušené permutace se pak nelosují.`,
    en: `<b>Tabulae</b> — tables. The 1650 print has misprints in its digits and rhythms (a missing dot, a digit too many…) that give dissonances or voices of unequal length.<br><b>Editio 1650</b> — “1650 edition”: played exactly as printed, misprints included.<br><b>Emendatae</b> — “emended”: the correction is used; each is argued (consonance test, comparison of voices) and marked with a wavy underline. Corrupt permutations are then left out of the lot.`,
    src: [S.mu],
  },
  ficta: {
    cs: `<b>Musica ficta</b> — „smyšlená hudba“: posuvky, které se v 17. stol. často nepsaly, ale zpívaly (např. zvýšený citlivý tón před finálou). Kircherova tabulka tónů je u některých stupňů uvádí (např. C♯ v tónu I).<br><b>Cum ficta</b> — „s fiktou“: tyto posuvky se hrají a nad notou jsou vyznačeny červeně.<br><b>Sine ficta</b> — „bez“: hraje se jen podle předznamenání; kadence zní archaičtěji. Úplná pravidla Kircher nedává.`,
    en: `<b>Musica ficta</b> — “feigned music”: accidentals that 17th-century singers often added without their being written (e.g. a raised leading note before the final). Kircher's tone table gives them for some degrees (e.g. C♯ in tone I).<br><b>Cum ficta</b> — “with ficta”: these accidentals are played and shown in red above the note.<br><b>Sine ficta</b> — “without”: only the key signature applies; cadences sound more archaic. Kircher gives no complete rules.`,
    src: [S.plate, S.ficta],
  },
  arcaPanel: {
    cs: `<b>II. Arca</b> — skříňka. Nahoře vnitřní strana víka s tabulkou tónů, dole tyče jednoho syntagmatu. Vytažená tyč je ta, kterou zvolený text používá; klepnutím na jinou ji jen prohlížíš. Vpravo je obsah tyče: sloupce, permutace číslic a rytmy, vedle výřez z tisku 1650. Během přehrávání se rozsvěcují znějící číslice v permutaci i v tabulce tónů.`,
    en: `<b>II. Arca</b> — the box. Above, the inside of the lid with the tone table; below, the rods of one syntagma. The pulled rod is the one the text uses; clicking another only shows it. On the right, the content of the rod: columns, digit permutations and rhythms, with a crop from the 1650 print. During playback the sounding digits light up in the permutation and in the tone table.`,
    src: [S.plate, S.hab],
  },
  tabula: {
    cs: `<b>Tabula tonorum</b> — tabulka tónů na víku Arky (rytina <i>Iconismus XIV</i>). Sloupec = tón I–XII, řádek = číslice 1–8: v průsečíku je nota. ♭ ve druhém řádku = tón má bé v předznamenání (<i>mollis</i>), ♮ = bez (<i>durus</i>). Červené posuvky mimo předznamenání jsou <i>ficta</i>. Klepnutím na číslo tónu ho zvolíš.`,
    en: `<b>Tabula tonorum</b> — the tone table on the ark's lid (the engraving <i>Iconismus XIV</i>). Column = tone I–XII, row = digit 1–8: the note is where they meet. ♭ in the second row = the tone has a flat in the signature (<i>mollis</i>), ♮ = none (<i>durus</i>). Red accidentals outside the signature are <i>ficta</i>. Click a tone's number to choose it.`,
    src: [S.plate, S.p(51, "mensa tonographica (jiná tabulka / a different table)")],
  },
  syntagma: {
    cs: `<b>Syntagma</b> — řec. „sestava, soubor“: skupina tyčí pro jeden sloh. Syntagma I (prostý sloh) má 12 tyčí — Pinax I–II pro prózu, III–XI pro verše; Syntagma II (florid) má 6 tyčí. Přepíná se volbou <b>Stylus</b>.`,
    en: `<b>Syntagma</b> — Greek “arrangement, set”: the group of rods for one style. Syntagma I (simple style) has 12 rods — Pinax I–II for prose, III–XI for verse; Syntagma II (florid) has 6 rods. Switch with <b>Stylus</b>.`,
    src: [S.p(60, "Syntagma I"), S.p(103, "Syntagma II")],
  },
  pinax: {
    cs: `<b>Pinax</b> — řec. πίναξ, „deska, tabulka“ (množ. <i>pinakes</i>): jedna dřevěná tyč Arky pro jeden druh verše. Má sloupce — v próze podle počtu slabik (<i>Col.</i>), u veršů podle pořadí verše ve sloce (<i>Stropha</i> I–IV). Ve sloupci je deset <b>permutací</b> (čtyři řádky číslic pro C, A, T, B) a řady rytmů. Arca z nich bere jednu permutaci a jeden rytmus pro každý řádek textu.`,
    en: `<b>Pinax</b> — Greek πίναξ, “board, tablet” (pl. <i>pinakes</i>): one wooden rod of the ark for one kind of verse. It has columns — in prose by the number of syllables (<i>Col.</i>), in verse by the line's place in the strophe (<i>Stropha</i> I–IV). Each column holds ten <b>permutations</b> (four rows of digits for C, A, T, B) and rows of rhythms. The ark takes one permutation and one rhythm for each line of text.`,
    src: [S.p(60, "Pinax I"), S.p(80, "Pinax III"), S.hab],
  },
  permutatio: {
    cs: `<b>Permutatio</b> — „obměna“: jeden z deseti rovnocenných čtyřhlasých zápisů ve sloupci. Kircher výběr nechává na uživateli — klepnutím permutaci (nebo rytmus <b>R</b>) zvolíš rukou (ve výsledku značka ᵐ = <i>manu</i>). Jiná permutace = jiná harmonie a melodie téhož verše. Číslice na načervenalém poli tvoří disonanci (průtah), červená vlnovka = tisková chyba. V prostém slohu rytmus (<b>R</b>) platí pro všechny hlasy, ve floridu má každý hlas vlastní.`,
    en: `<b>Permutatio</b> — “exchange, variant”: one of ten equivalent four-voice settings in the column. Kircher leaves the choice to the user — click a permutation (or a rhythm <b>R</b>) to choose by hand (marked ᵐ = <i>manu</i> in the result). Another permutation = another harmony and melody for the same line. Digits on a reddish ground form a dissonance (a suspension), a red wavy underline = misprint. In the simple style the rhythm (<b>R</b>) is shared by all voices; in the florid style each voice has its own.`,
    src: [S.p(60, "Pinax I")],
  },
  musica: {
    cs: `<b>III. Musica</b> — hudba: výsledek. <b>Mensuralis</b> ukazuje bílou menzurální notaci jako tisk 1650 (brevis □, semibrevis ◇, minima s nožičkou…, klíče C a F). <b>Moderna</b> přepisuje do moderních not s poloviční hodnotou. <b>Lege</b> („čti!“) přehraje skladbu na malých varhanách, <b>Siste</b> („zastav!“) ji zastaví; znějící noty se rozsvítí v osnově i v Arce. <b>Sors nova</b> („nový los“) vylosuje jiné permutace a rytmy.`,
    en: `<b>III. Musica</b> — music: the result. <b>Mensuralis</b> shows white mensural notation as in the 1650 print (breve □, semibreve ◇, minim with a stem…, C and F clefs). <b>Moderna</b> transcribes it into modern notes at half value. <b>Lege</b> (“read!”) plays the piece on a small organ, <b>Siste</b> (“stop!”) stops it; the sounding notes light up on the staff and in the ark. <b>Sors nova</b> (“a new lot”) draws other permutations and rhythms.`,
    src: [S.mensural, S.verovio],
  },
  sors: {
    cs: `<b>Sors</b> — los. Arca nemá kostky — Kircher nechává permutaci vybrat uživatele. Tady ji losuje počítač z čísla losu (je i v adrese stránky, takže stejný odkaz dá vždy stejnou skladbu). Řádek ukazuje pro každý verš tyč, sloupec, permutaci a rytmus; ᵐ = zvoleno rukou.`,
    en: `<b>Sors</b> — lot. The ark has no dice — Kircher leaves the choice of permutation to the user. Here the computer draws it from the lot number (it is in the page address too, so the same link always gives the same piece). The line shows rod, column, permutation and rhythm for each verse; ᵐ = chosen by hand.`,
  },
  exportus: {
    cs: `<b>MIDI</b> — čtyři stopy (hlasy) pro přehrání nebo úpravu v hudebním programu; slabiky jsou uloženy jako text písně. <b>MEI</b> — otevřený formát hudební notace (Music Encoding Initiative), který přečtou notační programy a Verovio; <i>ficta</i> v něm jsou redakční posuvky.`,
    en: `<b>MIDI</b> — four tracks (voices) to play or edit in a music program; the syllables are stored as lyrics. <b>MEI</b> — the open music-notation format of the Music Encoding Initiative, read by notation programs and Verovio; <i>ficta</i> are editorial accidentals in it.`,
    src: [S.mei, S.verovio],
  },
  ratio: {
    cs: `<b>IV. Ratio</b> — „počet, zdůvodnění“: krok za krokem, proč skladba vyšla takto — kterou tyč, sloupec, permutaci a rytmus Arca vzala, jak četla tón a menzuru, kde opravila tiskovou chybu — vždy s odkazem na stranu pramene.`,
    en: `<b>IV. Ratio</b> — “reckoning, reason”: step by step why the piece came out this way — which rod, column, permutation and rhythm the ark took, how it read the tone and mensuration, where it corrected a misprint — each with the page of the source.`,
  },
  cylindrus: {
    cs: `<b>Cylindrus phonotacticus</b> — válec, který „dotykem dává zvuk“ (řec. <i>phōnē</i> zvuk, lat. <i>tactus</i> dotyk): dřevěný válec s kolíky, který při otáčení tiskne klávesy varhan. Kircher ho popisuje v knize IX — <b>není to součást Arky</b>, ale dobová cesta, jak by se její skladba dala „přehrát strojem“. <b>Ex Arca</b> napíchá výsledek Arky, <b>Exemplum Kircheri</b> jeho vlastní ukázku ze s. 313; <b>Volve</b> („otáčej!“) válec roztočí.`,
    en: `<b>Cylindrus phonotacticus</b> — the cylinder that “sounds by touch” (Greek <i>phōnē</i> sound, Latin <i>tactus</i> touch): a pinned wooden cylinder that presses organ keys as it turns. Kircher describes it in book IX — <b>it is not part of the ark</b>, but a period way to let a machine play its music. <b>Ex Arca</b> pins the ark's result, <b>Exemplum Kircheri</b> his own example from p. 313; <b>Volve</b> (“turn!”) sets the cylinder going.`,
    src: [{ t: "MU II, p. 313", url: "https://www.e-rara.ch/i3f/v20/8404359/full/1600,/0/default.jpg" }, { t: "MU II, p. 315", url: "https://www.e-rara.ch/i3f/v20/8404361/full/1600,/0/default.jpg" }],
  },
};

export const qm = (key, label = "?") => `<button type="button" class="qm" data-help="${key}" aria-label="Nápověda / Help" aria-expanded="false">${label}</button>`;

// One popover for the whole page: opens on click/Enter and on hover (with a grace period to move into it and click a link).
export function initHelp(lang) {
  const pop = document.createElement("div");
  pop.id = "help-pop"; pop.className = "help-pop"; pop.setAttribute("role", "dialog"); pop.hidden = true;
  document.body.appendChild(pop);
  let owner = null, pinned = false, hideT = null;
  const close = () => { pop.hidden = true; owner?.setAttribute("aria-expanded", "false"); owner = null; pinned = false; };
  const open = (btn, pin) => {
    clearTimeout(hideT);
    const H = HELP[btn.dataset.help]; if (!H) return;
    if (owner !== btn) {
      owner?.setAttribute("aria-expanded", "false");
      const l = lang();
      pop.innerHTML = `<button type="button" class="x" aria-label="${l === "cs" ? "Zavřít" : "Close"}">×</button><div>${H[l]}</div>` +
        (H.src?.length ? `<p class="hsrc">${l === "cs" ? "Prameny" : "Sources"}: ${H.src.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.t}</a>`).join(" · ")}</p>` : "");
      pop.querySelector(".x").onclick = close;
      // size and place it before showing it, so it never widens the page (phones would zoom out)
      const vw = document.documentElement.clientWidth, r = btn.getBoundingClientRect(), w = Math.min(380, vw - 24);
      pop.style.width = w + "px";
      pop.style.left = Math.max(12, Math.min(r.left - 20, vw - w - 12)) + scrollX + "px";
      pop.hidden = false; owner = btn; btn.setAttribute("aria-expanded", "true");
      const below = r.bottom + scrollY + 8, h = pop.offsetHeight;
      pop.style.top = (r.bottom + h + 8 > innerHeight && r.top > h + 8 ? r.top + scrollY - h - 8 : below) + "px";
    }
    if (pin) pinned = true;
  };
  const later = () => { if (!pinned) { clearTimeout(hideT); hideT = setTimeout(close, 350); } };
  document.addEventListener("click", e => {
    const b = e.target.closest(".qm");
    if (b) { e.preventDefault(); e.stopPropagation(); if (owner === b && pinned) close(); else open(b, true); return; }
    if (!pop.hidden && !pop.contains(e.target)) close();
  }, true);
  document.addEventListener("mouseover", e => {
    const b = e.target.closest?.(".qm");
    if (b && matchMedia("(hover: hover)").matches && !pinned) open(b, false);
    else if (pop.contains(e.target)) clearTimeout(hideT);
  });
  document.addEventListener("mouseout", e => {
    if (e.target.closest?.(".qm") || pop.contains(e.target)) later();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !pop.hidden) { const o = owner; close(); o?.focus(); } });
  return { close };
}
