# Jeffersonův válcový šifrátor (před 1802)

*[English](README.md)*

Webová simulace „projektu šifry“ Thomase Jeffersona: válec z bílého dřeva rozřezaný na 36 očíslovaných
kotoučů, na každém 26 písmen „zpřeházených a bez ladu“, navlečených na železnou osu v pořadí dohodnutém
s korespondentem. Zpráva se nastaví v jednom řádku a jako šifra se opíše kterýkoli z 25 dalších řádků.
Adresát nastaví šifru na svém válci a hledá řádek, který dává smysl. Druhá záložka ukazuje týž stroj, jak
ho roku 1891 znovu vynalezl Étienne Bazeries (viz níže). Projekt patří do sbírky
[Machinae mirabiles](../README.cs.md), sbírky dobových strojů v tomto repozitáři.

**Živě:** <https://richardlipka.github.io/machinae-mirabiles/jefferson/> (Bazeries:
<https://richardlipka.github.io/machinae-mirabiles/jefferson/#bazeries>)

* **Válec** zepředu: 36 kotoučů s místem na ose a číslem, inkoustové čáry mezi písmeny, hlava a matice.
  Klepnutím na písmeno se jeho kotouč přetočí tak, aby písmeno bylo v nastaveném řádku („otáčím
  1. kotoučem, až se ukáže písmeno y“); kotouč vybraný klávesou Tab se otáčí šipkami. Celým válcem lze
  otočit a prohlédnout i zadní polovinu obvodu.
* **Šifrování a dešifrování** po blocích 36 písmen. „Nastavit řádek“ otočí kotouči jeden po druhém; pak se
  opíše kterýkoli řádek, nebo ten, který padne. Při dešifrování se nastaví šifra a zobrazí se všech
  26 řádků se skóre, jak moc každý připomíná jazyk (dvojice písmen spočtené v *Gulliverových cestách*).
  Jeffersonův vlastní příklad je mezi předvolbami, s čísly vypsanými slovy.
* **Klíč**: pořadí kotoučů, které se prohazuje klepnutím nebo zadá číslicemi, a počet pořadí vedle
  Jeffersonova „372 a 39 nul“. Abecedy na kotoučích jsou vypsané.
* **Čtenář**: jak často je řádek s nejlepším skóre opravdu zpráva, podle délky bloku. U 36 písmen vždy,
  u jednoho až tří písmen dávají smysl i jiné řádky.
* **Jak ho prolomit**: kdo zná kotouče a uhodne začátek zprávy, u špatného posunu najde místo, na které
  žádný kotouč nepasuje. Zůstane jediný posun a na každém místě jen jeden či dva možné kotouče.
* **Paměť, stav a náhoda**: klíč je jediná trvalá paměť, stavem při práci je místo v bloku, náhodou jen
  volba řádku; smysl rozpozná čtenář, ne stroj.
* **Jeffersonův text** vedle stroje (s naším českým překladem), s vyznačeným krokem, který se právě dělá.

**Abecedy jsou naše.** Jefferson předepisuje, jak je vyrobit, ne která písmena kam patří, a žádná jeho sada
není známá. Naše jsou 36 permutací z pevného semínka (1802), žádné dvě stejné; semínko lze změnit.
Nedatovaná tabulka 30 zpřeházených abeced psaná jeho rukou (LoC, TJ Papers 128:22137) k válci patřit může;
zatím jsme ji nečetli. Studie proveditelnosti a rozhodnutí: [docs/feasibility.md](docs/feasibility.md).

### Bazeriesův válec (1891)

Druhá záložka sleduje Bazeriesovu knihu *Les chiffres secrets dévoilés* (Paříž 1901), Note VII
„Cryptographe cylindrique“, s. 250–261, s jeho abecedami ze s. 204–205:

* **20 kotoučů po 25 písmenech** (bez W: „pour chiffrer W, on chiffre deux V“) mezi pevným diskem
  s vidlicí, která ukazuje řádek, a rýhovaným diskem našroubovaným na druhém konci.
