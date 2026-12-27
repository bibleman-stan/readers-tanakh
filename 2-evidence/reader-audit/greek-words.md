# Hebrew words marked X by TAHOT

**Decision (Stan, 2026-12-26):** keep these words in the text and mark each one.

STEPBible TAHOT marks 152 additions in 36 verses with X. Its summary list omits Daniel 3:7, which has one.
Omitting these words gives a letter match in all 36 verses against BHSA 2021, allowing written and read forms.
TAHOT groups them under Greek sources, but manuscript support varies. In 1 Samuel 13:1 some Greek witnesses
support “thirty”. The supplied “forty” is conjectural. See the [NET and NIV textual notes](https://www.biblegateway.com/passage/?search=1Sam.13.1&version=NET%3BNIV).

- `5-machinery/scripts/greek_words.py` reads the X rows and finds each word's place on the page. It stops if a verse's
  letters differ from the page. Its output is `GREEK_WORDS` in `index.html`.
- The page adds a class to those words when it loads a chapter, so every line view keeps the marks. The chapter pages and
  the Hebrew are unchanged. Each fresh chapter render appends one English note per marked verse with
  `role="note"`. It is visible when Hebrew is on and excluded from text selection.
- Only the Hebrew is marked. The transliteration and word glosses of these words are not, and Help says so.
- The 27 words TAHOT marks R (restored text: Joshua 21:36-37 and Nehemiah 7:67) are not marked in the text.
