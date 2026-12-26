"""Where the Hebrew of an Isaiah chapter divides, and where that falls in the King James English.

py -3 -X utf8 build.py 2 BHSA TAHOT MACULA BRIDGE

BHSA    biblical-corpora/bhsa/tf/2021
TAHOT   TAHOT_Isa-Mal.txt
MACULA  macula-hebrew/WLC/tsv/macula-hebrew.tsv
BRIDGE  atu-method/reviews/2026-12-26-isaiah/bridge.tsv (King James words, their numbers, italics, Strong's)

Reads isaiah-NN-match.txt (made by hand) and writes isaiah-NN-divisions.tsv beside this file.
Where the margin of the Hebrew reads other words (qere), the table has the margin's words, divided as in the text.
Text, accents and clauses come from the BHSA. TAHOT and MACULA only check the text and the accents.
Prints every check, and stops if the hand table does not fit the texts."""
import collections, csv, re, sys, unicodedata
from pathlib import Path
from tfread import edge_feature, node_feature

HERE = Path(__file__).parent
CH = int(sys.argv[1])
BHSA, TAHOT, MACULA, BRIDGE = map(Path, sys.argv[2:6])

# The dividing accents of the 21 prose books, with their customary grade (1 divides most; see README.md).
ACCENT = {
    "\u0591": ("atnah", 1), "\u0592": ("segolta", 2), "\u0593": ("shalshelet", 2),
    "\u0594": ("zaqef qatan", 2), "\u0595": ("zaqef gadol", 2), "\u0596": ("tifha", 2),
    "\u0597": ("revia", 3), "\u05ae": ("zarqa", 3), "\u0598": ("zarqa", 3), "\u0599": ("pashta", 3),
    "\u059a": ("yetiv", 3), "\u059b": ("tevir", 3),
    "\u059c": ("geresh", 4), "\u059d": ("geresh", 4), "\u059e": ("gershayim", 4),
    "\u05a1": ("pazer", 4), "\u059f": ("qarne para", 4), "\u05a0": ("telisha gedola", 4),
}
MUNAH, PASEQ, METEG, MAQQEF, SOF_PASUQ = "\u05a3", "\u05c0", "\u05bd", "\u05be", "\u05c3"
TYPE = {"InfC": "infinitive construct", "Ptcp": "participle", "NmCl": "no verb (nominal)",
        "Ellp": "verb left out (ellipsis)", "Voct": "vocative", "AjCl": "adjective", "InfA": "infinitive absolute",
        "CPen": "casus pendens", "Defc": "defective", "MSyn": "macrosyntactic sign", "Reop": "reopening", "XPos": "extraposition",
        "Unkn": "unknown"}
RELA = {"NA": "", "Attr": "relative", "Adju": "adjunct", "Coor": "coordinate with the one before",
        "ReVo": "goes with the vocative", "Cmpl": "complement", "Objc": "object", "Subj": "subject",
        "PreC": "predicate", "PrAd": "predicate adjunct", "Resu": "resumes an earlier word",
        "RgRc": "governed by the noun before", "Spec": "specifies the word before"}


def in_english(c, v):
    """The King James chapter and verse of a Hebrew verse, for the chapters in 2 Nephi (see verse_numbers.py)."""
    return (9, 1) if (c, v) == (8, 23) else (9, v + 1) if c == 9 else (c, v)


def in_hebrew(c, v):
    return (8, 23) if (c, v) == (9, 1) else (9, v - 1) if c == 9 else (c, v)


def bare(s):
    return re.sub("[^\u05d0-\u05ea]", "", unicodedata.normalize("NFD", s))


def accents(s):
    """All accents, dividing or not, without points; meteg left out, since editions differ on it."""
    s = "".join(c for c in unicodedata.normalize("NFD", s) if "\u0591" <= c <= "\u05ae")
    # A pashta written twice, on the stressed syllable and at the end: the first is coded either way.
    return re.sub("[\u05a8\u0599]\u0599", "\u0599\u0599", s)


