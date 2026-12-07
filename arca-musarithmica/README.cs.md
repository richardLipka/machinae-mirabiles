# Arca musarithmica

*[English](README.md)*

Funkční webová rekonstrukce Kircherovy skládací skříňky *Arca musarithmica* z díla *Musurgia
universalis* (Řím 1650), sv. II, kniha VIII. Napíšete latinský text, označíte dlouhé slabiky a Arca ho
zhudební pro čtyři hlasy přesně tak, jak to dělal Kircherův uživatel: vytáhne tyč (*pinax*) pro dané
metrum, vylosuje permutaci číslic a rytmus, přečte číslice přes tabulku tónů na víku a rozmístí hlasy do
jejich rozsahů. Každý krok je ukázán i s odkazem na stránku pramene.

**Online:** <https://richardlipka.github.io/machinae-mirabiles/arca-musarithmica/>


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
* **Dobová kritika** v poznámce „Quid est Arca?“: Swiftův slovní stroj z Lagada (*Gulliverovy cesty*, 1726,
  III, 5) s citací a s tím, čím se od Arky liší: Lagado losuje jednotlivá slova, Arca jen vyzkoušené fráze.

## Spuštění

Bez sestavování. Složku `arca-musarithmica/app/` stačí servírovat libovolným statickým serverem, např.

```sh
python -m http.server 8000 --directory arca-musarithmica/app
```

a otevřít <http://localhost:8000/>. Testy (Node 22+): `cd arca-musarithmica/app && npm test`.

## Dokumenty

[docs/README.md](docs/README.md) — rešerše (anglicky): jak Arca funguje, prameny a jejich licence,
srovnání s existujícími implementacemi a dobovými zařízeními, přepis s erraty a návrh architektury.

## Prameny

Primárním pramenem je tisk z roku 1650, citovaný po stránkách v programu i v
[arca-musarithmica/docs/research/sources.md](arca-musarithmica/docs/research/sources.md); skeny jsou odkazované přes IIIF z
[e-rara](https://doi.org/10.3931/e-rara-26092). Ostatní implementace (*arca1650* A. A. Cashnera,
*Organum Mathematicum* J. Bumgardnera) a odborná literatura jsou citovány tamtéž. Cashnerův kód a data
nejsou licencovány k dalšímu užití a v repozitáři nejsou; sloužily jen k nalezení míst, která bylo třeba
znovu přečíst na skenu.

## Licence

Kód a dokumenty: MIT, viz [LICENSE](../LICENSE). Přepsané tabulky reprodukují volné dílo. Značka
Západočeské univerzity / FAV v zápatí licencí pokryta není.

© 2026 [Richard Lipka](https://home.zcu.cz/~lipka/), [Katedra informatiky a výpočetní techniky
(KIV)](https://www.kiv.zcu.cz/cs), Fakulta aplikovaných věd, Západočeská univerzita v Plzni.
