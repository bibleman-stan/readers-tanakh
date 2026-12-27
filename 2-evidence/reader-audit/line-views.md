# Tanakh line views · local review, 26 December 2026

The selector uses the [book tables](../../data/layers/README.md).
It defaults to Reader and remembers the selected view in
this browser. Verses needs no table. The three ETCBC views and Atnah load a
single book when first requested. Any missing or invalid division falls back
to Reader with a notice. A failed download can be retried by switching views.

Number the Hebrew word spans from one within each verse. The original
pipeline study counted whitespace units. Those coordinates differ after a
maqqef. In Genesis 2:22, BHSA clause 427763 covers slots 1097–1103
and 1109–1110. The relative clause intervenes. The `clause` table
records the first opening only for each clause, giving 1, 6, 11.
The reader's **Clauses** option uses `clause_atom`, giving **1, 6, 10, 11**.
This places the resumed phrase on its own line. Reader has 1, 10, 11.

Across BHSA 2021, the set of first slots of all contiguous ranges in
clause membership equals the set of all 90,704 clause-atom starts.
In the original tables at `b82d6e7ea`, showing resumptions adds 2,191 lines across 2,016
verses. The first-opening table remains available for analysis.

The Hebrew words keep their original text and order. After a maqqef, a
gold rule marks a supplied division at its exact position within the
joined group. Count Hebrew rows plus `.division-mark` elements to verify
the source openings. Select `.he span` to count words, including the
ones inside a `bdi` wrapper. There are 492 such clause boundaries in
475 verses and 59 sentence boundaries in 58 verses. Every verse starts on a
new line even when the underlying sentence continues.

## Partial divisions, 27 December

When the Hebrew letters agree, keep all openings at word starts. Report
the number inside words under the verse without moving them or editing
the word. Of 310 internal clause breaks, 304 follow ו, five follow ה
and one follows ככל in Ezekiel 9:11. All 12 internal sentence breaks
follow ו. Check Genesis 7:16 in Clauses and Exodus 30:8 in Sentences.
Each should show a note for one omitted break. Switching back to Reader
should remove the note. Genesis 4:8 and 2 Samuel 5:2 still fall back in
Clauses because their mappings are missing or ambiguous.

Compared with `ad74c937c`, this adds 291 Clauses and 10 Sentences entries
with matching KJV counts. Their 1,293 visible breaks include 575 clause
and nine sentence breaks absent from Reader. These layouts contain 63
dash rows, bringing the total across the four division tables to 3,414.

## Reading aids

Each visible line gets the transliteration and interlinear spans at the
same Hebrew positions, including joined words. Genesis 2:22 in Clauses
has 5, 4, 1 and 3 words in all three rows. The corresponding KJV rows
have 7, 4, 4 and 6 words. Switching to Reader restores the original rows.

Run `py -3 -B 5-machinery/scripts/line_aids.py` after rebuilding the
book tables or chapters. It uses the TAHOT and MetaV inputs described in
`regenerate_english.py` and the sibling atu-method repository (tested at
`fc2ae8d8d75768cebc903fc6dfa8b633a5ec12ab`). For each verse it checks the
Hebrew letters in source order and locates each visible line opening by
letter offset. A single TAHOT token may cover several spans, as in Genesis
14:17. A maqqef marker within a line does not split the supporting rows.

The generator matches the printed English to MetaV within the verse,
including the part of a Psalm title printed in that Hebrew verse. It uses
the Strong’s alignment with `keep_order=True` and checks the resulting
word sequence against the printed KJV. English word order can put a phrase
on an adjacent line. A zero count displays a dash.

When an entire Hebrew line is a short formula with no assigned English, the
shared aligner gives it the matching KJV phrase from the start of the next
line. For ויהי כן it also checks the end of the line before for “and it was
so” (Genesis 1:9). The list and the rule are `HEBREW` in atu-method,
`atu_method/kjv_alignment/set_phrases.py` (`26913804b`). A phrase moves only
if the donor keeps at least one word. The displayed spelling, punctuation
and sequence stay intact. For example, Haggai 1:5 puts “Now therefore” under
ועתה. At 1 Samuel 6:7 moving “Now” would leave the next line empty, so the
original assignment stands.

Compared with `ff94dce07`, this fills 790 rows in Clauses, 570 in Sentences,
five in Half-verses and five in Atnah. The number of dash rows falls from
4,730 to 3,360, counting repeated layouts separately.

Stan approved the same repair for Reader on 26 December 2026. It fills 535
rows in 527 verses, listed before and after in
[reader-phrases.tsv](reader-phrases.tsv). Dash rows in Reader fall from
1,648 to 1,113.

Four more phrases followed (atu-method `35a38e2`): Genesis 24:14, Judges 6:3,
Psalm 33:9 and 2 Kings 15:12. They fill four rows in Reader, leaving 1,109
dash rows, and nine in the other views, leaving 3,351. In Ruth 1:12 the
letters לכן mean “go”, and a test keeps that line out of the rule.

## Hebrew words with two dictionary numbers, 27 December

