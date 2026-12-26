"""Where the Hebrew and the English number the verses of Isaiah differently.

py -3 -X utf8 verse_numbers.py BHSA TAHOT METAV      METAV = atu-method/data/kjv-strongs"""
import collections, csv, re, sys
from pathlib import Path
from tfread import node_feature

BHSA, TAHOT, METAV = map(Path, sys.argv[1:4])
F = {n: node_feature(BHSA / f"{n}.tf") for n in ("otype", "book", "chapter", "verse")}
heb = collections.Counter(int(F["chapter"][n]) for n, t in F["otype"].items()
                          if t == "verse" and F["book"].get(n) == "Jesaia")
eng = collections.defaultdict(set)
with open(METAV / "MetaV_MainIndex.csv", encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        if r["BookID"] == "23":
            eng[int(r["Chapter"])].add(int(r["VerseNum"]))
print(f"{len(heb)} chapters compared; those where the BHSA and the King James have another number of verses:")
for c in sorted(heb):
    if heb[c] != len(eng[c]):
        print(f"  Isaiah {c}: Hebrew {heb[c]}, King James {len(eng[c])}")
pairs = dict.fromkeys(re.findall(r"^Isa\.(\d+\.\d+)\((\d+\.\d+)\)", TAHOT.read_text(encoding="utf-8"), re.M))
print("TAHOT, English (Hebrew):", ", ".join(f"{a} ({b})" for a, b in pairs))
