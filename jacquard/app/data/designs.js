// Point-paper designs for the 8-hook head: one string per card (= one pick), one character per hook,
// ● = a hole. The weaves are the elementary ones of Barlow 1878, ch. VI (pp. 98–100) and ch. XIII (the point
// harness, p. 164), laid out on 8 hooks. The three faulty chains are ours, made to show what the validator
// catches; the loom would weave them all the same.

const BARLOW = "https://archive.org/details/historyprinciple00barl";

export const DESIGNS = [
  {
    id: "plain", tie: "straight", cards: ["●○●○●○●○", "○●○●○●○●"],
    name: { cs: "plátno", en: "plain" },
    src: { cs: "Barlow 1878, kap. IV (s. 75–80): plátno, dvě brda střídavě", en: "Barlow 1878, ch. IV (pp. 75–80): plain cloth, two headles alternately" },
    url: BARLOW,
  },
  {
    id: "twill", tie: "straight", cards: ["●○○○●○○○", "○●○○○●○○", "○○●○○○●○", "○○○●○○○●"],
    name: { cs: "kepr 1/3", en: "twill 1/3" },
    src: { cs: "Barlow 1878, s. 98, obr. 49–50: útek jde pod každou čtvrtou nití, po čtyřech prohozech prošel všemi", en: "Barlow 1878, p. 98, Figs. 49–50: the weft passes under every fourth warp thread and has crossed them all after four picks" },
    url: BARLOW,
  },
  {
    id: "zigzag", tie: "straight", cards: ["●○○○●○○○", "○●○○○●○○", "○○●○○○●○", "○○○●○○○●", "○○●○○○●○", "○●○○○●○○"],
    name: { cs: "lomený kepr", en: "zigzag" },
    src: { cs: "Barlow 1878, s. 99, obr. 51–52: „kepr tkaný tam a zpět“", en: "Barlow 1878, p. 99, Figs. 51–52: “a twill worked backwards and forwards”" },
    url: BARLOW,
  },
  {
    id: "satinet", tie: "straight", cards: ["●○○○●○○○", "○○●○○○●○", "○●○○○●○○", "○○○●○○○●"],
    name: { cs: "satinet", en: "satinet" },
    src: { cs: "Barlow 1878, s. 99–100, obr. 53–54: přerušený kepr, na líci tři čtvrtiny nití", en: "Barlow 1878, pp. 99–100, Figs. 53–54: a broken twill with three-fourths of the threads on the face" },
    url: BARLOW,
  },
  {
    id: "satin", tie: "straight", cards: ["●○○○○○○○", "○○○●○○○○", "○○○○○○●○", "○●○○○○○○", "○○○○●○○○", "○○○○○○○●", "○○●○○○○○", "○○○○○●○○"],
    name: { cs: "atlas 8", en: "satin 8" },
    src: { cs: "Barlow 1878, s. 100: v atlasu leží na líci sedm osmin nití (krok 3)", en: "Barlow 1878, p. 100: in satin seven-eighths of the threads float on the face (step 3)" },
    url: BARLOW,
  },
  {
    id: "diamond", tie: "point", cards: ["●○○○●○○○", "○●○○○●○○", "○○●○○○●○", "○○○●○○○●", "○○●○○○●○", "○●○○○●○○"],
    name: { cs: "kosočtverce (hrotové šňůrování)", en: "diamonds (point tie)" },
    src: { cs: "Barlow 1878, s. 164, obr. 152–153: hrotový postroj zrcadlí vzor, takže kosočtverec stačí vyseknout napůl; zde lomený kepr na hrotovém šňůrování", en: "Barlow 1878, p. 164, Figs. 152–153: the point harness mirrors the design, so a diamond needs only half of it cut; here the zigzag on a point tie" },
    url: BARLOW,
  },
  {
    id: "allUp", tie: "straight", faulty: true, cards: ["●○●○●○●○", "●●●●●●●●", "○●○●○●○●", "●○●○●○●○"],
    name: { cs: "✘ vše nahoře", en: "✘ all up" },
    src: { cs: "Naše: karta proděravěná všude zvedne každý háček (Posselt s. 10) — útek leží celou šíří na rubu", en: "Ours: a card punched everywhere lifts every hook (Posselt p. 10) — the weft lies on the back across the whole width" },
  },
  {
    id: "never", tie: "straight", faulty: true, cards: ["●●●●●○●○", "●●●●○●○●"],
    name: { cs: "✘ nit nikdy dolů", en: "✘ end never down" },
    src: { cs: "Naše: háčky 1–4 jsou nahoře při každém prohozu, jejich nitě se s útkem nikdy neprovážou", en: "Ours: hooks 1–4 are up at every pick, so their ends never interlace with the weft" },
  },
  {
    id: "doubleCloth", tie: "straight", faulty: true, cards: ["●○○○●○○○", "●●●○●●●○", "○○●○○○●○", "●○●●●○●●"],
    name: { cs: "✘ dvě vrstvy", en: "✘ two layers" },
    src: { cs: "Naše: liché háčky tkají horní plátno, sudé dolní, a vrstvy se nikde neprovážou. Flotáže jsou krátké, a přesto se látka rozpadne (Clapham 1980)", en: "Ours: the odd hooks weave a top plain cloth, the even hooks a bottom one, and the layers never interlace. The floats are short, yet the cloth falls apart (Clapham 1980)" },
  },
];
