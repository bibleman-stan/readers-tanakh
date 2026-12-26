# King James words back in order, December 2026

**The fault.** In 1,012 of 23,213 verses the English lines, read one after the other, did not follow the King James order. Isaiah 1:2 read "I have nourished children, / and brought up". No word was missing. The program put each English word on the line of the Hebrew word it renders, and nothing kept the lines themselves in order.

**The repair.** `regenerate_english.py` now calls the shared program (atu-method `4bff086`) with `keep_order=True`. It moves as few words as possible until the lines follow the King James. A verse already in order is not touched.

| | |
|---|---|
| Verses changed | 1,012 |
| Pages changed | 561 of 929 chapters, listed in `changed-pages.txt` |
| English rows changed | 2,271 |
| Rows that now show only a dash | 105 more, listed in `newly-empty-lines.tsv`; there were 1,534 |
| Verses out of order now | 0 |

**What it costs.** Some words now stand beside a different Hebrew line, and in 105 places a Hebrew line has no English left of its own. A few cuts are ugly: in Psalm 109:1 "A" stands alone.

**How it was checked**
- Rebuilding the old edition first gave the live pages exactly, so every difference comes from the repair.
- On all 968 files under `books/`, nothing differs except the English rows. The search index changes in the same 1,012 verses, in the English only.
- ClAM's `order_mapped.py` compares each verse with its own King James verse: none is out of order.
- A second program for the repair, written apart from the first by ClTanakh, changes the same 1,012 verses. It weighs the moves differently, so it places some words on other lines.
- ClTanakh read all 105 newly empty lines.

## Psalm titles, a later repair

**The fault.** The King James prints a Psalm's title before verse 1 and gives it no number. In 63 Psalms the Hebrew counts the title as one verse, or as two (51, 52, 54, 60). There the title's English stood at the first verse after it, and the title verse had none: 67 verses, 187 lines. CodTanakh reported it (`../reader-audit/`).

**The repair.** The King James data marks which words belong to the title. `render_psalm_title` in `regenerate_english.py` now gives those words to the title's Hebrew verses, and the rest to the verse after them. Which line a word goes to is decided by the same shared program as before.

**The result.** 130 verses on 63 pages change, in the English rows and the search index only. In each Psalm the English words are the same and in the same order. No line is without an English row now; nine of the filled title and opening lines show a dash. ClTanakh read all 130 verses. A few cuts are ugly, as in Psalm 21:2, where "The" stands alone.