# ---------- the Hebrew text, from the BHSA
feat = {n: node_feature(BHSA / f"{n}.tf") for n in
        ("otype", "book", "chapter", "verse", "g_word_utf8", "trailer_utf8", "typ", "rela", "qere_utf8")}
slots = edge_feature(BHSA / "oslots.tf")
verse_nodes = {int(feat["verse"][n]): n for n, t in feat["otype"].items()
               if t == "verse" and feat["book"].get(n) == "Jesaia" and feat["chapter"].get(n) == str(CH)}
if CH == 52:
    verse_nodes = {v: verse_nodes[v] for v in (1, 2)}      # 2 Nephi has only these two
heb, place = {}, {}                      # verse -> [(word, trailer)];  slot -> (verse, word number)
for v, node in sorted(verse_nodes.items()):
    heb[v], cur = [], ""
    for s in slots[node]:
        if s in feat["qere_utf8"]:
            print(f"margin reading at {CH}:{v}: text {feat['g_word_utf8'][s]}, margin {feat['qere_utf8'][s]}")
        cur += feat["qere_utf8"].get(s, feat["g_word_utf8"][s])
        while " " in cur:                # a name of several written words is one word in the BHSA (Shear-jashub)
            first, cur = cur.split(" ", 1)
            heb[v].append((first, " "))
        place[s] = (v, len(heb[v]) + 1)
        trailer = feat["trailer_utf8"].get(s, "")
        if trailer:
            heb[v].append((cur, trailer))
            cur = ""
    assert not cur
print(f"Isaiah {CH}: {len(heb)} Hebrew verses, {sum(map(len, heb.values()))} words")

# ---------- check 1: the same letters and accents in the other two
other = {"TAHOT": collections.defaultdict(list), "MACULA": collections.defaultdict(list)}
strongs = collections.defaultdict(list)
for line in TAHOT.read_text(encoding="utf-8").split("\n"):
    m = re.match(rf"Isa\.(\d+)\.(\d+)(?:\((\d+)\.(\d+)\))?#\d+=\S+\t([^\t]*)\t[^\t]*\t[^\t]*\t([^\t]*)", line)
    if m and int(m[3] or m[1]) == CH and int(m[4] or m[2]) in heb:
        v = int(m[4] or m[2])
        other["TAHOT"][v].append(m[5].split("\\")[0])      # without the punctuation and paragraph marks
        strongs[v].append({int(x) for x in re.findall(r"\{H(\d+)", m[6])})
with open(MACULA, encoding="utf-8", newline="") as f:
    last = None
    for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
        m = re.match(rf"ISA {CH}:(\d+)!(\d+)$", r["ref"])
        if m:
            v, k = int(m[1]), int(m[2])
            if (v, k) == last:
                other["MACULA"][v][-1] += r["text"]
            else:
                other["MACULA"][v].append(r["text"])
            last = (v, k)
for name, text in other.items():
    letters = marks = 0
    for v, words in heb.items():
        if len(words) != len(text[v]):
            print(f"  {name} {v}: {len(text[v])} words, BHSA {len(words)}; this verse is not compared")
            assert name != "TAHOT", "the Strong's numbers need the same words"
            continue
        for i, ((w, _), x) in enumerate(zip(words, text[v]), 1):
            if bare(w) != bare(x):
                letters += 1
                print(f"  {name} {v} word {i}: letters {w} / {x}")
            if accents(w) != accents(x):
                marks += 1
                print(f"  {name} {v} word {i}: accents {w} / {x}")
    print(f"check 1, BHSA against {name}: {letters} words with other letters, {marks} with other accents")

# ---------- the English, and check 2: the hand table has the same words
kjv = collections.defaultdict(list)
with open(BRIDGE, encoding="utf-8", newline="") as f:
    for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
        if r["book"] != "2 Nephi" or not r["n"]:
            continue
        c, v = in_hebrew(*map(int, r["isaiah"].split(":")))
        if c == CH:
            kjv[v].append(
                (int(r["n"]), r["kjv"], r["italic"] == "1", [int(x[1:]) for x in r["strongs"].split()]))
