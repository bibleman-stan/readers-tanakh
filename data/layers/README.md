# Where other divisions of the Hebrew open a line

One file for each book: `{"clause": {"2:22": [1, 6, 11]}}` says that in verse 2:22 the clause view opens a line at words 1, 6 and 11. A word is one `<span>` of the page's Hebrew, counted from 1; the words of a pair joined by maqqef are two. The files hold no text.

| Layer | What it is | Verses | Lines |
|---|---|---:|---:|
| `half_verse` | the ETCBC's half-verses | 22,942 | 44,653 |
| `sentence` | the ETCBC's sentences | 22,932 | 64,272 |
| `clause` | the ETCBC's clauses | 22,650 | 85,405 |
| `clause_atom` | the ETCBC's clause atoms, the unbroken pieces of clauses | 22,650 | 87,573 |
| `atnah` | after the word with the accent atnah, on our own page | 23,202 | 44,756 |

The reader has 23,213 verses. A verse missing from a layer has no safe division there: in 271 verses our words differ from the ETCBC's, in 291 a clause begins inside a printed word (in 10, a sentence), and in 11 atnah stands twice or on the last word. In 2 Samuel 5:2 the words can be matched in two ways that divide the clauses differently, so it is left out too. Nothing was moved to make a verse fit. A clause that resumes after an interruption opens no new line in `clause`; it does in `clause_atom`. In 458 verses a clause begins between the two words of a maqqef pair.

**Sources.** The four ETCBC layers are taken from BHSA 2021, Eep Talstra Centre for Bible and Computer, Vrije Universiteit Amsterdam, [doi 10.17026/dans-z6y-skyh](https://doi.org/10.17026/dans-z6y-skyh), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): credit wherever they are shown, noncommercial use only. `atnah` comes from the accents of STEPBible TAHOT, CC BY 4.0. It is a mark, not a full reading of the accents.

Our words follow the form that is read (qere) and the ETCBC's the form that is written, so each word may match either; 903 verses match only that way.

**Made by** `py -3 5-machinery/scripts/build_layers.py <folder of the BHSA 2021 .tf files>`. **Checked by** `node 5-machinery/tests/layers.cjs`, and against CodPipe's separate program (atu-pipeline `e25df62`): wherever both give a division, all agree.
