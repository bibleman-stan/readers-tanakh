# Tanakh Reader — Colometric Reading Edition of the Hebrew Bible

[![Text: CC-BY-4.0](https://img.shields.io/badge/STEPBible--TAHOT-CC--BY--4.0-green.svg)](https://creativecommons.org/licenses/by/4.0/)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-blue.svg)](LICENSE)
[![Live](https://img.shields.io/badge/Live-tanakh--reader.com-blue.svg)](https://tanakh-reader.com)

A colometric reading edition of the Hebrew Bible. The Masoretic Text is reformatted into **sense-lines** — each line one **atomic thought unit (ATU)** — and rendered alongside three conforming layers: transliteration, an interlinear morphological gloss, and the King James English. The formatting recovers compositional architecture that prose paragraphs hide and lets a non-expert reader take Scripture one atomic thought at a time.

**Live at [tanakh-reader.com](https://tanakh-reader.com).**

## What This Edition Provides

- **Four conforming layers per cola.** Hebrew (RTL, pointed) / transliteration / interlinear morphological gloss / KJV English — all line-aligned to the same atomic-thought break.
- **Modern-mode pill** toggles the English row between the KJV verbatim and a modernized rendering; the underlying anchor remains the KJV.
- **Toggleable niqqud and te'amim** on the Hebrew row (preserved for textual fidelity; do not drive editorial decisions — see *Method*).
- **Ketiv / Qere** display with hover for the alternate reading.
- **Petucha / Setuma** divisions preserved as structural cues.
- **TaNaK book order** (Torah / Nevi'im / Ketuvim) with Hebrew-primary versification and a Christian-numbering crosswalk.

## Edition and rebuild

The pages in [books](books/) preserve the existing edition. See the
[publication list](.github/site-files.txt) for the files the site serves.

Under [m222](https://github.com/bibleman-stan/atu-method/blob/main/method-decision-log.md),
the five readers share a computational pipeline and documentation. Each
automated view follows its named method on a specific edition of the text.
Stan's hand-curated edition is separate. No old line decision automatically
changes either one. Keep the deployed pages intact until a replacement is
verified and approved. Earlier implementation details are available at
Git tag `before-clean-slate-2026-12-19`.

## Textual evidence

**The te'amim are textual evidence, not editorial authority.** Niqqud, te'amim, sof pasuq, paseq, and versification are preserved as part of the Masoretic textual tradition but carry no force in editorial decisions (this was an explicit canon revision; the project does not implement a te'amim-prior or te'amim-derivative segmentation). The Westminster Leningrad Codex (transmitted via STEPBible TAHOT) is the textual base; OSHB and UXLC serve as transcription cross-checks; Miqra `al pi ha-Mesorah is vendored as Aleppo-tradition reference. The project does not adjudicate the Masoretic Text against ancient versions.

The methodology's grammatical grounding follows standard reference grammars — **Waltke & O'Connor**, *An Introduction to Biblical Hebrew Syntax* (1990), and **Arnold & Choi**, *A Guide to Biblical Hebrew Syntax* (2003) — supplemented by Joüon-Muraoka and GKC.

## Data Sources

| Source | Role | Tradition | License |
|---|---|---|---|
| [STEPBible TAHOT](https://github.com/STEPBible/STEPBible-Data) | Primary base text + Strong's tagging | Leningrad | CC-BY-4.0 |
| [viz.bible MetaV](https://viz.bible) | Per-KJV-word Strong's anchor | n/a | open |
| [Open Scriptures Hebrew Bible](https://github.com/openscriptures/morphhb) | Transcription cross-check | Leningrad | CC-BY-4.0 |
| [Tanach.us (UXLC)](https://tanach.us/) | Transcription cross-check | Leningrad | No restrictions |
| [Miqra `al pi ha-Mesorah](https://opensiddur.org/readings-and-sourcetexts/mekorot/tanakh/miqra-al-pi-ha-mesorah-a-new-experimental-edition-of-the-tanakh-online/) | Tradition reference | Aleppo | CC-BY-SA |
| [Macula Hebrew lowfat](https://github.com/Clear-Bible/macula-hebrew) | Constituent-tree syntactic primitive (validators) | n/a | CC-BY-4.0 |

## How to Cite

```
Stan the Bible Man. Tanakh Reader: A Colometric Reading Edition of the
Hebrew Bible. 2026.
https://github.com/bibleman-stan/readers-tanakh
https://tanakh-reader.com

Stan the Bible Man. ATU Method: Computational Colometry for Canonical
Texts. 2026. https://github.com/bibleman-stan/atu-method
```

Machine-readable citation: [CITATION.cff](CITATION.cff) (auto-rendered by GitHub's "Cite this repository" widget).

## License

- **Hebrew text (primary):** CC-BY-4.0 (STEPBible / Tyndale House Cambridge)
- **Other vendored sources:** see *Data Sources* above
- **Scripts and web app:** MIT License

## Contributing

When reporting a problem, identify the edition, reference and view. Check
the supplied text and divisions before proposing a display change.