* **Jeho abecedy**, ne naše: tabulky 1–6 podle pravidla (abeceda, souhlásky a pak samohlásky, samohlásky po
  dvou mezi šesticemi souhlásek, vše i pozpátku) a 7–20 z hesel A–N („Allons enfants de la patrie…“,
  „Dieu protège la France“, „J'aime l'oignon frit à l'huile“, …). Jak z hesla vznikne abeceda, kniha
  neříká; rozhoduje obrázek na s. 252 (kotouče 1–20, řádek JE SUIS INDECHIFFRABLE): písmena hesla v pořadí,
  jak se poprvé objeví, a za nimi zbytek abecedy po řadě. Z toho vychází každý vytištěný řádek obrázku až na
  dvě písmena, která se od pravidla liší o jeden tah (E místo F, C místo G).
* **Klíč ze slova** opakovaného na dvacet písmen a očíslovaného písmeno po písmenu; jeho BATAILLON dává
  6.1.19.2.9.11.12.17.15.7.3.20.4.10.13.14.18.16.8.5.
* **Čísla a interpunkce mezi K**: KAK za tečku, KKCFAAKK za 2500 a zbytek jeho tabulky; text se přepíše
  před válcem a přečte zpět za ním.
* **Jeho pravidlo pro krátký zbytek**: zbude-li pět nebo šest písmen (nebo je řádek plný písmen za čísla),
  šifruje se řádkem těsně nad vidlicí nebo pod ní a tam se i čte.
* Čtenářem je model dvojic francouzských písmen spočtený ve Vernově *Cestě kolem světa za osmdesát dní*
  (1873), jak by šla na válec; panel útoku ukazuje, že jeho uspořádané abecedy povolí už kratšímu hádanému
  slovu než náhodné.
* Jeho francouzský text (volné dílo) s naším českým a anglickým překladem a obrázek ze s. 252 z volně
  dostupného skenu na Wikimedia Commons.

## Spuštění

Bez buildu. Stačí servírovat `jefferson/app/` libovolným statickým serverem, např.
`python -m http.server -d jefferson/app`. Testy: `cd jefferson/app && npm test` (Node 20+, bez závislostí).
Ověřují, že:

* 36 abeced je úplných, zpřeházených, žádné dvě stejné a dané semínkem;
* Jeffersonův příklad se nastaví do jednoho řádku kotouč po kotouči, y na prvním, o vedle něj;
* dešifrování vrací zprávu pro každý posun a každé pořadí, i přes více bloků;
* žádné písmeno se nezašifruje samo na sebe a v jednom bloku je posun na všech kotoučích stejný;
* 36! má 42 číslic a logaritmus 41.5705351, který uvádí Jefferson („372 with 39 cyphers“);
* skóre najde zprávu mezi 25 řádky u dlouhých bloků, u krátkých méně často;
* uhodnutý začátek o 14 písmenech nechá projít jen pravý posun a pravé kotouče jsou mezi kandidáty;
* Bazeriesových 20 abeced je úplných a různých, tabulky z hesel začínají svým heslem;
* obrázek ze s. 252 vyjde řádek po řádku (i se jmenovanými dvěma chybami o jeden tah);
* BATAILLON dá vytištěné pořadí a každý vytištěný příklad úmluvy s K vyjde tak, jak je vytištěný
  (2500, 15/100, 1er, 1°, 7e, „5, 6, 7, et 8“, n° 4, tečka i nový odstavec), i zpět;
* i s 25 písmeny na kotouči dešifrování vrací zprávu a žádné písmeno se nezašifruje samo na sebe.

Tabulku dvojic písmen a ukázkové texty vyrábí z textu *Gulliverových cest* z Project Gutenberg skript
`node jefferson/tools/gen-english.mjs <pg829.txt>`, francouzské z *Cesty kolem světa* skript
`node jefferson/tools/gen-french.mjs <pg800.txt>`.

## Licence

Kód MIT. Jeffersonův text je volné dílo; ediční poznámky *The Papers of Thomas Jefferson* (Princeton
University Press) jsou jen citované a odkazované. *Gulliverovy cesty* (1726), Bazeriesova kniha (1901), její obrázek
v `app/img/` a Vernův román (1873) jsou volná díla. Fotografie
dochovaného válce v National Cryptologic Museum a repliky v Monticellu jsou jen odkazované.
