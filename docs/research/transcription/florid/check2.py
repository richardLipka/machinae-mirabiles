# Self-check of one florid rod transcription (Syntagma II): python -I s2/check2.py s2/<PINAX>.json
import json, sys
from fractions import Fraction as F

VAL = {"Br": F(2), "Sb": F(1), "Mn": F(1, 2), "Sm": F(1, 4), "Fs": F(1, 8), "Sf": F(1, 16)}
V = "CATB"


def dur(tok):
    rest = tok.endswith("R")
    t = tok[:-1] if rest else tok
    dot = t.endswith("D")
    t = t[:-1] if dot else t
    if t not in VAL:
        raise ValueError(f"unknown token {tok!r}")
    return VAL[t] * (F(3, 2) if dot else 1), rest


def main(path):
    d = json.load(open(path, encoding="utf-8"))
    bad = total = 0
    for ci, col in enumerate(d["columns"]):
        for pi, p in enumerate(col["perms"]):
            total += 1
            msgs, sums = [], []
            if len(p["v"]) != 4 or len(p["r"]) != 4:
                msgs.append(f"needs 4 voices, has v{len(p['v'])} r{len(p['r'])}")
            else:
                for vi in range(4):
                    digits = p["v"][vi]
                    if not digits.isdigit() or any(c in "09" for c in digits):
                        msgs.append(f"{V[vi]}: digits must be 1-8: {digits!r}")
                    try:
                        toks = [dur(t) for t in p["r"][vi].split()]
                    except ValueError as e:
                        msgs.append(f"{V[vi]}: {e}"); continue
                    notes = sum(1 for _, r in toks if not r)
                    if notes != len(digits):
                        msgs.append(f"{V[vi]}: {len(digits)} digits but {notes} notes")
                    sums.append(sum(x for x, _ in toks))
                if len(sums) == 4 and len(set(sums)) > 1:
                    msgs.append("durations differ: " + ", ".join(f"{V[i]}={float(s):g}" for i, s in enumerate(sums)))
            if msgs:
                bad += 1
                print(f"col {ci} perm {pi}: " + "; ".join(msgs))
    print(f"{total} permutations, {total - bad} pass")


if __name__ == "__main__":
    main(sys.argv[1])
