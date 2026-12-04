# Consonance test for digit misprints in the florid tables: when a voice prints one digit too many (or too few)
# for its notes, try every deletion (insertion) and rank the candidates by how long the voice then sounds a
# dissonance (2nd, 7th; 4th above the bass) against the other three voices. Tone-independent: digits are degrees.
#   python -I consonance.py IV.json 1 8 T          -> ranked candidates for that voice
import json, sys
from fractions import Fraction as F

VAL = {"Br": F(2), "Sb": F(1), "Mn": F(1, 2), "Sm": F(1, 4), "Fs": F(1, 8), "Sf": F(1, 16)}


def notes(digits, rhythm):
    """[(start, end, degree)] for the sung notes; None if digits and notes disagree."""
    out, t, d = [], F(0), 0
    for tok in rhythm.split():
        rest = tok.endswith("R")
        b = tok[:-1] if rest else tok
        dot = b.endswith("D")
        b = b[:-1] if dot else b
        v = VAL[b] * (F(3, 2) if dot else 1)
        if not rest:
            if d >= len(digits):
                return None
            out.append((t, t + v, int(digits[d]))); d += 1
        t += v
    return out if d == len(digits) else None


def diss(a, b, bass_is_b):
    iv = (a - b) % 7
    return iv in (1, 6) or (bass_is_b and iv == 3)


def score(perm_v, perm_r, vi):
    """Total time the voice vi is dissonant against any other voice."""
    me = notes(perm_v[vi], perm_r[vi])
    if me is None:
        return None
    total = F(0)
    for wi in range(4):
        if wi == vi:
            continue
        other = notes(perm_v[wi], perm_r[wi]) or []
        for s1, e1, d1 in me:
            for s2, e2, d2 in other:
                ov = min(e1, e2) - max(s1, s2)
                if ov > 0:
                    upper, lower = (d1, d2) if vi < wi else (d2, d1)
                    if diss(upper, lower, max(vi, wi) == 3):
                        total += ov
    return total


def candidates(perm, vi):
    v, r = list(perm["v"]), perm["r"]
    row, n = v[vi], sum(1 for t in r[vi].split() if not t.endswith("R"))
    cands = set()
    if len(row) == n + 1:
        cands = {row[:i] + row[i + 1:] for i in range(len(row))}
    elif len(row) == n - 1:
        cands = {row[:i] + str(d) + row[i:] for i in range(len(row) + 1) for d in range(1, 9)}
    out = []
    for c in cands:
        vv = v[:]; vv[vi] = c
        s = score(vv, r, vi)
        if s is not None:
            out.append((s, c))
    return sorted(out)


if __name__ == "__main__":
    path, col, perm, voice = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    d = json.load(open(path, encoding="utf-8"))
    P = d["columns"][col]["perms"][perm]
    print("print:", P["v"]["CATB".index(voice)])
    for s, c in candidates(P, "CATB".index(voice))[:8]:
        print(f"  {float(s):6.3f}  {c}")
