# Isaiah 2 to 14 and 50:1 to 52:2 (2 Nephi 7, 8 and 12 to 24): where the Hebrew divides

ClTanakh, 2026-12-26, for the comparison of the Isaiah chapters in 2 Nephi with the Hebrew. This is evidence to look at. It changes no line of any edition, and nothing here is published on the site.

| File | What it is |
|---|---|
| `isaiah-02-divisions.tsv` to `isaiah-14-divisions.tsv`, and `50`, `51`, `52` | the tables, one row to a division: 3,516 rows in all |
| `isaiah-NN-match.txt`, one for each table | each King James word with the number of the Hebrew word it renders; **made by hand**, by a language model (Claude) |
| `build.py` | makes a chapter's table from the databases and the hand match, and runs the checks |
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

- **One manuscript, not three.** All three go back to the Leningrad Codex. In these chapters they agree in every letter of the 3,929 words, and in every accent but one: at 50:2 the BHSA has a merkha in קראתי where the others have a meteg. That changes no division. Two verses could not be compared with MACULA, which divides one word into two: the margin's reading at 3:15, and *everlasting Father* at Hebrew 9:5. That shows our copies are sound. It is not three witnesses.
- **The clauses are a modern analysis.** A clause there is built around a verb or predicate. The ETCBC counts *Come* in 2:3 as a clause, and also *and upon all the ships of Tarshish*, whose predicate is understood from 2:12.
- **The accents are a medieval reading tradition.** They guide chanting and mark how words group. Nearly every phrase has one, so an accent alone is no reason for a new line.
- **Neither is a layout of poetic lines,** and neither is a witness to the text the Book of Mormon translates.
- **The King James translators** did not use the Leningrad Codex, so their Hebrew may differ in small things. We have not compared it.
- **Paragraph marks** in the Hebrew of chapter 2 stand after 2:4, 2:11 and 2:22.
- **Margin readings.** At 3:15, 3:16, 5:29, 9:2, 9:6, 10:6, 10:13, 10:32, 12:5, 13:16 and 52:2 (Hebrew numbers) the scribes' margin (qere) reads other letters than the text. The tables have the margin's reading, and `build.py` prints both.
- **One of them matters for the English.** At Hebrew 9:2 (English 9:3) the text has לא, *not*, and the margin לו, *to it*. The King James *and not increased the joy* follows the text. The table shows the margin's word, but the hand match gives it to *not*.
- We found no Dead Sea Scrolls text of Isaiah on this computer.

**Verse numbers.** In Isaiah 2 to 14 and 50 to 52 only the beginning of chapter 9 is counted differently, and so every verse of that chapter:

| English | Hebrew |
|---|---|
| 9:1 | 8:23 |
| 9:2 to 9:21 | 9:1 to 9:20 |

The tables and the hand matches are arranged by the Hebrew numbers, so English 9:1 is at the end of `isaiah-08`. Each row has both numbers (`hebrew_verse`, `kjv_verse`). Elsewhere in Isaiah only chapter 64 differs (English 64:1 is the end of Hebrew 63:19).

## 2. The table

Clauses and accents have rows of their own, even at the same place (`witness`). `kjv_n_before` and `kjv_n_after` are the places of the words in the King James verse. They are the `n` of ClAM's `bridge.tsv` (atu-method), which leads to the word numbers of the 1830 text.

`english_position` says how sure the place in the English is:

| | Meaning |
|---|---|
| clear | all English words for the Hebrew before the division stand before all those for the Hebrew after it |
| clear, but for supplied words | the same, but words the translators supplied stand between; they are in `supplied_between` |
| unclear | the English order crosses the division, or the Hebrew word has no English word; `why_unclear` says which |
| verse end | |

| Isaiah | Clause ends: clear | supplied words | unclear | verse end | Accents: clear | supplied words | unclear | verse end |
|---|---|---|---|---|---|---|---|---|
| 2 | 47 | 1 | 0 | 22 | 110 | 4 | 19 | 22 |
| 3 | 42 | 7 | 3 | 26 | 100 | 12 | 13 | 26 |
| 4 | 13 | 1 | 2 | 6 | 35 | 3 | 11 | 6 |
| 5 | 95 | 8 | 1 | 30 | 149 | 15 | 30 | 30 |
| 6 | 53 | 2 | 1 | 13 | 68 | 5 | 20 | 13 |
| 7 | 59 | 6 | 3 | 25 | 132 | 13 | 20 | 25 |
| 8 | 68 | 4 | 2 | 23 | 120 | 5 | 22 | 23 |
| 9 | 47 | 3 | 5 | 20 | 92 | 9 | 24 | 20 |
| 10 | 73 | 15 | 6 | 34 | 150 | 19 | 39 | 34 |
| 11 | 35 | 1 | 1 | 16 | 86 | 1 | 17 | 16 |
| 12 | 18 | 0 | 1 | 6 | 22 | 0 | 8 | 6 |
| 13 | 47 | 0 | 5 | 22 | 98 | 3 | 26 | 22 |
| 14 | 75 | 13 | 3 | 32 | 137 | 18 | 27 | 32 |
| 50 | 45 | 5 | 0 | 11 | 79 | 6 | 9 | 11 |
| 51 | 91 | 15 | 1 | 23 | 135 | 17 | 16 | 23 |
| 52:1-2 | 11 | 1 | 0 | 2 | 15 | 0 | 0 | 2 |

