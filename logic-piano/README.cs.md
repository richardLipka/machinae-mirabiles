# Logické piano — Jevonsův logický stroj (1869)

*[English](README.md)*

Webová simulace logického stroje W. Stanleyho Jevonse, tzv. „logického piana“. Je to první stroj, který
mechanicky vyvozoval logické závěry. Vznikl v Manchesteru roku 1869 a Královské společnosti byl předveden
20. ledna 1870. Originál je v History of Science Museum v Oxfordu (inv. 18230). Projekt patří do sbírky [Machinae mirabiles](../README.cs.md),
sbírky dobových strojů v tomto repozitáři; první je [Arca musarithmica](../arca-musarithmica/README.cs.md).

**Živě:** <https://richardlipka.github.io/machinae-mirabiles/logic-piano/>

* **21 kláves v Jevonsově pořadí:** Finis, Or, zrcadlově písmena podmětu, kopula „Is“, písmena přísudku, Or,
  Full Stop (Phil. Trans. 160, 1870, tab. XXXIII, obr. 4). Premisy se hrají klávesu po klávese, buď ručně,
  nebo se zahraje premisa zapsaná v Jevonsově notaci (`A = AB ·|· AC`, `A is B`).
* **Čelo, jak ho postavil:** 16 sloupců písmen za čtyřmi štěrbinami. Vyřazená kombinace je prázdný sloupec,
  protože její tyč sjela o půl palce. Po sejmutí dvířek je vidět, jak se lišty posouvají.
* **Mechanismus:** zjednodušený řez podle tabulí XXXII a XXXIV. Ukazuje dvojice tyčí přes válec, „záporné“
  kolíky písmen a páky. Čtyři polohy tyčí (§39) jsou popsané svým logickým významem a tažená páka i tyče, které
  zachytila, se zvýrazní.
* **Logika:**
  * logická abeceda a metoda nepřímého usuzování (*Pure Logic*, 1864) jako logická tabulka;
  * dotazy klávesami podmětu jako na stroji (§42);
  * čtení obsluhy: zjednodušený popis každého termínu, volitelně se jmény termínů. Tento krok Jevons
    nechával na uživateli a Venn s Bradleym mu to vytýkali;
  * rozpoznání premis, které si odporují.
* **Záznam a automatické odečítání:**
  * nad strojem se zapisuje každá zahraná premisa, a to v Jevonsově zápisu i moderně (`A = AB` → `A → A ∧ B ≡ A → B`);
  * tlačítko *Odečíst čelo* pod strojem dohraje rozehranou premisu a na čele zvýrazní viditelné sloupce;
  * nad každý prázdný sloupec napíše číslo premisy, která ho vyřadila, a vpravo od štěrbin ukáže, co mají všechny viditelné sloupce společné;
  * vysvětlí, co je vidět, a vypíše čtení termínů v dobovém i moderním zápisu a slovy, s premisami, ze kterých plynou; závěr, který neříká žádná premisa sama, označí jako nový;
  * při dotazu čte čelo štěrbinu po štěrbině.
* **Jevonsovy příklady:**
  * sylogismus i s dotazy;
  * sorites;
  * disjunktivní přísudek a podmět;
  * totožnost, hraná dvakrát (§50);
  * spor;
  * Booleova úloha z *Laws of Thought*.

  Každý je ověřený proti výsledku, který Jevons otiskl.

Prameny, popis mechanismu s odkazy na strany, rozpory v literatuře a existující implementace jsou v
[docs/research.md](docs/research.md). Návrh a rozhodnutí jsou v [docs/design.md](docs/design.md).

## Spuštění

Bez sestavení stačí servírovat `logic-piano/app/`, např. `python -m http.server -d logic-piano/app`.
Testy: `cd logic-piano/app && npm test` (Node 20+, bez závislostí).
