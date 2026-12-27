"""Make data/layers/<book>.json: where the ETCBC's divisions open a line in this reader's Hebrew.

    py -3 build_layers.py <folder of the BHSA 2021 .tf files> [--report FILE] [--out FOLDER]

A word is one <span> of the page's Hebrew, counted from 1 in its verse. The words of a joined pair (maqqef) are two.
A layer gives the words that open a line. Sentence and clause-atom views count omitted internal boundaries
in "omitted" without moving them. Unmatched text and ambiguous placements still get no division.
Source: BHSA 2021, ETCBC, Vrije Universiteit Amsterdam, https://doi.org/10.17026/dans-z6y-skyh, CC BY-NC 4.0.
"""
import argparse, html, json, re, sys, unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "2-evidence" / "isaiah-2ne"))
from tfread import node_feature, edge_feature  # noqa: E402

LAYERS = {"half_verse": "half_verse", "sentence": "sentence", "clause": "clause", "clause_atom": "clause_atom"}
ATNAH = "\u0591"


def letters(text):
    # NFD first: some texts store a letter and its point as one character, outside the alphabet's range.
    return re.sub(r"[^\u05d0-\u05ea]", "", unicodedata.normalize("NFD", text))


def page_verses(book):
    """{(chapter, verse): [word, ...]} from the published pages."""
    out = {}
    for page in sorted((ROOT / "books" / book).glob("*.html")):
        text = page.read_text(encoding="utf-8")
        for part in re.split(r'(?=<div class="verse" id=")', text)[1:]:
            c, v = map(int, re.match(r'<div class="verse" id="v-(\d+)-(\d+)"', part).groups())
            words = []
            for line in re.findall(r'<span class="he">(.*?)</span>\s*\n', part):
                words += [html.unescape(w) for w in re.findall(r"<span>(.*?)</span>", line + "</span>")]
            assert (c, v) not in out, (book, c, v)
            out[c, v] = words
    return out


def match(words, slots):
    """Every way to place the slots: a sorted list of the letter offsets where each slot starts.

    Each slot may be taken as written or as read (qere), so a few verses can be placed in two ways."""
    text = "".join(map(letters, words))
    ways = {0: {()}}
    for choices in slots:
        after = {}
        for at, paths in ways.items():
            for form in choices:
                if text.startswith(form, at):
                    after.setdefault(at + len(form), set()).update(p + (at,) for p in paths)
        ways = after
    return sorted(ways.get(len(text), ()))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("tf", type=Path)
    ap.add_argument("--report", type=Path)
    ap.add_argument("--out", type=Path, default=ROOT / "data" / "layers")
    a = ap.parse_args()
    f = lambda n: node_feature(a.tf / f"{n}.tf")
    otype, oslots = f("otype"), edge_feature(a.tf / "oslots.tf")
    written, read = f("g_word_utf8"), f("qere_utf8")
    english, chapter, verse, book = f("book@en"), f("chapter"), f("verse"), f("book")
    kinds = defaultdict(list)
    for n, t in otype.items():
        if t != "word":
            kinds[t].append(n)
    name_at = {}
    for n in kinds["book"]:
        for s in oslots[n]:
            name_at[s] = english[n].lower().replace("_", "")
    opens = {k: {min(oslots[n]) for n in kinds[t]} for k, t in LAYERS.items()}

    pages = {p.name: page_verses(p.name) for p in sorted((ROOT / "books").iterdir()) if p.is_dir()}
    data = {b: {k: {} for k in [*LAYERS, "atnah"]} for b in pages}
    for table in data.values():
        table["omitted"] = {"clause_atom": {}, "sentence": {}}
    count, rows, seen = Counter(), [], set()
    for n in kinds["verse"]:
        slots = sorted(oslots[n])
        b, c, v = name_at[slots[0]], int(chapter[n]), int(verse[n])
        words = pages[b].get((c, v))
        if words is None:
            count["no such verse on the page"] += 1; rows.append((b, c, v, "no verse", "", "")); continue
        seen.add((b, c, v))
        forms = [[letters(written.get(s, ""))] + ([letters(read[s])] if s in read else []) for s in slots]
        placings = match(words, forms)
        if not placings:
            count["letters differ"] += 1
            rows.append((b, c, v, "letters differ", " ".join(map(letters, words)), " ".join(x[0] for x in forms)))
            continue
        count["matched"] += 1
        if len(placings) > 1:
            count["matched in more than one way"] += 1
        if not match(words, [x[:1] for x in forms]):
            count["matched only with the read form"] += 1
        at, first = 0, {}
        for i, w in enumerate(words, 1):
            if letters(w):
                first[at] = i
            at += len(letters(w))
        for layer, begin in opens.items():
            found = set()
            for starts in placings:
                at = [(s, start) for s, start in zip(slots, starts) if s in begin]
                bad = tuple(s for s, start in at if start not in first)
                here = tuple(sorted({1} | {first[start] for _, start in at if start in first}))
                found.add((bad, here))
            if len(found) > 1:  # the ways to place this verse disagree, so it has no safe division
                count[f"{layer}: placings disagree"] += 1
                rows.append((b, c, v, f"{layer}: placings disagree", " ".join(words), ""))
                continue
            bad, here = found.pop()
            if bad:
                count[f"{layer}: break inside a word"] += 1
                rows.append((b, c, v, f"{layer}: inside a word", " ".join(words), " ".join(written.get(s, "") for s in bad)))
                if layer not in data[b]["omitted"] or len(here) < 2:
                    continue
                data[b]["omitted"][layer][f"{c}:{v}"] = len(bad)
            data[b][layer][f"{c}:{v}"] = list(here)
            count[f"{layer}: verses"] += 1; count[f"{layer}: lines"] += len(here)
            if any(words[i - 2].endswith("\u05be") for i in here if i > 1):
                count[f"{layer}: verses with a break after maqqef"] += 1
    for b, verses in pages.items():
        for (c, v), words in verses.items():
            if (b, c, v) not in seen:
                count["verse not in BHSA"] += 1; rows.append((b, c, v, "not in BHSA", "", ""))
            marks = [i for i, w in enumerate(words, 1) if ATNAH in w]
            if len(marks) < 2 and marks != [len(words)]:
                data[b]["atnah"][f"{c}:{v}"] = [1] + [i + 1 for i in marks]
                count["atnah: verses"] += 1; count["atnah: divided"] += len(marks)
            else:
                rows.append((b, c, v, "atnah: twice or on the last word", " ".join(words), ""))
    a.out.mkdir(parents=True, exist_ok=True)
    for b, layers in data.items():
        text = json.dumps(layers, separators=(",", ":"), ensure_ascii=False)
        (a.out / f"{b}.json").write_text(text + "\n", encoding="utf-8", newline="\n")
    if a.report:
        a.report.write_text("".join("\t".join(map(str, r)) + "\n" for r in rows), encoding="utf-8", newline="\n")
    for k, n in count.items():
        print(f"{n:7} {k}")


if __name__ == "__main__":
    main()