A clause that another clause interrupts has a row for each piece (3:13). At 10:14, 13:14 and 51:4 the first piece is only the prefix *and*, written together with the next word, so it has no row. At 13:7 the BHSA writes no silluq at the end of the verse; the table has one all the same. A stroke that only keeps two words apart (paseq) has a row, but no grade.

**Accent grades** (`accent_grade`, 1 the strongest) are a rough guide, and scholars differ about them.

- Dresher sorts the dividing accents into "four hierarchical levels" ("The prosodic basis of the Tiberian Hebrew system of accents", 1994, p. 4). My grades 1 to 4 are meant as his four levels. Which accent stands at which level I gave from general knowledge; his article does not list them all.
- Wickes rejects a ranking of this kind as "fanciful and misleading" (*Two Treatises on the Accentuation of the Old Testament*, 1887, vol. 2, pp. 14-15). For him the value of an accent is "*relative*, not absolute" (p. 58): atnah may mark the fullest pause in one verse and the feeblest in another.
- So **compare accents only inside one verse.** Tifha is grade 2, but it normally comes before an atnah or silluq whatever the sense, so it often marks only a small pause, as after *And upon* in 2:14. For the main division of a verse, look at atnah first, then zaqef.

**How the two witnesses compare inside the verses of Isaiah 2:**

- Of 48 clause ends, 36 fall at an atnah or a zaqef.
- Of 21 atnahs, 17 fall at a clause end. The other four are 2:1 *Amoz saw / concerning*, 2:10 *in the dust / for fear*, and 2:19 *of the earth / for fear* with its near twin in 2:21 *the ragged rocks / for fear*. There the accents make their main division and the ETCBC has none.
- In Isaiah 3 to 5, 50 of 56 atnahs fall at a clause end. The other six are 3:1, 3:2, 3:3, 4:3, 4:4 and 5:8.
- In Isaiah 6 to 14 and 50:1 to 52:2, 203 of 223 atnahs fall at a clause end. The other twenty, by their Hebrew numbers, are 7:3, 7:4, 7:5, 7:19, 8:2, 8:18, 8:23, 9:6, 9:8, 10:21, 10:23, 11:2, 12:3, 13:5, 13:13, 13:19, 14:3, 14:5, 14:18 and 14:28.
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

- **Checked by program:** the hand matches have all 8,647 King James words in order, and "no Hebrew word" is given to exactly the 323 words in italics.
- **Checked against the Strong's numbers:** 3,013 of the 3,055 tagged words agree. We read the other 42. They are matters of tagging: a variant number of the same or a related word, or the number of a neighboring word. One is a real choice: at 7:11 the King James reads *ask it*, but the Hebrew word can also mean *to Sheol*, and TAHOT takes it so.
- **Resting on the hand match alone:** the other 5,592 words. Most are small (*the*, *of*, *shall*) or supplied. My rule was that a small word goes with the word it introduces, so *of Amoz* stays together. **A small part has had other readers.** CodAM, of another model family, read 100 words at clause ends without seeing my answers, and 96 agreed. One of the other four moved a division: at 50:4 *how* now goes with *to speak*, not with *know*. The other three stay as they were. ClAM, also a Claude model and seeing my answers, read 142 of them, drawn at random, and would change none. It named three words where another choice is as good (3:24 *well*, 10:25 *a*, 11:8 *the*); none is at a clause end.
- **Not used:** the lines on tanakh-reader.com.

## Credits and license

- Clauses, text and accents: BHSA, Eep Talstra Centre for Bible and Computer, CC BY-NC 4.0, doi above. **The `divisions` tables are made from these data, so they are for noncommercial use with this credit.** The repository's MIT license does not cover them.
- MACULA Hebrew Linguistic Datasets, <https://github.com/Clear-Bible/macula-hebrew/>, CC BY 4.0.
- TAHOT, STEPBible.org, Tyndale House Cambridge, CC BY 4.0, <https://github.com/STEPBible/STEPBible-Data>.
- King James words, italics and Strong's numbers: MetaV, viz.bible, CC BY-SA 3.0.
- Greek of Isaiah: the CCAT/CATSS morphological Septuagint, University of Pennsylvania, for noncommercial use. Only the verse above is quoted; the accents are written from its code, and the English is mine.
