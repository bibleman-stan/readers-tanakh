"""Print GREEK_WORDS for index.html: the words TAHOT marks X, "based on Greek sources", by their place on the page.
Each verse gives the [first, last] word of every run.

    py -3 greek_words.py <folder of the STEPBible TAHOT .txt files>

A word is one <span> of the page's Hebrew, counted from 1 in its verse, as in build_layers.py. A verse is accepted only
if its TAHOT rows spell exactly the letters on the page and every X row covers whole words. Nothing is guessed.
Source: STEPBible TAHOT, https://github.com/STEPBible/STEPBible-Data, CC BY 4.0.
"""
import json, re, sys
from collections import defaultdict
from pathlib import Path
from build_layers import letters, page_verses

BOOKS = dict(zip(
    "Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan "
    "Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal".split(),
    "genesis exodus leviticus numbers deuteronomy joshua judges ruth 1samuel 2samuel 1kings 2kings 1chronicles "
    "2chronicles ezra nehemiah esther job psalms proverbs ecclesiastes songofsongs isaiah jeremiah lamentations "
    "ezekiel daniel hosea joel amos obadiah jonah micah nahum habakkuk zephaniah haggai zechariah malachi".split()))
ROW = re.compile(r"(\w+)\.(\d+)\.(\d+)(?:\((\d+)\.(\d+)\))?#\d+=(\S+)\t([^\t]*)")


def main():
    verses = defaultdict(list)
    for path in sorted(Path(sys.argv[1]).glob("TAHOT_*.txt")):
        for line in path.open(encoding="utf-8"):
            m = ROW.match(line)
            if m:
                b, c, v, hc, hv, kind, word = m.groups()  # the page follows the Hebrew numbering, given in brackets
                word = re.sub(r"\\ \\?[\u05e1\u05e4](?=\W|$).*", "", word)  # the paragraph letter after a verse is no word
                verses[BOOKS[b], int(hc or c), int(hv or v)].append((kind.startswith("X"), letters(word)))
    pages, out, words = {}, defaultdict(dict), 0
    for (b, c, v), rows in verses.items():
        if not any(x for x, _ in rows):
            continue
        pages.setdefault(b, page_verses(b))
        page = [letters(w) for w in pages[b][c, v]]
        if "".join(page) != "".join(w for _, w in rows):
            raise SystemExit(f"{b} {c}:{v}: the page and TAHOT differ")
        marked = "".join(("1" if x else "0") * len(w) for x, w in rows)
        at, here = 0, []
        for i, w in enumerate(page, 1):
            part = set(marked[at:at + len(w)])
            if len(part) > 1:
                raise SystemExit(f"{b} {c}:{v}: word {i} is only partly from the Greek")
            if part == {"1"}:
                here.append(i)
            at += len(w)
        runs = []  # [first, last] of each run of words
        for i in here:
            if runs and runs[-1][1] == i - 1:
                runs[-1][1] = i
            else:
                runs.append([i, i])
        out[b][f"{c}:{v}"] = runs
        words += len(here)
    print(json.dumps(out, separators=(",", ":")))
    print(sum(map(len, out.values())), "verses,", words, "words", file=sys.stderr)


if __name__ == "__main__":
    main()
