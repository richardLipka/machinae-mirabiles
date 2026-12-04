# Arca musarithmica

*[English](README.md)*

Funkční webová rekonstrukce Kircherovy skládací skříňky *Arca musarithmica* z díla *Musurgia
universalis* (Řím 1650), sv. II, kniha VIII. Napíšete latinský text, označíte dlouhé slabiky a Arca ho
zhudební pro čtyři hlasy přesně tak, jak to dělal Kircherův uživatel: vytáhne tyč (*pinax*) pro dané
metrum, vylosuje permutaci číslic a rytmus, přečte číslice přes tabulku tónů na víku a rozmístí hlasy do
jejich rozsahů. Každý krok je ukázán i s odkazem na stránku pramene.

**Online:** <https://richardlipka.github.io/arca-musarithmica/>

**V tomto repozitáři také:** [Logické piano](logic-piano/README.cs.md), Jevonsův logický stroj z roku 1869, klávesa po klávese i s tyčemi a kolíky — <https://richardlipka.github.io/arca-musarithmica/logic-piano/>

* **Celé Syntagma I** — próza (Pinax I–II) a deset meter (Pinax III–XI), všech dvanáct tónů, tři menzury
  včetně menzurální perfekce, *musica ficta*, rozsahy hlasů podle rytiny (Iconismus XIV).
* **Syntagma II, florid sloh** (Pinax I–VI, s. 103–121): postupné nástupy, melismata, každý hlas
  s vlastním rytmem; text slabiku po slabice nebo jako incipit (Kircher pravidlo nedává). Všech 230
  permutací přepsáno a přečteno znovu; 22 tiskových chyb opraveno, 6 porušených permutací vyřazeno z losu.
  Kde hlavičky sloupců dělí tóny (Pinax IV), zpívají se verše mimo hlavní tón ve druhém tónu (*Tonus B*).
* **Exempla:** Kircherovy vlastní příklady (s. 78–122: *Nubibus atris*, *Vexilla Regis*, *Ave Regina*,
  *Amant venena*, *Iam satis terris*, *Gaudia mundi* …) s texty, tóny a menzurami, s musarithmy, které
  vytiskl, a s tím, jak se mají k jeho tabulkám; k tomu další nastavení textů volného díla.
* **Vlastní přepis** všech tabulek z tisku 1650 (e-rara, UB Basel, volné dílo), čtený dvakrát a tam, kde
  se čtení lišila, potřetí naslepo; tiskové chyby jsou zachovány a opravuje je vrstva errat, která uvádí
  důkaz (test konsonance, paralelní exempláře).
* **Výstup:** bílá menzurální notace nebo moderní notace (sazba [Verovio](https://www.verovio.org/), LGPL,
  načítaná z CDN), přehrávání na varhany, MIDI (čtyři stopy, slabiky jako text), stažení MEI 5,
  zdůvodnění „proč to vyšlo takto“.
* **Cylindrus phonotacticus** (jiný dobový pramen, kniha IX, s. 312–315): výstup Arcy nebo Kircherova
  vlastní čtyřhlasá ukázka napíchaná na jeho hudební válec a přehraná; ukázka je ověřena proti mřížce
  kolíků vytištěné na s. 315.
* Rozhraní česky a anglicky, dobový styl (eben, slonovina, písma IM Fell); „?“ u každého ovládacího prvku
  vysvětlí jeho latinský název, co dělá s hudbou, a odkáže na stranu pramene. Při přehrávání se rozsvěcují
  znějící noty v osnově a zároveň číslice na tyči i na víku.

## Spuštění

Bez sestavování. Složku `docs/mockup/` stačí servírovat libovolným statickým serverem, např.

```sh
python -m http.server 8000 --directory docs/mockup
```

a otevřít <http://localhost:8000/>. Testy (Node 22+): `cd docs/mockup && npm test`.

## Stroje v tomto repozitáři

Repozitář je malá sbírka dobových strojů, každý simulovaný podle vlastních pramenů:

| Stroj | Složka | Online |
|---|---|---|
| Arca musarithmica (Kircher, 1650) | [docs/mockup](docs/mockup) | <https://richardlipka.github.io/arca-musarithmica/> |
| Logické piano (Jevons, 1869) | [logic-piano](logic-piano/README.cs.md) | <https://richardlipka.github.io/arca-musarithmica/logic-piano/> |

Postup přidání dalšího stroje (složka `<stroj>/app` a `<stroj>/docs`, testy, záznam v `machines.json`)
popisuje [anglické README](README.md#adding-a-machine). Workflow pak stroj sám otestuje a publikuje na
`/<stroj>/`.

## Dokumenty

[docs/README.md](docs/README.md) — rešerše (anglicky): jak Arca funguje, prameny a jejich licence,
srovnání s existujícími implementacemi a dobovými zařízeními, přepis s erraty a návrh architektury.

## Prameny

Primárním pramenem je tisk z roku 1650, citovaný po stránkách v programu i v
[docs/research/sources.md](docs/research/sources.md); skeny jsou odkazované přes IIIF z
[e-rara](https://doi.org/10.3931/e-rara-26092). Ostatní implementace (*arca1650* A. A. Cashnera,
*Organum Mathematicum* J. Bumgardnera) a odborná literatura jsou citovány tamtéž. Cashnerův kód a data
nejsou licencovány k dalšímu užití a v repozitáři nejsou; sloužily jen k nalezení míst, která bylo třeba
znovu přečíst na skenu.

## Licence

Kód a dokumenty: MIT, viz [LICENSE](LICENSE). Přepsané tabulky reprodukují volné dílo. Značka
Západočeské univerzity / FAV v zápatí licencí pokryta není.

© 2026 [Richard Lipka](https://home.zcu.cz/~lipka/), [Katedra informatiky a výpočetní techniky
(KIV)](https://www.kiv.zcu.cz/cs), Fakulta aplikovaných věd, Západočeská univerzita v Plzni.