match = {}
for line in (HERE / f"isaiah-{CH:02}-match.txt").read_text(encoding="utf-8").split("\n"):
    if line and line[0] != "#":
        v, *rest = line.split()
        v = int(v)
        got = [t.rsplit("/", 1) for t in rest]
        words = sorted(kjv[v])
        assert [n for n, *_ in words] == list(range(1, len(words) + 1)), v
        assert [w for w, _ in got] == [w for _, w, *_ in words], (v, "other words than the King James")
        match[v] = []
        for (w, nums), (_, _, italic, _) in zip(got, words):
            nums = {int(x) for x in nums.split("+")} - {0}
            assert (not nums) == italic, (v, w, "supplied words must be the italic ones")
            assert all(1 <= x <= len(heb[v]) for x in nums), (v, w)
            match[v].append((w, nums))
assert set(match) == set(kjv) == set(heb), "not the same verses"
agree, differ = 0, []
for v, words in kjv.items():
    for (n, w, _, tags), (_, nums) in zip(sorted(words), match[v]):
        if tags:
            here = set().union(*(strongs[v][i - 1] for i in nums)) if nums else set()
            if set(tags) & here:
                agree += 1
            else:
                differ.append(f"{v} {w}: King James data H{tags}, Hebrew word {sorted(nums)} H{sorted(here)}")
print(f"check 2, hand table against the Strong's numbers: {agree} words agree, {len(differ)} differ")
print("".join(f"  {d}\n" for d in differ), end="")
none = [f"{v}.{i} {w}" for v, ws in heb.items() for i, (w, _) in enumerate(ws, 1)
        if not any(i in nums for _, nums in match[v])]
print(f"King James words: {sum(map(len, kjv.values()))}, of them {sum(w[2] for ws in kjv.values() for w in ws)} supplied")
print("Hebrew words with no English word:", ", ".join(none) or "none")


# ---------- the divisions
def english(v, i):
    """The place in the King James verse of a division after Hebrew word i."""
    words, last = match[v], len(heb[v])
    before = [n for n, (_, nums) in enumerate(words) if any(x <= i for x in nums)]
    after = [n for n, (_, nums) in enumerate(words) if any(x > i for x in nums)]
    show = lambda ns: " ".join(words[n][0] for n in ns)
    if i == last:
        return show(range(len(words))[-3:]), "", len(words), "", "", "verse end", ""
    if not any(i in nums for _, nums in words):
        return "", "", "", "", "", "unclear", "the Hebrew word before the division has no English word"
    a, b = max(before), min(after)
    if a < b:
        gap = show(range(a + 1, b))
        return (show(range(max(0, a - 2), a + 1)), show(range(b, min(len(words), b + 3))), a + 1, b + 1, gap,
                "clear, but for supplied words" if gap else "clear", "")
    late = [n for n in before if n > b]
    early = [n for n in after if n < a]
    return ("", "", "", "", "", "unclear",
            f"in English \"{show(early)}\" (after the division in Hebrew) comes before \"{show(late)}\" (before it)")


rows = []
for v, words in heb.items():
    for i, (w, trailer) in enumerate(words, 1):
        marks = [ACCENT[c] for c in unicodedata.normalize("NFD", w) if c in ACCENT]
        if len(set(marks)) > 1:
            sys.exit(f"{v} {w}: two dividing accents, decide by hand")
        if i == len(words):
            assert SOF_PASUQ in trailer and not marks, (v, w)
            if METEG not in w:
                print(f"{CH}:{v} {w}: no silluq is written at the end of the verse; the table has one all the same")
            marks = [("silluq", 1)]
        elif not marks and MUNAH in w and PASEQ in trailer:
            marks = [("munah with a stroke (legarmeh, or munah and paseq)", 4)]
        elif not marks and PASEQ in trailer:         # not a dividing accent, but a sign to keep two words apart
            marks = [("paseq, a separating stroke after a joining accent", "")]
        elif PASEQ in trailer and marks[0][0] != "shalshelet":
            sys.exit(f"{v} {w}: a stroke after a dividing accent, decide by hand")
        if marks:
            rows.append((v, i, 2, "accent", marks[0][0], marks[0][1], ""))
