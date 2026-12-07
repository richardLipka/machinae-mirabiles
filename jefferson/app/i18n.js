// The strings drawn by script (the static ones are data-cs / data-en attributes in index.html).
// `D` is the device in use: { id, n (wheels), sides }.
const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
const big = (v, lang) => (v >= 1e6 ? (lang === "cs" ? "≥ 1 000 000" : "≥ 1,000,000") : v.toLocaleString(lang));

export const T = {
  cs: {
    parts: {
      jefferson: { head: "hlava", nut: "matice" },
      bazeries: { head: "vidlice", nut: "rýhovaný disk" },
    },
    pos: "místo", wheelNo: "kotouč č.",
    letters: (D, n, b, figs, nums) => `${n} ${plural(n, "písmeno", "písmena", "písmen")} → ${b} ${plural(b, "blok", "bloky", "bloků")} po ${D.n}` +
      (figs ? ` · ${figs} ${plural(figs, "číslice vynechána", "číslice vynechány", "číslic vynecháno")}: napište čísla slovy` : "") +
      (nums ? ` · ${nums} ${plural(nums, "číslo zapsáno", "čísla zapsána", "čísel zapsáno")} písmeny mezi KK` : ""),
    block: (j, b) => `blok ${j + 1} z ${b}`,
    noText: "žádná písmena",
    line: (D, r) => (r === 0 ? (D.id === "bazeries" ? "řádek u vidlice" : "nastavený řádek") : `+${r}`),
    status: {
      idle: "Kotouče jsou navlečené v pořadí klíče. Nastavte řádek, nebo otáčejte kotouči sami: klepnutím na písmeno ho kotouč přetočí na nastavený řádek; kotouč vybraný klávesou Tab se otáčí šipkami ↑↓.",
      turning: i => `otáčím ${i + 1}. kotoučem…`,
      setEnc: D => (D.id === "bazeries"
        ? `Zpráva je nastavená v řádku u vidlice a kotouče drží zajišťovací tyčka. Válec ukazuje ${D.sides - 1} dalších řádků: šifrou je kterýkoli z nich, „podle libosti a rozmaru šifranta“.`
        : `Zpráva je nastavená v jednom řádku a utažená maticí. Válec ukazuje ${D.sides - 1} dalších řádků: opište kterýkoli z nich.`),
      setDec: D => (D.id === "bazeries"
        ? `Šifra je nastavená u vidlice. Hledejte kolem válce řádek, který dává smysl: „jen jeden z nich tvoří slova, která mají smysl“.`
        : `Šifra je nastavená v jednom řádku. Prohlédněte ${D.sides - 1} dalších řádků a vyberte ten, který dává smysl.`),
      moved: "Řádek už neodpovídá bloku (kotouč se pohnul). Nastavte ho znovu.",
      chosenEnc: (r, j) => `Blok ${j + 1}: opsán řádek +${r}.`,
      chosenDec: (r, j) => `Blok ${j + 1}: přečten řádek +${r}.`,
    },
    short: why => (why === "len"
      ? "Krátký zbytek: Bazeries radí vzít šifru z řádku těsně nad vidlicí nebo pod ní, aby ji adresát našel, i když pár písmen na pohled nic neříká."
      : "Mnoho písmen za čísla: Bazeries radí vzít šifru z řádku těsně nad vidlicí nebo pod ní."),
    pending: "…",
    rowsHeadEnc: "Řádky válce: opište kterýkoli kromě nastaveného",
    rowsHeadDec: "Řádky válce: který dává smysl?",
    best: "nejlepší podle skóre",
    keyCount: (D, digits, lg) => (D.id === "bazeries"
      ? `Pořadí 20 kotoučů je 20! = ${digits} (log ${lg}). Bazeries: „deux quintillions en chiffres ronds, soit 2 unités suivies de 18 zéros“. Natočení kotoučů záměrně nepočítá, protože by dalo jen „zdánlivou hodnotu“.`
      : `Pořadí 36 kotoučů je 36! = ${digits} (log ${lg}). Jefferson: „372 with 39 cyphers (zeros)“, logaritmus 41.5705351.`),
    orderBad: D => `Pořadí musí obsahovat každé číslo 1–${D.n} právě jednou.`,
    wordBad: "Klíčové slovo musí obsahovat aspoň jedno písmeno.",
    keyChanged: "Klíč se změnil: dosavadní šifra a čtení se smazaly.",
    swapHint: i => `vybrán kotouč na místě ${i + 1}: klepněte na jiný a prohodí se`,
    wordRow: "slovo", numRow: "kotouč",
    curveX: "délka bloku (písmen)",
    curveTip: (n, v) => `${n} ${plural(n, "písmeno", "písmena", "písmen")}: ${Math.round(v * 100)} %`,
    curveNow: n => `Svislá čára: délka právě nastaveného bloku (${n}).`,
    attackNone: "Nejdřív zašifrujte zprávu (nebo vložte šifru) a zadejte začátek, který útočník zná nebo hádá.",
    attackShort: "Hádaný začátek je delší než blok; použije se jen jeho část.",
    attackRow: (k, empty, ways) => (empty ? `${empty} ${plural(empty, "místo", "místa", "míst")} bez kotouče` : `pasuje: ${big(ways, "cs")} přiřazení`),
    attackSum: (ks, L, ways, all) => (ks.length === 1
      ? `Projde jen posun +${ks[0]}. Pro prvních ${L} míst zbývá ${ways >= 1e6 ? "přes milion" : ways.toLocaleString("cs")} možných přiřazení kotoučů místo ${all} — a každý další blok se stejným klíčem je dál zúží.`
      : ks.length ? `Pasuje ${ks.length} posunů (${ks.map(k => "+" + k).join(", ")}): hádaný začátek je příliš krátký.` : "Nepasuje žádný posun: hádaný začátek ve zprávě není."),
    attackCand: "Kotouče, které na daném místě připadají v úvahu (zvýrazněný je ten skutečný):",
    decoded: "Čteno podle úmluvy s K:",
  },
  en: {
    parts: {
      jefferson: { head: "head", nut: "nut" },
      bazeries: { head: "fork", nut: "knurled disk" },
    },
    pos: "place", wheelNo: "wheel no.",
    letters: (D, n, b, figs, nums) => `${n} letter${n === 1 ? "" : "s"} → ${b} block${b === 1 ? "" : "s"} of ${D.n}` +
      (figs ? ` · ${figs} figure${figs === 1 ? "" : "s"} left out: write numbers in words` : "") +
      (nums ? ` · ${nums} number${nums === 1 ? "" : "s"} written as letters between KK` : ""),
    block: (j, b) => `block ${j + 1} of ${b}`,
    noText: "no letters",
    line: (D, r) => (r === 0 ? (D.id === "bazeries" ? "the line at the fork" : "the set line") : `+${r}`),
    status: {
      idle: "The wheels are strung in the order of the key. Set the line, or turn the wheels yourself: clicking a letter turns its wheel to bring it to the set line; a wheel reached with Tab turns with the ↑↓ keys.",
      turning: i => `turning wheel ${i + 1}…`,
      setEnc: D => (D.id === "bazeries"
        ? `The message is set on the line at the fork, the wheels held by the locking rod. The cylinder shows ${D.sides - 1} other lines: the cipher is any one of them, “at the will and whim of the encipherer”.`
        : `The message is set on one line and fixed with the nut. The cylinder shows ${D.sides - 1} other lines: copy any one of them.`),
      setDec: D => (D.id === "bazeries"
        ? `The cipher is set at the fork. Look round the cylinder for the line that makes sense: “only one of these lines forms words that have a meaning”.`
        : `The cipher is set on one line. Examine the other ${D.sides - 1} lines and take the one that makes sense.`),
      moved: "The line no longer matches the block (a wheel has moved). Set it again.",
      chosenEnc: (r, j) => `Block ${j + 1}: line +${r} copied.`,
      chosenDec: (r, j) => `Block ${j + 1}: line +${r} read.`,
    },
    short: why => (why === "len"
      ? "A short remainder: Bazeries advises taking the cipher from the line just above or below the fork, so that the correspondent finds it even if a few letters mean nothing at sight."
      : "Many letters for numbers: Bazeries advises taking the cipher from the line just above or below the fork."),
    pending: "…",
    rowsHeadEnc: "The lines of the cylinder: copy any but the set one",
    rowsHeadDec: "The lines of the cylinder: which one makes sense?",
    best: "best by score",
    keyCount: (D, digits, lg) => (D.id === "bazeries"
      ? `The orders of 20 wheels number 20! = ${digits} (log ${lg}). Bazeries: “deux quintillions en chiffres ronds, soit 2 unités suivies de 18 zéros”. He leaves out the turning of the wheels on purpose, as it would give only an “illusory value”.`
      : `The orders of 36 wheels number 36! = ${digits} (log ${lg}). Jefferson: “372 with 39 cyphers (zeros)”, logarithm 41.5705351.`),
    orderBad: D => `The order must hold every number 1–${D.n} exactly once.`,
    wordBad: "The key word must contain at least one letter.",
    keyChanged: "The key has changed: the cipher and readings so far were cleared.",
    swapHint: i => `wheel at place ${i + 1} picked: click another to swap them`,
    wordRow: "word", numRow: "wheel",
    curveX: "length of the block (letters)",
    curveTip: (n, v) => `${n} letter${n === 1 ? "" : "s"}: ${Math.round(v * 100)} %`,
    curveNow: n => `Vertical line: the length of the block now set (${n}).`,
    attackNone: "First encipher a message (or paste a cipher) and give a beginning the attacker knows or guesses.",
    attackShort: "The guessed beginning is longer than the block; only part of it is used.",
    attackRow: (k, empty, ways) => (empty ? `${empty} place${empty === 1 ? "" : "s"} without a wheel` : `fits: ${big(ways, "en")} assignment${ways === 1 ? "" : "s"}`),
    attackSum: (ks, L, ways, all) => (ks.length === 1
      ? `Only offset +${ks[0]} fits. For the first ${L} places ${ways >= 1e6 ? "over a million" : ways.toLocaleString("en")} assignment${ways === 1 ? "" : "s"} of wheels remain instead of ${all} — and every further block under the same key narrows them again.`
      : ks.length ? `${ks.length} offsets fit (${ks.map(k => "+" + k).join(", ")}): the guessed beginning is too short.` : "No offset fits: the guessed beginning is not in the message."),
    attackCand: "The wheels possible at each place (the true one is marked):",
    decoded: "Read by the K convention:",
  },
};
