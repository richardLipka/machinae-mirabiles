# For every pin our transcription of p.313 predicts, measure how much of its span is bright (pinned) on p.315.
# python -I cylinder_verify.py <8404361.jpg full resolution> <expected.json: [{key, at, len, voice}] from pinScore>
import sys, site, json; sys.path.append(site.getusersitepackages())
from PIL import Image
import numpy as np
g = np.asarray(Image.open(sys.argv[1]).convert('L')).astype(float)
TB = [862, 979, 1105, 1226, 1345, 1473, 1602, 1718, 1845, 1969, 2095, 2209, 2336, 2459, 2587, 2725]
KEYS = "F F# G G# A Bb B c c# d d# e f f# g g# a bb b c' c#' d' d#' e' f' f#' g' g#' a' bb' b' c'' c#'' d'' d#'' e''".split()
def ypos(s8):
    t = int(s8 // 8); f = (s8 - 8 * t) / 8
    return TB[t] + f * (TB[t + 1] - TB[t])
def bright(k, a, b):
    xc = int(388 + 57 * k + 29)
    ys = range(int(ypos(a)) + 3, int(ypos(b)) - 3)
    if len(ys) < 2: ys = range(int(ypos(a)), int(ypos(a)) + 4)
    best = 0
    for dx in range(-12, 13, 3):  # columns drift on the woodcut
        strip = g[list(ys), xc + dx - 3: xc + dx + 4]
        best = max(best, float((np.median(strip, axis=1) > 150).mean()))
    return best
exp = json.load(open(sys.argv[2]))
weak = []
for p in exp:
    b = bright(p["key"], p["at"], p["at"] + p["len"] - 0.25)
    p["b"] = round(b, 2)
    if b < 0.6: weak.append(p)
print(len(exp), "expected;", len(weak), "weak (<0.6 bright):")
for p in weak: print(f' t{int(p["at"]//8)+1} {p["voice"]} {KEYS[p["key"]]}({p["key"]}) @{p["at"]%8}+{p["len"]}  b={p["b"]}')