TAHOT and MetaV number some Hebrew words differently. TAHOT gives every form
of הלך “go” H1980, while MetaV often has H3212, so the aligner could not pair
them. Both scripts now pass `number_pairs=HEBREW_NUMBERS` (atu-method
`09312a1`, `atu_method/kjv_alignment/number_pairs.py`, twelve pairs). A verse
takes the new lines only if the guards described there allow it. The English
words and their order do not change.

| View | Dash rows at `f0af0bf34` | Now | Verses changed |
|---|---:|---:|---:|
| Reader | 1,109 | 843 | 367 |
| Clauses | 2,406 | 1,903 | 535 |
| Sentences | 864 | 534 | 390 |
| Half-verses | 73 | 66 | 62 |
| Atnah | 71 | 64 | 62 |

The four division tables now hold 2,567 dash rows. Check Genesis 33:4 in
Reader, where “to meet him” stands under לקראתו, and Isaiah 48:21 in Clauses,
where “not” must stay under ולא צמאו. Most of the remaining dashes in Reader
are lines of one to three words, such as כי or לא, whose English MetaV rarely
numbers.

`data/line-aids/<book>.json` stores KJV word counts by view and reference
only for verses with two or more visible lines. A single line takes all
the words. The browser reuses the original Modern markup. An invalid
count or a missing required table falls back to Reader with a notice.

## Checks to repeat

Run the four Node checks in the Pages workflow. Serve the files named in
`.github/site-files.txt` on a local HTTP server. Open `#genesis-2-22` at a
phone width and a desktop width. Switch through all options, including a
switch to Reader while the JSON request is pending. Check the reference,
the active source credit, Hebrew marks, supporting text and Modern both
ways. Test a missing reference, a start beyond the last word and a missing
book response. Check that Reader still works offline with a cached chapter.

At 375 px, enable all four rows, select Clauses at `#genesis-2-22` and
reload. To expose the timing issue, serve the chapter immediately, finish
loading the document after 130 ms and return the two tables after 360 ms.
The saved scroll position belongs to the taller Clauses layout. Applying
it to Reader during loading can put 2:24 at the top. Explicit verse links
temporarily disable browser scroll restoration through the pageshow task.
Check that 2:22 stays at the top, that history returns to automatic scroll
restoration and that an intentional scroll during loading still wins.

## Independent checks and open questions

- In the first tables (`f20766de9`), each of 114,376 supplied verse divisions reconstructed the sequence of
  pointed words in the search index. A direct check for U+0591 reproduced
  the Atnah starts and omissions across all 23,213 verses. These checks
  cover display integrity, not the correctness of every source mapping.
- All 39 tables regenerated byte for byte. The generator matched 903
  verses only by considering read forms. I enumerated alternative letter
  offsets for each verse with choices. Three had more than one path.
  Ezekiel 42:9 and Lamentations 4:3 yield the same starts either way.
  At 2 Samuel 5:2, slot 162959 can have zero letters inside a word or
  start at word 11 on the other path. The exported tables correctly
  withhold clauses and clause atoms there. Keep this fallback independent
  of path iteration order. Document the source pins and the use of read
  forms alongside the written-form comparison before release.
- For the separate KJV order audit, I compared the search rows before
  and after `0e1ea27d4` with MetaV MainIndex grouped by verse and sorted
  by VersePos. Exactly 1,012 rows changed. Their normalized word inventories
  stayed identical. All corrected sequences occurred in their corresponding
  source books, compared with zero before. This test ignores punctuation
  and case and does not certify individual Hebrew-to-English assignments.

## Follow-up on the mapping and the base text

For the 1,034 additional verses in the first tables I used the pipeline's
BHSA slot ranges and object starts, read the written and read forms from
the feature files, and enumerated the combinations whose letters reproduced
the reader. Counting letters to each printed span produced the same starts
and omissions as the tables. Of these verses, 903 needed a read form.
In the other 131, the written letters agree. The first comparison that
explains each difference gives 82 section trailers, 5 spacing differences,
14 involving maqqef, 23 involving paseq or sof pasuq and 7 inverted nuns
in Psalm 107:20–25 and 39. A verse can have more than one difference.

The later NFD comparison recovers 203 more verses because a presentation
form such as שׁ otherwise falls outside the ordinary Hebrew letter range.
I regenerated this version in a temporary directory and compared every
verse against the independently enumerated placements. All four BHSA
tables agreed, including where they withhold a division. There are now
23,145 half-verse, 23,135 sentence and 22,853 clause and clause-atom
verses. The count of verses with a clause opening after maqqef rises to
466. These counts apply to the normalized generator, not the first tables.

The TAHOT source headers (lines 22–27 and 35) describe a translation-oriented
text. Matching the word rows to the original Hebrew spans by Hebrew reference
and position confirms 152 X words in 36 verses, including Daniel 3:7, which
the summary list omits. These are Hebrew reconstructions based on the Greek.
The source also marks 27 R words at Joshua 21:36–37 and Nehemiah 7:67.
All 27 are present. At Joshua 21:37 the final section marker is absent
from the displayed word. Any decision about changing or marking these
readings belongs to Stan. The display work leaves the Hebrew intact.
