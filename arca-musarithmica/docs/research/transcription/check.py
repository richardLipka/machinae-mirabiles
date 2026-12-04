# Self-check for a transcribed pinax JSON:  python -I check.py s1/IV.json
# Checks structure, digit range, row lengths, rhythm note counts and simple-style consonance.
# A flagged sonority is NOT to be "fixed": re-inspect the scan; keep the printed reading if it is really printed.
import json, sys, re

def deg(d): return (d - 1) % 7
def triad(ds):
    s = {deg(d) for d in ds}
    return any(s <= {r % 7, (r + 2) % 7, (r + 4) % 7} for r in range(7))
def sonority_ok(rows, i):
    col = [r[i] for r in rows]
    if triad(col): return True
    for v in range(4):
        rest = [c for k, c in enumerate(col) if k != v]; row = rows[v]
        prep = i > 0 and deg(row[i - 1]) == deg(row[i])
        res = i + 1 < len(row) and deg(row[i + 1]) == (deg(row[i]) - 1) % 7
        if triad(rest) and prep and res: return True
    return False

VAL = re.compile(r'^(Lg|Br|Sb|Mn|Sm|Fs)(D?)(R?)$')
p = json.load(open(sys.argv[1], encoding='utf-8'))
problems = 0
for ci, c in enumerate(p['columns']):
    n = c['syllables']
    for pi, v in enumerate(c['vperms']):
        rows = v.split(' ')
        if len(rows) != 4 or any(len(r) != n for r in rows) or any(ch not in '12345678' for r in rows for ch in r):
            print(f'STRUCT col {ci} perm {pi}: {v!r} (expect 4 rows of {n} digits 1-8)'); problems += 1; continue
        rows = [[int(ch) for ch in r] for r in rows]
        bad = [i for i in range(n) if not sonority_ok(rows, i)]
        if bad: print(f'DISSONANT col {ci} ({c.get("label","")}) perm {pi}: {v}  positions {bad} -> re-check the scan'); problems += 1
    for m, lst in c.get('rperms', {}).items():
        for ri, r in enumerate(lst):
            toks = r.split(' ')
            if any(not VAL.match(t) for t in toks):
                print(f'RHYTHM-TOKEN col {ci} {m} row {ri}: {r!r}'); problems += 1; continue
            notes = sum(1 for t in toks if not t.endswith('R'))
            if notes != n: print(f'RHYTHM-COUNT col {ci} {m} row {ri}: {r!r} has {notes} notes, column has {n} syllables'); problems += 1
cols = p['columns']
if len(cols) > 1:
    same = all(c.get('rperms') == cols[0].get('rperms') for c in cols[1:])
    print('rhythm tables identical in all columns:', same)
print('columns', len(cols), 'vperms', [len(c['vperms']) for c in cols],
      'rperms', [{m: len(l) for m, l in c.get('rperms', {}).items()} for c in cols])
print('PROBLEMS', problems)
