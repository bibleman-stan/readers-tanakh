# Where other divisions of the Hebrew open a line

One file for each book: `{"clause": {"2:22": [1, 6, 11]}}` says that in verse 2:22 the clause view opens a line at words 1, 6 and 11. A word is one `<span>` of the page's Hebrew, counted from 1; the words of a pair joined by maqqef are two. The files hold no text.

| Layer | What it is | Verses | Recorded starts |
|---|---|---:|---:|
| `half_verse` | the ETCBC's half-verses | 23,145 | 45,049 |
| `sentence` | the ETCBC's sentences | 23,145 | 64,961 |
| `clause` | the ETCBC's clauses | 22,853 | 86,304 |
| `clause_atom` | the ETCBC's clause atoms, the unbroken pieces of clauses | 23,144 | 90,065 |
| `atnah` | after the word with the accent atnah, on our own page | 23,202 | 44,756 |

The reader has 23,213 verses. In 68 the Hebrew letters differ from the ETCBC text, including 36 with TAHOT X additions. The two ways of placing 2 Samuel 5:2 disagree on the clause boundaries. In 11 verses atnah occurs more than once or on the final word. Those verses retain Reader lines in the affected views.

The reader's Clauses view uses `clause_atom`, which includes resumed clauses. The separate `clause` table records only first openings and still requires every opening to coincide with a word. In Clauses and Sentences the reader keeps all whole-word openings and reports omitted breaks within a word. For example, `omitted.clause_atom["7:16"]` in Genesis is 1. The counts cover 310 internal clause breaks in 291 verses and 12 internal sentence breaks in 10 verses. Starts within maqqef pairs are included in the table and marked inline.

**Sources.** The four ETCBC layers are taken from BHSA 2021, Eep Talstra Centre for Bible and Computer, Vrije Universiteit Amsterdam, [doi 10.17026/dans-z6y-skyh](https://doi.org/10.17026/dans-z6y-skyh), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): credit wherever they are shown, noncommercial use only. `atnah` comes from the accents of STEPBible TAHOT, CC BY 4.0. It is a mark, not a full reading of the accents.

Our words follow the form that is read (qere) and the ETCBC's the form that is written, so each word may match either; 1,106 verses match only that way.

**Rebuild** with `py -3 5-machinery/scripts/build_layers.py <folder of the BHSA 2021 .tf files>`, then `py -3 -B 5-machinery/scripts/line_aids.py`. Check both sets with `node 5-machinery/tests/layers.cjs` and `node 5-machinery/tests/line-aids.cjs`. CodPipe's earlier checks at atu-pipeline `e25df62` and `0ed2986` predate the partial divisions.
