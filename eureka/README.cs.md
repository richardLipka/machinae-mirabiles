# Eureka — stroj Johna Clarka na latinské verše (1845)

*[English](README.md)*

Webová simulace stroje Eureka. Postavil ho John Clark z Bridgwateru zhruba v letech 1830–1843 a roku 1845
ho vystavil v Londýně. Asi za minutu složí latinský hexametr a vyskládá ho písmeno po písmenu v okně na
průčelí. Originál je v Alfred Gillett Trust ve Streetu. Projekt patří do sbírky
[Machinae mirabiles](../README.cs.md), sbírky dobových strojů v tomto repozitáři.

**Živě:** <https://richardlipka.github.io/machinae-mirabiles/eureka/>

* **Průčelí podle rytiny z roku 1845:** ebenová skříň s bronzovým kováním, deska s nápisem a okno, ve kterém
  lišty ze slonoviny ukazují verš písmeno po písmenu. Po sejmutí přední desky jsou vidět celé lišty.
* **Minuta stroje** (*Illustrated London News*, 19. 7. 1845):
  * kaleidoskop vytvoří obrazec ve chvíli, kdy je verš „pojat“;
  * válec hraje hymnu, šest bubnů se otočí na svá slova a lišty padají;
  * pauza na opsání verše;
  * zvonek, pak se písmena vrátí do abecedy;
  * stroj se zastaví, pokud není vytažený stop.

  Běží ve skutečné rychlosti, 4× nebo 15× rychleji.
* **Bubny a lišty:** bubny lze nastavit ručně. Zvětšená lišta ukazuje, jak délka drátu slova určí, které
  písmeno se objeví v okně.
* **Verš:** skandování po stopách (D D S S D S) s přestávkou, glosa slovo od slova a poznámky ke slovům s
  chybou v kvantitě nebo tvaru.
* **Šablona:** šest míst ve verši, jak je roku 1845 popsal P. A. Nuttall, a všechna slova na všech bubnech.
* **Verše z roku 1845:** všech třináct veršů otištěných v *Athenaeu* s odkazy na snímky stran. Kliknutím se
  verš složí znovu.
* **Kolik veršů?** Počet veršů, verš za minutu a proč se stroj musel opakovat dřív, než tvrdili vystavovatelé
  (narozeninový paradox).
* **Opis** všech složených veršů, jak žádá nápis na stroji.

Na bubnech jsou přesně slova třinácti veršů otištěných roku 1845, což dává 990 000 možných veršů. Dochovaný
stroj jich má víc, ale jeho úplné seznamy slov jsou jen v moderních pracích chráněných autorským právem.

Prameny s odkazy na strany, rozpory, existující implementace a co je rekonstrukce jsou v
[docs/research.md](docs/research.md). Návrh a rozhodnutí jsou v [docs/design.md](docs/design.md).

## Spuštění

Bez sestavení stačí servírovat `eureka/app/`, např. `python -m http.server -d eureka/app`.
Testy: `cd eureka/app && npm test` (Node 20+, bez závislostí). Ověřují, že:

* každý otištěný verš jde nastavit na bubnech;
* každý verš se skanduje jako v tisku z roku 1845, s přestávkou po 3. slově;
* lišty každý verš vyskládají;
* cyklus trvá svou minutu.

## Licence

Kód MIT. Texty z roku 1845 a rytina z ILN jsou volné dílo. Fotografie dochovaného stroje jsou jen odkazované.
