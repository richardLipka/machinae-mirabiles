# Machinae mirabiles

*[English](README.md)*

Podivuhodné stroje jsou skládací, logické, počítací a tkací stroje minulých staletí. Zde jsou znovu postavené jako
webové simulace přímo podle dobových popisů. Tabulky, klávesy, tyče a kolíky jsou přepsané z tisku a každý
krok odkazuje na stranu pramene. Testy ověřují, že stroj dává tytéž výsledky, jaké otiskl jeho vynálezce.
Každý stroj ukazuje, co počítá, i to, jak to dělají jeho pohyblivé části.

**Online:** <https://richardlipka.github.io/machinae-mirabiles/>

## Stroje

| Rok | Stroj | Autor | Druh | Složka |
|---|---|---|---|---|
| 1650 | [Arca musarithmica](https://richardlipka.github.io/machinae-mirabiles/arca-musarithmica/) | Athanasius Kircher, Řím | hudba | [arca-musarithmica/](arca-musarithmica/README.cs.md) |
| 1804 | [Stav s děrnými kartami](https://richardlipka.github.io/machinae-mirabiles/jacquard/) | Bouchon, Falcon, Vaucanson, Jacquard, Lyon | tkaní | [jacquard/](jacquard/README.cs.md) |
| 1845 | [Eureka](https://richardlipka.github.io/machinae-mirabiles/eureka/) | John Clark, Bridgwater | poezie | [eureka/](eureka/README.cs.md) |
| 1869 | [Logické piano](https://richardlipka.github.io/machinae-mirabiles/logic-piano/) | W. Stanley Jevons, Manchester | logika | [logic-piano/](logic-piano/README.cs.md) |

### Arca musarithmica (Řím 1650)

Kircherova skládací archa z *Musurgia universalis*, sv. II, kniha VIII. Je to skříň s dřevěnými tyčemi, která
skládá čtyřhlasou hudbu na latinský text bez znalosti kontrapunktu. Uživatel označí dlouhé slabiky. Archa
pak vytáhne tyč pro metrum, vylosuje permutaci číslic a rytmus, přečte číslice přes tabulku tónů na víku a
rozmístí hlasy do jejich rozsahů.

Simulace obsahuje:

* Syntagma I (próza a deset metrů) a Syntagma II (floridní styl), vše přepsané z tisku 1650.
* Kircherovy vlastní příklady.
* Výstup v menzurální nebo moderní notaci, přehrávání na varhany, MIDI a MEI.
* Kircherův kolíčkový válec z knihy IX.

Podrobnosti: [arca-musarithmica/README.cs.md](arca-musarithmica/README.cs.md).

### Stav s děrnými kartami (Lyon 1725–1804)

Tkalcovský stav, jehož vzor řídí děrovaný nosič, ve čtyřech krocích: Bouchonova papírová páska (1725),
Falconův řetěz karet (1728), Vaucansonův válec (1745) a Jacquardova hlava (1804). Každá karta je jeden
prohoz útku: její díry vyberou háčky, háčky zvednou své osnovní nitě a člunek utká jeden řádek vzoru.

Simulace obsahuje:

* Hlavu stroje v řezu a osnovu shora v šesti fázích cyklu pro každé ze čtyř období (kdo zvedá, zda dírou,
  nebo plným místem, a zda nosič končí).
* Editor karet a patronu s Barlowovými vazbami z roku 1878 a opakovaným nebo hrotovým šňůrováním. Náhled
  látky, kterou řetěz utká, vyznačí volné flotáže a vrstvy, které se rozpadají (Claphamovo kritérium), a
  vedle něj roste skutečně utkaná látka.
* Abstrakci vedle mechanismu: výběr nití jako funkci karty, cyklus jako kruh stavů a řetěz jako slovo
  formálního jazyka.
* Skutečnou kartu se 400 háčky a vysvětlení, jak se paměť a stavy dělí mezi stroj a řetěz karet.

Podrobnosti: [jacquard/README.cs.md](jacquard/README.cs.md).

### Eureka (Bridgwater 1845)

Stroj Johna Clarka na latinské verše, vystavený roku 1845 v Londýně. Asi za minutu složí daktylský hexametr
podle pevné gramatické šablony. Šest bubnů vybere šest slov a dřevěné lišty je vyskládají v šesti oknech
průčelí písmeno po písmenu. Mezitím kaleidoskop vytvoří obrazec a válec hraje hymnu.

Simulace obsahuje:

* Průčelí podle rytiny z *Illustrated London News* a celý minutový cyklus stroje.
* Bubny nastavitelné ručně a lištu s drátem, která ukazuje, jak se volí písmeno.
* Skandování, glosu a šablonu verše podle Nuttalla (1845).
* 105 slov z bubnů dochovaného stroje a všech třináct veršů otištěných roku 1845.
* Výpočet, kolik veršů stroj dokáže a kdy se začne opakovat.

Podrobnosti: [eureka/README.cs.md](eureka/README.cs.md).

### Logické piano (Manchester 1869)

Jevonsův logický stroj, první stroj, který mechanicky vyvozoval logické závěry (*Phil. Trans. R. Soc.* 160,
1870). Premisy se hrají na 21 klávesách v jeho pořadí: písmena subjektu, spona „Is“, písmena predikátu,
„Or“ a Full Stop. Tyče s negativními písmennými kolíky pak vyřadí kombinace čtyř termínů, které premisám
odporují, a na čele zůstane, co z nich plyne.

Simulace obsahuje:

* Čelo stroje tak, jak ho postavil.
* Zjednodušený řez mechanismem podle jeho tabulí.
* Logickou tabulku.
* Dotazy, čtení výsledku obsluhou a odhalení sporných premis.
* Všechny jeho příklady včetně Booleovy úlohy.

Podrobnosti: [logic-piano/README.cs.md](logic-piano/README.cs.md).

## Uspořádání a přidání stroje

Každý stroj je samostatný a s ostatními nesdílí žádný kód, jen odkaz na sbírku v patičce.

* Každý stroj má vlastní složku `<stroj>/` s těmito částmi:
  * `app/` obsahuje simulaci (statické ES moduly bez buildu) a testy v `app/tests/`;
  * `docs/` obsahuje prameny a návrh;
  * `README.md` a `README.cs.md`.
* Seznam strojů je v `machines.json`. Odtud se plní úvodní stránka sbírky (`site/`) i navigace v patičkách.
* Skript `node tools/build-site.mjs` zkontroluje seznam a sestaví web do `_site/`.
* Při každém pushi do `main` GitHub Actions spustí testy všech strojů, sestaví web a zveřejní ho na GitHub
  Pages.

Postup přidání nového stroje krok za krokem (pole v `machines.json`, patička, testy) je v
[anglickém README](README.md#adding-a-machine).

## Licence

Kód je pod licencí [MIT](LICENSE). Dobové prameny, podle nichž jsou stroje postavené, jsou volná díla.
README každého stroje uvádí, které obrázky se zobrazují a které jsou jen odkazované (např. muzejní
fotografie).
