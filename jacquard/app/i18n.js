// The strings drawn by script (the static ones are data-cs / data-en attributes in index.html).
import { PHASES } from "./weave.js";

const tieText = {
  cs: { straight: "opakované šňůrování: každý háček nese 4 nitě, vzor 8 háčků se opakuje 4× v šíři", point: "hrotové šňůrování: šňůry se v polovině obrátí, vzor se zrcadlí; krajní háčky mají po jedné šňůře na hrot" },
  en: { straight: "repeated tie: each hook carries 4 ends, the 8-hook design repeats 4× across the width", point: "point tie: the leashes turn back halfway, the design is mirrored; the end hooks have one leash at each point" },
};

export const T = {
  cs: {
    phase: { press: "čtení", lift: "zdvih", pick: "prohoz", lower: "spuštění", beat: "přiraz", turn: "další karta" },
    phaseLong: {
      press: "nosič vzoru se přitlačí k jehlám: kde je díra, jehla vnikne do ní; kde není, papír nebo karta jehlu odsune i s jejím háčkem",
      lift: "zdvih: Vaucanson a Jacquard zvednou nože a s nimi háčky, které na nich zůstaly; Bouchon a Falcon stáhnou hřeben se zachycenými háčky — vybrané nitě jdou nahoru, otevře se prošlup",
      pick: "člunek proběhne prošlupem: pod zvednutými nitěmi, nad spuštěnými; nosič vzoru odstoupí od jehel",
      lower: "nože (hřeben) se vrátí, háčky a nitě klesnou, prošlup se zavře a útek zůstane provázaný",
      beat: "bidlo s paprskem přirazí nový útek k okraji tkaniny na zavřený prošlup — přibyl jeden řádek vzoru",
      turn: "nosič vzoru se posune o jednu kartu (hranol se pootočí o čtvrt otáčky)",
    },
    actor: { m: "stroj", op: "pomocník", w: "tkadlec" },
    hooks: "háčky", harness: "šňůry", shed: "prošlup", batten: "bidlo", cloth: "tkanina",
    status: (c, m, ph) => `karta ${c + 1}/${m} · ${ph}`,
    ended: "konec pásky — stroj stojí; „Tkát“ pásku převine na začátek",
    end: "konec", sideL: "člunek vlevo", sideR: "člunek vpravo", card: "karta",
    medium: { prism: "hranol (válec)", cylinder: "děrovaný válec", tape: "papírová páska", cards: "karta, ruční pravítko", chain: "řetěz karet ↺", byHand: "přitlačí pomocník" },
    griffe: { up: "nože zdvihu ↑", down: "hřeben ↓ (šlapadlo)" }, needles: "jehly", springs: "pérová skříňka",
    comber: { up: "šňůrovací deska → osnova (2)", down: "šňůry → kladky → osnova (2)" },
    tie: tieText.cs,
    lifts: holeLifts => (holeLifts ? "díry zvednou" : "plná místa zvednou (díry ne)"),
    explain: (i, m, bits, verb, hooks, ends, n, W, tie) => `<p><b>Karta ${i + 1} z ${m}</b> <span class="bits">${bits}</span></p>
      <p><span class="arrow">→</span> ${verb} háčky <b>${hooks || "žádné"}</b></p>
      <p><span class="arrow">→</span> háčky zvednou osnovní nitě <b>${ends}</b> (${n} z ${W}): leží <i>nad</i> útkem a v řádku tkaniny je vidět jejich barva</p>
      <p><span class="arrow">→</span> ostatní nitě zůstanou dole, útek je přikryje svou barvou</p>
      <p class="hint">Karta tedy neříká nic o barvě ani o tvaru: řídí jen <b>které nitě jsou nahoře při jednom prohozu</b>. Vzor vznikne teprve z řady karet, z barev osnovy a útku a ze šňůrování (${tieText.cs[tie]}).</p>`,
    mealyIn: "karta c", mealyOut: W => `prošlup (${W} nití)`,
    state: (m, per) => `q = (fáze, karta mod ${m}, strana člunku) · ${PHASES.length}·${m}·2 stavů · perioda ${per} šlápnutí`,
    cardNo: (i, m) => `karta ${i + 1} z ${m}`,
    holeMeans: holeLifts => (holeLifts ? "Díra (černá) = háček se zvedne a jeho nitě budou nad útkem." : "Bouchon a Falcon zvedají plným místem: díra (černá) = háček zůstane dole."),
    planCap: (reps, endless) => (endless ? `Návrh: co řetěz utká (${reps}× dokola)` : "Návrh: co páska utká (jednou, pak konec)"),
    wovenCap: n => `Utkáno na stavu: ${n} ${n === 1 ? "prohoz" : n >= 2 && n <= 4 ? "prohozy" : "prohozů"} (nejnovější dole)`,
    wovenEmpty: "Zatím nic: spusťte Tkát nebo Prohoz ▸▸.",
    verdictOk: "Řetěz utká soudržnou tkaninu.",
    vWeft: (e, N) => `karta ${e.pick + 1}: útek ${e.value ? "pod" : "nad"} ${e.length === Infinity ? "všemi" : e.length} nitěmi (> k)`,
    vWarp: (e, N, h) => `háček ${h + 1}: nit ${e.value ? "nahoře" : "dole"} ${e.length === Infinity ? "při každém prohozu" : `${e.length} prohozů`} (> k)`,
    vApart: (hooks, picks) => (!picks ? `tkanina se rozpadne: ${hooks.includes(",") ? "nitě háčků" : "nitě háčku"} ${hooks} se nikde neprovážou a dají se z látky vytáhnout (Clapham)`
      : !hooks ? `tkanina se rozpadne: ${picks.includes(",") ? `útky karet ${picks} se nikde neprovážou a dají` : `útek karty ${picks} se nikde neprováže a dá`} se z látky vytáhnout (Clapham)`
      : `tkanina se rozpadne: vrstvu z háčků ${hooks} a karet ${picks} lze zvednout (Clapham)`),
    classes: [
      ["Karta (Σ)", "konečná množina {●,○}ⁿ s pevnými děrami na kolíky a šňůrování; zde n = 8, u Jacquarda 400 nebo 600"],
      ["Řetěz", "slovo z Σ⁺; nekonečný řetěz čte stroj jako periodické ω-slovo (c₁…c_m)^ω, Bouchonovu pásku jako konečné slovo c₁…c_m ⊣"],
      ["Stroj", "deterministický: výběr bez paměti (c ↦ c∘τ), stav = fáze cyklu (6) × poloha v řetězu (m) × strana člunku (2)"],
      ["Polarita", "Bouchon a Falcon zvedají plným místem (¬c∘τ), Vaucanson a Jacquard dírou (c∘τ): jen jiná strana téže tkaniny, platnost se nemění"],
      ["Platnost", "regulární jazyk: útková flotáž = omezení abecedy; osnovní flotáž = striktně lokálně testovatelný (okno k+1 karet); soudržnost (Clapham) závisí jen na <i>množině</i> použitých karet, ne na jejich pořadí; DFA = součin n automatů o 2k+1 stavech"],
      ["Pořadí", "karty jdou jedna za druhou a řetěz se točí dokola; dolní západka ho vrátí o kartu (vypárání prohozu). Opakované použití skupiny karet couváním popsala Lovelace (pozn. C, 1843)"],
    ],
    card400: (n) => `Skutečná karta stroje se 400 háčky: 51 řad po 8 dírách, velké díry pro kolíky hranolu na koncích a malé pro šňůrování. Naše hlava s 8 háčky je jen <b>jeden sloupec</b> takové karty (zvýrazněn, s právě čtenou kartou). Se 400 háčky a opakováním 4× řídí jedna karta 1 600 nití; tkaný portrét Jacquarda z roku 1839 prý potřeboval kolem 24 000 karet (číslo z druhotných pramenů).`,
  },
  en: {
    phase: { press: "read", lift: "lift", pick: "pick", lower: "lower", beat: "beat-up", turn: "next card" },
    phaseLong: {
      press: "the pattern carrier is pressed against the needles: where there is a hole the needle enters it; where there is none, paper or card pushes the needle back, and its hook with it",
      lift: "the lift: Vaucanson and Jacquard raise the knives and with them the hooks still on them; Bouchon and Falcon pull down the comb with the hooks it caught — the selected ends rise and the shed opens",
      pick: "the shuttle runs through the shed: under the lifted ends, over the lowered ones; the carrier draws back from the needles",
      lower: "the knives (the comb) return, hooks and ends fall, the shed closes and the weft stays interlaced",
      beat: "the batten and reed beat the new weft to the fell of the cloth on a closed shed — one more row of the pattern",
      turn: "the pattern carrier moves on by one card (the prism turns a quarter)",
    },
    actor: { m: "machine", op: "assistant", w: "weaver" },
    hooks: "hooks", harness: "harness", shed: "shed", batten: "batten", cloth: "cloth",
    status: (c, m, ph) => `card ${c + 1}/${m} · ${ph}`,
    ended: "end of the band — the loom stops; “Weave” rewinds it to the start",
    end: "end", sideL: "shuttle left", sideR: "shuttle right", card: "card",
    medium: { prism: "prism (cylinder)", cylinder: "perforated cylinder", tape: "paper band", cards: "card, hand bar", chain: "card chain ↺", byHand: "pressed by the assistant" },
    griffe: { up: "griffe knives ↑", down: "comb ↓ (treadle)" }, needles: "needles", springs: "spring box",
    comber: { up: "comber board → warp (2)", down: "cords → pulleys → warp (2)" },
    tie: tieText.en,
    lifts: holeLifts => (holeLifts ? "the holes lift" : "the solid places lift (not the holes)"),
    explain: (i, m, bits, verb, hooks, ends, n, W, tie) => `<p><b>Card ${i + 1} of ${m}</b> <span class="bits">${bits}</span></p>
      <p><span class="arrow">→</span> ${verb} hooks <b>${hooks || "none"}</b></p>
      <p><span class="arrow">→</span> the hooks lift warp ends <b>${ends}</b> (${n} of ${W}): they lie <i>over</i> the weft and their colour shows in the row of cloth</p>
      <p><span class="arrow">→</span> the other ends stay down and the weft covers them with its colour</p>
      <p class="hint">So a card says nothing about colour or shape: it controls only <b>which ends are up for one pick</b>. The pattern comes from the sequence of cards, the colours of warp and weft, and the harness tie (${tieText.en[tie]}).</p>`,
    mealyIn: "card c", mealyOut: W => `shed (${W} ends)`,
    state: (m, per) => `q = (phase, card mod ${m}, shuttle side) · ${PHASES.length}·${m}·2 states · period ${per} strokes`,
    cardNo: (i, m) => `card ${i + 1} of ${m}`,
    holeMeans: holeLifts => (holeLifts ? "A hole (black) = the hook rises and its ends lie over the weft." : "Bouchon and Falcon lift by the solid place: a hole (black) = the hook stays down."),
    planCap: (reps, endless) => (endless ? `Design: what the chain weaves (${reps}× round)` : "Design: what the band weaves (once, then it ends)"),
    wovenCap: n => `Woven on the loom: ${n} pick${n === 1 ? "" : "s"} (newest at the bottom)`,
    wovenEmpty: "Nothing yet: press Weave or Pick ▸▸.",
    verdictOk: "The chain weaves a cloth that holds together.",
    vWeft: (e, N) => `card ${e.pick + 1}: weft ${e.value ? "under" : "over"} ${e.length === Infinity ? "all" : e.length} ends (> k)`,
    vWarp: (e, N, h) => `hook ${h + 1}: end ${e.value ? "up" : "down"} ${e.length === Infinity ? "at every pick" : `for ${e.length} picks`} (> k)`,
    vApart: (hooks, picks) => (!picks ? `the cloth falls apart: the ends of hook${hooks.includes(",") ? "s" : ""} ${hooks} interlace nowhere and can be pulled out (Clapham)`
      : !hooks ? `the cloth falls apart: the pick${picks.includes(",") ? "s" : ""} of card${picks.includes(",") ? "s" : ""} ${picks} interlace nowhere and can be pulled out (Clapham)`
      : `the cloth falls apart: a layer of hooks ${hooks} and cards ${picks} lifts off (Clapham)`),
    classes: [
      ["Card (Σ)", "a finite set {●,○}ⁿ with fixed peg and lacing holes; here n = 8, on a Jacquard 400 or 600"],
      ["Chain", "a word in Σ⁺; the endless chain is read as the periodic ω-word (c₁…c_m)^ω, Bouchon's band as the finite word c₁…c_m ⊣"],
      ["Machine", "deterministic: selection without memory (c ↦ c∘τ); state = phase of the cycle (6) × place in the chain (m) × shuttle side (2)"],
      ["Polarity", "Bouchon and Falcon lift by the solid place (¬c∘τ), Vaucanson and Jacquard by the hole (c∘τ): only the other face of the same cloth; validity does not change"],
      ["Validity", "a regular language: weft floats = a restriction of the alphabet; warp floats = strictly locally testable (a window of k+1 cards); holding together (Clapham) depends only on the <i>set</i> of cards used, not on their order; DFA = product of n automata of 2k+1 states"],
      ["Order", "the cards follow one another and the chain goes round; the lower catch turns it back by a card (to unpick a pick). Using a group of cards again by backing was described by Lovelace (Note C, 1843)"],
    ],
    card400: (n) => `A real card of a 400-hook machine: 51 rows of 8 holes, large holes for the prism pegs at the ends and small ones for the lacing. Our 8-hook head is just <b>one column</b> of such a card (highlighted, with the card being read). With 400 hooks and a fourfold repeat one card controls 1,600 ends; the woven portrait of Jacquard of 1839 is said to have needed about 24,000 cards (a figure from secondary sources).`,
  },
};
