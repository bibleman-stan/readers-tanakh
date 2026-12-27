# Hebrew words based on the Greek

**Decision (Stan, 2026-12-26):** keep these words in the text and mark each one.

STEPBible TAHOT, the reader's Hebrew text, adds words "based on Greek sources" where translators use them, put back into
Hebrew as in the apparatus of BHS or BHK. It marks them X. There are 152 in 36 verses. TAHOT's own summary list leaves
out Daniel 3:7, which has one.

- `5-machinery/scripts/greek_words.py` reads the X rows and finds each word's place on the page. It stops if a verse's
  letters differ from the page. Its output is `GREEK_WORDS` in `index.html`.
- The page adds a class to those words when it loads a chapter, so every line view keeps the marks. The chapter pages and
  the Hebrew are unchanged. The note under the verse is drawn by the style sheet and is not copied with the text.
- Only the Hebrew is marked. The transliteration and word glosses of these words are not, and Help says so.
- The 27 words TAHOT marks R (restored text: Joshua 21:36-37 and Nehemiah 7:67) are not marked in the text.
