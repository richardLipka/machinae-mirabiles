# Eureka — stroj Johna Clarka na latinské verše (1845)

*[English](README.md)*

Webová simulace stroje Eureka. Postavil ho John Clark z Bridgwateru zhruba v letech 1830–1843 a roku 1845
ho vystavil v Londýně. Asi za minutu složí latinský hexametr a vyskládá ho písmeno po písmenu v šesti oknech na
průčelí. Originál je v Alfred Gillett Trust ve Streetu. Projekt patří do sbírky
[Machinae mirabiles](../README.cs.md), sbírky dobových strojů v tomto repozitáři.

**Živě:** <https://richardlipka.github.io/machinae-mirabiles/eureka/>

* **Průčelí podle rytiny z roku 1845:** ebenová skříň s bronzovým kováním, deska s nápisem a šest malých
  oken, ve kterých lišty ze slonoviny ukazují verš písmeno po písmenu. Po sejmutí přední desky jsou vidět
  celé lišty.
* **Minuta stroje** v pořadí dochovaného mechanismu (Sharples 2023 podle popisu konzervátora z roku 1970)
  a s tím, co viděli a slyšeli v *Illustrated London News* (19. 7. 1845):
  * válec hraje hymnu, deska klesá a všechny lišty klesají naráz, každá až na drát svého písmene;
  * pauza na opsání verše;
  * zvonek, pak deska stoupá a písmena se jedno po druhém vracejí do abecedy;
  * „drum kick“: každý buben se roztočí a zastaví na novém slově a kaleidoskop vytvoří obrazec právě
    „pojatého“ verše;
  * stroj se zastaví, pokud není vytažený stop. Závaží vystačí na pět cyklů, pak se musí natáhnout.

  Běží ve skutečné rychlosti, 4× nebo 15× rychleji.
* **Bubny a lišty:** na bubnech je 105 slov dochovaného stroje a lze je nastavit ručně. Zvětšená lišta
  ukazuje, jak délka drátu slova určí, které písmeno se objeví v okně. Lišty nesou Clarkovu abecedu
  A Æ B … O Œ P … Z, bez W.
* **Verš:** skandování po stopách (D D S S D S) s přestávkou, glosa slovo od slova a poznámky ke slovům s
  chybou v kvantitě nebo tvaru.
* **Šablona:** šest míst ve verši, jak je roku 1845 popsal P. A. Nuttall, a všechna slova na všech bubnech.
* **Verše z roku 1845:** všech třináct veršů otištěných v *Athenaeu* s odkazy na snímky stran a Clarkův
  vlastní příklad. Kliknutím se verš složí znovu; dva z nich mají slova, která na dochovaných bubnech nejsou.
* **Kolik veršů?** Počet veršů, verš za minutu a proč se stroj musel opakovat dřív, než tvrdili vystavovatelé
  (narozeninový paradox).
* **Opis** všech složených veršů, jak žádá nápis na stroji.

Slova bubnů jsou Blandfordovy seznamy dochovaného stroje (1963, znovu otištěné Sharplesem 2023), porovnané s
tiskem z roku 1845: 15 × 16 × 17 × 18 × 19 × 20 = 27 907 200 možných veršů.

Prameny s odkazy na strany, rozpory, existující implementace a co je rekonstrukce jsou v
[docs/research.md](docs/research.md). Návrh a rozhodnutí jsou v [docs/design.md](docs/design.md).

## Spuštění

Bez sestavení stačí servírovat `eureka/app/`, např. `python -m http.server -d eureka/app`.
Testy: `cd eureka/app && npm test` (Node 20+, bez závislostí). Ověřují, že:

* každé slovo otištěné roku 1845 je na svém bubnu, kromě *effera* a *opera*;
* každý verš se skanduje jako v tisku z roku 1845, s přestávkou po 3. slově;
* lišty každý verš vyskládají;
* lišty dosedají v abecedním pořadí a bubny se roztočí až po návratu lišt;
* cyklus trvá svou minutu.

## Licence

Kód MIT. Texty z roku 1845 a rytina z ILN jsou volné dílo. Fotografie dochovaného stroje jsou jen odkazované.
