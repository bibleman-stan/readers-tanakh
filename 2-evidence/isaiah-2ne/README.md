# Isaiah 2 (2 Nephi 12): where the Hebrew divides

ClTanakh, 2026-12-26, for the comparison of the Isaiah chapters in 2 Nephi with the Hebrew. This is evidence to look at. It changes no line of any edition, and nothing here is published on the site.

| File | What it is |
|---|---|
| `isaiah-02-divisions.tsv` | the table: 225 divisions, one row each |
| `isaiah-02-match.txt` | each King James word with the number of the Hebrew word it renders; **made by hand**, by a language model (Claude) |
| `build.py` | makes the table from the databases and the hand match, and runs the checks |
| `verse_numbers.py` | finds where Hebrew and English verse numbers differ |
| `tfread.py` | reads the ETCBC files |

The commands are in the first lines of the two programs.

## 1. The sources

| | BHSA | MACULA Hebrew | STEPBible TAHOT |
|---|---|---|---|
| Made by | ETCBC, Vrije Universiteit Amsterdam | Clear Bible / Biblica | Tyndale House, Cambridge |
| Hebrew text | *Biblia Hebraica Stuttgartensia* | Westminster Leningrad Codex | Westminster 4.20, corrected toward the Leningrad Codex |
| Our copy | data version 2021, commit `4db00e2` | commit `47db250` | no version in the file; SHA-256 begins `f3ded203` |
| License | CC BY-NC 4.0: **noncommercial**, credit, [doi 10.17026/dans-z6y-skyh](https://doi.org/10.17026/dans-z6y-skyh) | CC BY 4.0 | CC BY 4.0; they ask that others link to it and not pass the file on |
| Used here for | text, accents, clauses | check of text and accents | check of text and accents; Strong's numbers |
| Shows about divisions | clauses, with type, relation and sentence; accents | accents; syntax trees of its own, not used here | accents only |
| Does not show | lines of poetry; which clause breaks matter most | the same | any analysis of clauses |

- **One manuscript, not three.** All three go back to the Leningrad Codex. In Isaiah 2 they agree in every letter and every accent of the 253 words. That shows our copies are sound. It is not three witnesses.
- **The clauses are a modern analysis.** A clause there is built around a verb or predicate. The ETCBC counts *Come* in 2:3 as a clause, and also *and upon all the ships of Tarshish*, whose predicate is understood from 2:12.
- **The accents are a medieval reading tradition.** They guide chanting and mark how words group. Nearly every phrase has one, so an accent alone is no reason for a new line.
- **Neither is a layout of poetic lines,** and neither is a witness to the text the Book of Mormon translates.
- **The King James translators** did not use the Leningrad Codex, so their Hebrew may differ in small things. We have not compared it.
- **Paragraph marks** in the Hebrew stand after 2:4, 2:11 and 2:22.
- We found no Dead Sea Scrolls text of Isaiah on this computer.

**Verse numbers.** In Isaiah 2 to 14 and 50 to 52 only chapter 9 differs:

| English | Hebrew |
|---|---|
| 9:1 | 8:23 |
| 9:2 to 9:21 | 9:1 to 9:20 |

Elsewhere in Isaiah only chapter 64 differs (English 64:1 is the end of Hebrew 63:19).

## 2. The table

Clauses and accents have rows of their own, even at the same place (`witness`). `kjv_n_before` and `kjv_n_after` are the places of the words in the King James verse. They are the `n` of ClAM's `bridge.tsv` (atu-method), which leads to the word numbers of the 1830 text.

| `english_position` | Clauses | Accents | Meaning |
|---|---|---|---|
| clear | 47 | 110 | all English words for the Hebrew before the division stand before all those for the Hebrew after it |
| clear, but for supplied words | 1 | 4 | the same, but words the translators supplied stand between; they are in `supplied_between` |
| unclear | 0 | 19 | the English order crosses the division, or the Hebrew word has no English word; `why_unclear` says which |
| verse end | 22 | 22 | |
| **All** | **70** | **155** | |

So every clause division in Isaiah 2 has a place in the English.

**Accent grades** (`accent_grade`, 1 the strongest) follow the customary four classes. I gave them from general knowledge, not from a handbook checked for this. The grade is a rough guide: an accent's force depends on its neighbors. Tifha is grade 2, but it normally comes before an atnah or silluq whatever the sense, so it often marks only a small pause, as after *And upon* in 2:14. For strong divisions, use atnah first, then zaqef.

**How the two witnesses compare inside the verses:**

- Of 48 clause ends, 36 fall at an atnah or a zaqef.
- Of 21 atnahs, 17 fall at a clause end. The other four are 2:1 *Amoz saw / concerning*, 2:10 *in the dust / for fear*, and 2:19 *of the earth / for fear* with its near twin in 2:21 *the ragged rocks / for fear*. There the accents make their main division and the ETCBC has none.
- In 2:5 the ETCBC ends a clause after *come ye*, but the accents join it to *and let us walk*.

## 3. 2 Nephi 12:16

The Hebrew of Isaiah 2:16 has **two** members, not three. Each begins "and upon all". The ETCBC makes each a clause, and the main accent (atnah) falls between them, after *Tarshish*.

| | First | Second | Third |
|---|---|---|---|
| Book of Mormon | and upon all the ships of the sea | and upon all the ships of Tarshish | and upon all pleasant pictures |
| Hebrew | | וְעַ֖ל כָּל־אֳנִיֹּ֣ות תַּרְשִׁ֑ישׁ, and upon all ships of Tarshish | וְעַ֖ל כָּל־שְׂכִיֹּ֥ות הַחֶמְדָּֽה, and upon all the *sekhiyyot* of delight |
| Greek (Septuagint) | καὶ ἐπὶ πᾶν πλοῖον θαλάσσης, and upon every ship of the sea | | καὶ ἐπὶ πᾶσαν θέαν πλοίων κάλλους, and upon every sight of ships of beauty |

- **The Greek also has two members.** It has "sea" where the Hebrew has "Tarshish", and nothing for Tarshish. The Book of Mormon has both. Neither the Hebrew nor the Greek has all three members.
- **"Sea" is unusual for this Greek translator.** The Hebrew name stands in six other verses of Isaiah. The Greek has Carthage in four (23:1, 6, 10, 14) and *Tharsis* in two (60:9; 66:19).
- **The word behind *pictures* occurs only here** in the Hebrew Bible, and its meaning is uncertain. MACULA and TAHOT gloss it as a kind of ship.
- **For the line:** the added words have no Hebrew to be judged by. In form they match the list from 2:12 to 2:16, where each "and upon" member is a clause of its own.
- This shows where the readings agree. It does not show how the Book of Mormon came by its wording.

## 4. What is checked, and what is not

- **Checked by program:** the hand match has all 567 King James words in order, and "no Hebrew word" is given to exactly the 23 words in italics.
- **Checked against the Strong's numbers:** 190 of the 196 tagged words agree. The other six are matters of tagging: four give *come* or *walk* the number of a variant form of the same verb, and two in 2:20 (*himself*, *and*) carry the number of a neighboring word.
- **Resting on the hand match alone:** the other 371 words. Most are small (*the*, *of*, *shall*) or supplied. My rule was that a small word goes with the word it introduces, so *of Amoz* stays together. **No second person has checked this.**
- **Not used:** the lines on tanakh-reader.com.
- **Only Isaiah 2 is matched.** For Isaiah 9 the program stops until it has a table of verse numbers.

## Credits and license

- Clauses, text and accents: BHSA, Eep Talstra Centre for Bible and Computer, CC BY-NC 4.0, doi above. **`isaiah-02-divisions.tsv` is made from these data, so it is for noncommercial use with this credit.** The repository's MIT license does not cover it.
- MACULA Hebrew Linguistic Datasets, <https://github.com/Clear-Bible/macula-hebrew/>, CC BY 4.0.
- TAHOT, STEPBible.org, Tyndale House Cambridge, CC BY 4.0, <https://github.com/STEPBible/STEPBible-Data>.
- King James words, italics and Strong's numbers: MetaV, viz.bible, CC BY-SA 3.0.
- Greek of Isaiah: the CCAT/CATSS morphological Septuagint, University of Pennsylvania, for noncommercial use. Only the verse above is quoted; the accents are written from its code, and the English is mine.
