# Build arca-musarithmica/app/data/tables.js from our transcriptions of the 1650 print.
#   python -I arca-musarithmica/docs/research/transcription/gen_tables.py arca-musarithmica/app/data/tables.js
# Inputs (this folder): pinakes-I-II.json (Pinax I, II), <P>.json (Pinax IIIa…XI, one file per rod, first
# reading with its `uncertain` notes), resolutions.json (readings settled on the scan after the blind
# re-read, recheck_*.json), errata.json (misprints with evidence).
import json, sys, os, re
OUT = os.path.abspath(sys.argv[1])
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ORDER = ['I', 'II', 'IIIa', 'IIIb', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
BOX_I = [[1155, 860, 145, 1910], [1305, 860, 200, 1910], [1510, 860, 232, 1910], [1748, 860, 215, 1910], [1972, 860, 208, 1910]]
BOX_II = [[690, 840, 130, 1850], [860, 840, 158, 1850], [1055, 840, 192, 1850], [1295, 840, 176, 1850], [1525, 840, 200, 1850]]

def tones(s):
    if 'Omnibus' in s: return list(range(1, 13))
    t = [x for x in re.split(r'[.\s]+', s.replace('T.', '')) if x]
    return sorted({ROMAN.index(x) + 1 for x in t if x in ROMAN})

res = json.load(open('resolutions.json', encoding='utf-8')) if os.path.exists('resolutions.json') else {}
errata = json.load(open('errata.json', encoding='utf-8')) if os.path.exists('errata.json') else []
base = json.load(open('pinakes-I-II.json', encoding='utf-8'))
P, INFO, LEGAL = {}, {}, {}
for k, boxes in (('I', BOX_I), ('II', BOX_II)):
    P[k] = [{**c, 'label': f'Col. {ROMAN[i]}', 'box': boxes[i]} for i, c in enumerate(base[k])]
for k in ORDER[2:]:
    f = f'{k}.json'
    if not os.path.exists(f): continue
    d = json.load(open(f, encoding='utf-8'))
    cols = []
    for ci, c in enumerate(d['columns']):
        v = list(c['vperms'])
        for key, val in res.get(k, {}).get('v', {}).items():
            cc, pp = map(int, key.split('/'))
            if cc == ci: v[pp] = val
        r = {m: list(l) for m, l in c.get('rperms', {}).items() if l}
        for key, val in res.get(k, {}).get('r', {}).items():
            cc, m, rr = key.split('/')
            if int(cc) == ci: r[m][int(rr)] = val
        tn = c.get('tones', '') or ('Omnibus tonis, praesertim II. VI.' if k in ('IIIa', 'IIIb') else '')
        col = {'syllables': c['syllables'], 'label': c.get('label', f'Stropha {ROMAN[ci]}'), 'tones': tn,
               'vperms': v, 'rperms': r}
        if c.get('box'): col['box'] = c['box']
        if c.get('box2'): col['box2'] = c['box2']
        cols.append(col)
    P[k] = cols
    INFO[k] = {'la': d.get('heading', ''), 'page': d['page'], 'scanId': d['scanId']}
    lists = [tones(c['tones']) for c in cols if tones(c['tones'])]
    if lists: LEGAL[k] = sorted(set.intersection(*map(set, lists)))

lines = ['// Kircher, Musurgia universalis II (Rome 1650), book VIII, Syntagma I: Pinax I–XI.',
         '// Transcribed from the e-rara scan (UB Basel, kk I 9, doi:10.3931/e-rara-26092, Public Domain Mark).',
         '// PRINT READINGS: misprints are kept here; ERRATA_PRINT lists them with emendations.',
         '// Rhythms: Br brevis, Sb semibrevis, Mn minima, Sm semiminima, Fs fusa; suffix D dotted, R rest.',
         '// box = x,y,w,h of the column in the full-resolution scan page. Generated file - do not edit by hand.',
         'export const PINAKES = {']
for k in ORDER:
    if k not in P: continue
    lines.append(f'  {json.dumps(k)}: [')
    for c in P[k]:
        lines.append(f'    {{ syllables: {c["syllables"]}, label: {json.dumps(c["label"], ensure_ascii=False)},' +
                     (f' tones: {json.dumps(c["tones"])},' if c.get('tones') else '') +
                     (f' box: {json.dumps(c["box"])},' if c.get('box') else '') +
                     (f' box2: {json.dumps(c["box2"])},' if c.get('box2') else ''))
        lines.append(f'      vperms: {json.dumps(c["vperms"])},')
        lines.append('      rperms: {')
        for m, l in c['rperms'].items(): lines.append(f'        {m}: {json.dumps(l)},')
        lines.append('      } },')
    lines.append('  ],')
lines.append('};')
lines.append(f'export const PINAX_PRINT = {json.dumps(INFO, ensure_ascii=False)};')
lines.append(f'export const LEGAL_PRINT = {json.dumps(LEGAL)};')
lines.append('// Misprints in Pinax III–XI, print kept. Digits: {col, perm, voice, pos, print, emend, why} (dissonant as printed;')
lines.append('// why = evidence). Rhythm rows: {col, mensura, row, print, emend}. corrupt: left out of the lot. Indices 0-based.')
lines.append('export const ERRATA_PRINT = [')
for e in errata: lines.append(f'  {json.dumps(e, ensure_ascii=False)},')
lines.append('];')
open(OUT, 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
print('ok', {k: [len(c['vperms']) for c in v] for k, v in P.items()}, 'legal', LEGAL, 'errata', len(errata))
