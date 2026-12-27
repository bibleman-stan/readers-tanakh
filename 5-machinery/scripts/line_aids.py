"""Build KJV word counts for the visible Hebrew lines. Never rewrite a chapter."""
import html
import json
import re
import sys
import unicodedata
from collections import defaultdict
from itertools import accumulate

import regenerate_english as eng
from atu_method.kjv_alignment.metav_loader import OSIS_TO_BOOK_ID

ROOT = eng.REPO_ROOT
VIEWS = ("half_verse", "clause_atom", "sentence", "atnah")

# Only complete Hebrew lines qualify. Compare whole KJV words, longest first.
OPENINGS = {
    "ויהי": (
        "and it came to pass", "it came to pass", "now it came to pass", "so it came to pass",
        "but it came to pass", "for it came to pass", "yet it came to pass", "and it was so",
        "for it was so", "and it shall come to pass", "and it shall be", "for it shall be",
    ),
    "והיה": (
        "and it shall come to pass", "it shall come to pass", "then it shall come to pass",
        "therefore it shall come to pass", "wherefore it shall come to pass", "but it shall come to pass",
        "moreover it shall come to pass", "otherwise it shall come to pass", "and it will come to pass",
        "and it came to pass", "and it come to pass", "and it was so", "and it will be",
        "and it shall be", "then it shall be", "therefore it shall be", "for it shall be", "but it shall be",
    ),
    "ועתה": ("and now therefore", "now therefore", "therefore now", "wherefore now",
             "now then", "and now", "but now", "so now", "for now", "yet now", "now"),
    "לכן": ("therefore", "wherefore"),
    "והנה": ("and behold", "and lo", "but lo", "behold", "lo"),
    "הנה": ("behold", "lo"),
    "ויהי כן": ("and it was so",),
}


def phrase_counts(hebrew, out):
    """Move a boundary only when an empty row's phrase abuts it."""
    rows = [[word.lower().strip(".,:;!?") for word in row.split()] for row in out]
    for i, key in enumerate(hebrew):
        if rows[i] or key not in OPENINGS:
            continue
        # Genesis 1:9 closes with this formula. Judges 6:38 opens with it.
        if key == "ויהי כן" and i and len(rows[i-1]) > 4 and rows[i-1][-4:] == "and it was so".split():
            rows[i-1], rows[i] = rows[i-1][:-4], rows[i-1][-4:]
        elif i + 1 < len(rows):
            following = rows[i+1]
            for phrase in OPENINGS[key]:
                words = phrase.split()
                if following[:len(words)] == words:
                    # Never empty a donor or fall back to a shorter prefix.
                    if len(words) < len(following):
                        rows[i], rows[i+1] = words, following[len(words):]
                    break
    return list(map(len, rows))


def letters(text):
    return re.sub(r"[^\u05d0-\u05ea]", "", unicodedata.normalize("NFD", text))


def read_source(entry):
    verses = defaultdict(lambda: {"tokens": [], "english_refs": []})
    with (eng.TAHOT_DIR / entry["file"]).open(encoding="utf8") as stream:
        for line in stream:
            match = eng.TAHOT_ROW_RE.match(line)
            if not match or match[1] != entry["code"]:
                continue
            _, c, v, hc, hv, _, _ = match.groups()
            row = verses[int(hc or c), int(hv or v)]
            cols = line.split("\t")
            word = re.sub(r"\\ \\?[\u05e1\u05e4](?=\W|$).*", "", cols[1])
            row["tokens"].append((word, cols[4]))
            if (int(c), int(v)) not in row["english_refs"]:
                row["english_refs"].append((int(c), int(v)))
    return verses


def english_words(index, book_id, refs, printed):
    # Psalm titles can take one or two Hebrew verses out of English verse 1.
    # Keep the exact part already printed in each verse.
    key = eng.choose_english_verse_for_metav(refs, index, book_id)
    if key is None and len(refs) == 1 and refs[0][1] == 0:
        key = (refs[0][0], 1)
    words = sorted(index[book_id, *key], key=lambda w: w.vpos)
    if " ".join(w.render() for w in words).split() == printed:
        return words
    matches = []
    for i, word in enumerate(words):
        if word.render().split()[:1] != printed[:1]:
            continue
        for j in range(i + 1, len(words) + 1):
            if " ".join(w.render() for w in words[i:j]).split() == printed:
                matches.append(words[i:j])
    if len(matches) != 1:
        raise ValueError((refs, printed, [w.render() for w in words]))
    return matches[0]


def build(book, index):
    entry = eng.BOOK_REGISTRY[book]
    book_id = OSIS_TO_BOOK_ID[eng.TAHOT_TO_OSIS[entry["code"]]]
    source = read_source(entry)
    layers = json.loads((ROOT / "data/layers" / (book + ".json")).read_text("utf8"))
    result = {view: {} for view in VIEWS}
    for path in sorted((ROOT / "books" / book).glob("*.html")):
        for block in path.read_text("utf8").split('<div class="verse" id="v-')[1:]:
            ch, vs = map(int, block.split('"')[0].split("-"))
            ref = f"{ch}:{vs}"
            rec = source[ch, vs]
            he = [html.unescape(w) for row in re.findall(r'<span class="he">(.*)</span>', block)
                  for w in re.findall(r'<span>(.*?)</span>', row)]
            tokens = [eng.SourceToken(text=t, strongs_list=tuple(eng.extract_strongs_from_tahot_col(s)))
                      for t, s in rec["tokens"]]
            page = [letters(w) for w in he]
            raw = [letters(t) for t, _ in rec["tokens"]]
            if "".join(raw) != "".join(page):
                raise ValueError((book, ref, raw, page))
            offsets = list(accumulate(map(len, page), initial=0))
            by_offset = {k: i for i, k in enumerate(accumulate(map(len, raw), initial=0))}
            rows = [html.unescape(re.sub("<[^>]+>", "", r)).strip()
                    for r in re.findall(r'<span class="en-gloss">(.*)</span>', block)]
            printed = " ".join(r for r in rows if r != "—").split()
            english = english_words(index, book_id, rec["english_refs"], printed)
            cache = {}
            for view in VIEWS:
                visible = tuple(i - 1 for i in layers[view].get(ref, [])
                                if i == 1 or not he[i - 2].endswith("־"))
                starts = tuple(by_offset[offsets[i]] for i in visible)
                if len(starts) < 2:
                    continue
                if starts not in cache:
                    lines = [tokens[i:j] for i, j in zip(starts, starts[1:] + (len(tokens),))]
                    out = eng.distribute_kjv_to_atu_lines(lines, english, keep_order=True)
                    if len(out) != len(lines) or " ".join(out).split() != printed:
                        raise ValueError((book, ref, view, out))
                    hebrew = [" ".join(page[i:j]) for i, j in zip(visible, visible[1:] + (len(page),))]
                    cache[starts] = phrase_counts(hebrew, out)
                result[view][ref] = cache[starts]
    return result


if __name__ == "__main__":
    index = eng.load_kjv_strongs_index(eng.METAV_DIR)
    folder = ROOT / "data/line-aids"
    folder.mkdir(exist_ok=True)
    for book in sys.argv[1:] or eng.BOOK_REGISTRY:
        result = build(book, index)
        print(book, sum(map(len, result.values())), flush=True)
        (folder / (book + ".json")).write_text(json.dumps(result, separators=(",", ":")) + "\n", "utf8")
