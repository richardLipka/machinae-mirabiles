# Stav s děrnými kartami — Bouchon, Falcon, Vaucanson, Jacquard (Lyon 1725–1804)

*[English](README.md)*

Webová simulace tkalcovského stavu, jehož vzor řídí děrovaný nosič, ve čtyřech krocích: od papírové pásky
Basila Bouchona (1725) přes řetěz karet Jeana-Baptisty Falcona (1728) a válec Jacquese de Vaucansona (1745)
po hlavu Josepha-Marie Jacquarda (1804). Jedna karta je jeden prohoz útku: karta vybere háčky, háčky zvednou
své osnovní nitě, člunek proběhne pod nimi a řádek vzoru je utkán. Projekt patří do sbírky
[Machinae mirabiles](../README.cs.md), sbírky dobových strojů v tomto repozitáři.

**Živě:** <https://richardlipka.github.io/machinae-mirabiles/jacquard/>

* **Čtyři období na záložkách.** Každé kreslí svůj nosič (páska tlačená rukou, karta na desce, válec,
  hranol s nekonečným řetězem) a říká, kdo dělá který krok: pomocník, stroj, nebo tkadlec. Bouchon a Falcon
  zvedají *plným* místem, takže jejich hřeben se táhne **dolů** a tkanina ukazuje rub; Vaucanson a Jacquard
  zvedají dírou. Bouchonova páska končí, ostatní nosiče běží dokola. První dva stroje známe z Marinových
  modelů z roku 1855 a záložky to uvádějí.
* **Hlava stroje v řezu** s osmi jehlami a pružinami, osmi háčky, noži zdvihu, šňůrami a vodicí deskou.
  Najetím na háček se zvýrazní jeho jehla, šňůry i nitě.
* **Osnova shora.** Zvednuté nitě leží nad člunkem, spuštěné pod ním a každý přiraz přidá řádek tkaniny.
  Šňůrování může být opakované (8 háčků × 4 = 32 nití), nebo hrotové (28 nití, zrcadlený vzor).
* **Patrona = řetěz karet.** Řádek je karta, sloupec háček; klepnutím se díra proděraví nebo zalepí, karty
  lze přidat i odebrat. Vzory jsou Barlowovy z roku 1878 (plátno, kepr, lomený kepr, satinet, atlas a kosočtverec
  na hrotovém šňůrování), každý se stranou pramene, a k nim tři vadné řetězy.
* **Cyklus**: čtení → zdvih → prohoz → spuštění → přiraz → další karta, po fázích, po prohozech, nebo
  rychlé tkaní. Dolní západka otočí hranol o kartu zpět a tkadlec vypárá poslední prohoz.
* **Abstrakce vedle mechanismu:**
  * co řídí jedna karta, slovy i čísly, a stav jako Mealyho převodník s jediným stavem;
  * vlastní cyklus stroje jako kruh šesti stavů se stranou člunku a polohou v řetězu;
  * řetěz jako slovo formálního jazyka a jeho gramatika;
  * validátor: žádná nit nesmí ležet volně přes víc než *k* nití a látka se nesmí rozpadnout na vrstvy
    (Claphamovo kritérium). Stav by utkal i vadné řetězy; ověření je věc návrháře.
* **Skutečná karta** se 400 háčky (8 × 50 a otvory pro kolíky), aby bylo vidět, proč portrét potřebuje
  tisíce karet.
* **Je to konečný automat?** Ne: je to převodník, ne akceptor, a jeho paměť je na kartách. Cyklus má
  konečný stav, nosič lze číst i pozpátku a jazyky platných řetězů jsou regulární; podmíněný skok stroj
  nemá (Lovelace, poznámka C).

Prameny se stránkami, formální rozbor a co je rekonstrukce: [docs/research.md](docs/research.md). Návrh a
rozhodnutí: [docs/design.md](docs/design.md).

## Spuštění

Bez buildu. Stačí servírovat `jacquard/app/` libovolným statickým serverem, např.
`python -m http.server -d jacquard/app`. Testy: `cd jacquard/app && npm test` (Node 20+, bez závislostí).
Ověřují, že:

* díra zvedne právě nitě navázané na svůj háček a hrotové šňůrování vzor zrcadlí;
* Barlowovy vazby mají poměry, které uvádí (atlas ukazuje sedm osmin útku);
* dobré vzory dávají soudržnou látku a každý vadný řetěz selže ze svého důvodu;
* Claphamův test souhlasí s hrubou silou na všech látkách 3 × 3 a okna *k* + 1 karet rozhodují o flotážích
  (striktní lokalita);
* stav stroje je periodický s periodou 6 · lcm(*m*, 2);
* šest fází jde po sobě, Bouchonova páska skončí a západka vyjme jeden prohoz;
* polarita nemění žádný verdikt: jde jen o druhou stranu téže látky.

## Licence

Kód MIT. Barlow (1878), Posselt (1887) a Bell (1895) jsou volná díla; zobrazené dobové obrázky (Bellův
obr. 12 a tkaný portrét Jacquarda z roku 1839) jsou volné soubory z Wikimedia Commons. Fotografie
dochovaných stavů a modelů jsou jen odkazované.
