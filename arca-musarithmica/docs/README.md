# Arca musarithmica — project documents

Educational web re-enactment of Athanasius Kircher's composing ark (*Musurgia universalis*, Rome 1650),
with MIDI playback and period-style interface. **Status: design phase; working mockup of the whole of Syntagma I (Pinax I–XI: prose and ten metres), plus Kircher's pinned cylinder (book IX) as a second player.**

| Document | Content |
|---|---|
| [research/arca-structure.md](research/arca-structure.md) | how the ark works: syntagmata, pinakes, columns, permutations, tone table, ranges, ficta, gaps in Kircher's rules |
| [research/sources.md](research/sources.md) | primary sources, scans, literature, software — with access, licence and whether we may link or show it |
| [research/comparison.md](research/comparison.md) | our mockup against the existing implementations; period devices that could extend it (verified) |
| [research/transcription/](research/transcription/README.md) | our transcription of Pinax I–XI from the 1650 scan, blind re-reads, errata with evidence, generator of the mockup data |
| [architecture/architecture.md](architecture/architecture.md) | architecture proposal: modules, data format, engine API, GUI concept and visual language, tests, licensing, **open decisions D1–D8**, phases |
| [glossary.md](glossary.md) | Latin / Czech / English terms |
| [../app/index.html](../app/index.html) | working mockup in ebony-and-ivory style: engine `core.js`, data `data/`, UI `app.js`, tests `npm test` in `app/`; published at <https://richardlipka.github.io/machinae-mirabiles/arca-musarithmica/> |