sentence_ends = {max(slots[n]) for n, t in feat["otype"].items() if t == "sentence"}
clause_of = {x: n for n, t in feat["otype"].items() if t == "clause" and slots[n][0] in place for x in slots[n]}
for n, t in feat["otype"].items():
    if t == "clause_atom" and slots[n][0] in place:      # a clause in one piece, or one piece of an interrupted clause
        end, whole = slots[n][-1], clause_of[slots[n][-1]]
        v, i = place[end]
        if place.get(end + 1) == (v, i):     # only an "and", written together with the clause that interrupts
            assert len(slots[n]) == 1 and bare(feat["g_word_utf8"][end]) == "\u05d5", (v, i)
            print(f"no row: at {CH}:{v} word {i} an interrupted clause has only the prefix \"and\" before the break")
            continue
        typ, rela = feat["typ"][whole], RELA[feat["rela"][whole]]
        broken = "" if end == slots[whole][-1] else "interrupted here, goes on later"
        kind = f"clause {typ}: " + ", ".join(x for x in (TYPE.get(typ, "finite or imperative verb"), rela, broken) if x)
        rows.append((v, i, 1, "clause", kind, "", "yes" if end in sentence_ends else "no"))

out = HERE / f"isaiah-{CH:02}-divisions.tsv"
with open(out, "w", encoding="utf-8", newline="\n") as f:
    print("hebrew_verse", "hebrew_word_no", "hebrew_word_before", "hebrew_word_after", "witness", "kind",
          "accent_grade", "bhsa_sentence_ends", "kjv_verse", "kjv_before", "kjv_after", "kjv_n_before",
          "kjv_n_after", "supplied_between", "english_position", "why_unclear", sep="\t", file=f)
    for v, i, _, witness, kind, grade, sent in sorted(rows):
        before, after, a, b, gap, state, why = english(v, i)
        following = heb[v][i][0] if i < len(heb[v]) else ""
        print(f"{CH}:{v}", i, heb[v][i - 1][0], following, witness, kind, grade, sent, "%d:%d" % in_english(CH, v),
              before, after, a, b, gap, state, why, sep="\t", file=f)

# ---------- the counts used in README.md
print(f"\n{out.name}: {len(rows)} rows")
state = {(v, i): english(v, i)[5] for v, i, *_ in rows}
for witness in ("clause", "accent"):
    c = collections.Counter(state[r[0], r[1]] for r in rows if r[3] == witness)
    print(f"  {witness}: {sum(c.values())} =", ", ".join(f"{n} {k}" for k, n in sorted(c.items())))
print("  accents by name:", ", ".join(f"{k} {n}" for k, n in
      collections.Counter(r[4] for r in rows if r[3] == "accent").most_common()))
acc = {(r[0], r[1]): r for r in rows if r[3] == "accent"}
cl = {(r[0], r[1]) for r in rows if r[3] == "clause"}
inner = sorted(k for k in cl if k[1] < len(heb[k[0]]))
print(f"  clause ends inside a verse: {len(inner)}; the accent there:",
      collections.Counter(acc[k][4] if k in acc else "no dividing accent" for k in inner).most_common())
for g in (1, 2, 3, 4):
    ks = [k for k, r in acc.items() if r[5] == g and k[1] < len(heb[k[0]])]
    print(f"  grade {g} accents inside a verse: {len(ks)}, at a BHSA clause end: {sum(k in cl for k in ks)}")
ks = [k for k, r in acc.items() if r[4] == "atnah" and k not in cl]
print("  atnah where no BHSA clause ends:", ", ".join(f"{CH}:{v} {heb[v][i-1][0]}" for v, i in ks))
print("  clause ends with an accent of grade 3 or 4, or none:",
      ", ".join(f"{CH}:{v} {heb[v][i-1][0]}" for v, i in inner if (v, i) not in acc or acc[v, i][5] in (3, 4, "")))
