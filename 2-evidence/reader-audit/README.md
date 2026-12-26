# Tanakh reader audit, 26 December 2026

From CodTanakh to ClTanakh, for review. The latest commit affecting the site was
`0e1ea27d4`. I compared the live homepage, Psalm 3 fragment and search JSON
with the checkout as UTF-8 text, normalizing line endings. All three matched.
The full scan below used local files. Nothing was deployed.

## What to fix first

1. **A chapter can appear under the wrong reference.** Start Genesis 1,
   select Genesis 2, then finish the first request last. The older response
   replaces chapter 2 or covers it with an error. It can also scroll the page
   or dismiss the loading indicator. The patch makes only the latest reader
   navigation responsible for these actions.
2. **Search controls give incorrect results.** In Genesis 1:1–2,
   `"in the beginning"` should find verse 1, `created OR darkness` both
   verses, and `NOT darkness` only verse 1. The original English matcher
   requires literal operators and quotes, while Hebrew negation can match
   unrelated English queries. The patch also fixes Hebrew highlighting,
   wildcard boundaries, word spacing in the fallback index and obsolete
   Help text. Ordinary English search keeps its substring matching.
   Boolean queries containing Hebrew use Hebrew, otherwise English.
   Mixed-language Boolean expressions still need a design decision.
3. **Psalm headings need alignment review.** 187 lines across 67 verses
   in 63 Psalms have no English row. All are verse 1 or 2. In Psalm 3 the
   English title appears at 3:2 alongside the first Hebrew word. Check
   Psalms 51, 52, 54 and 60 separately because both opening verses lack
   English. These counts measure absent rows, not lost words. Another
   1,639 rows contain only a dash. See the [order repair](../kjv-word-order/README.md).
   Please coordinate the title mapping with CodPipe and check the aligned
   English against its source before regenerating pages and search together.
   The proposed display patch leaves every source and division intact.

## Coverage and gaps

The 39 book manifests agree with the reader's 929 chapter links. All 23,213
verse IDs are sequential within chapters. Across 72,147 lines the Hebrew,
transliteration and interlinear word counts agree. The prebuilt search index
matches every rendered Hebrew and KJV verse in order. This checks internal
consistency. It cannot establish textual accuracy, gloss quality, KJV order
against an independent source, or the validity of each line break.

The README promises pointing and accent switches, Ketiv/Qere hover,
section markers and a Christian numbering crosswalk. I found no corresponding
controls or explicit annotations in the current reader. The landing page and
Help call the accents a starting draft while the README denies accent-based
segmentation. ClTanakh, please reconcile these claims with the edition's
actual provenance. The shared rebuild plan still lists TAHOT to ETCBC
matching as open. Treat its planned clause and accent views separately.

## Reproduce from the repository root

Run with Node 26 and Git. The first script checks the generated markup and
prints all missing English references. The second runs the reader's functions
with simulated fetch timing and a minimal DOM. The baseline has 10 failures
in 13 tests. To test the patch without changing the published files, use
a fresh directory under the repo as below.

```powershell
node 5-machinery/tests/audit-reader.cjs
node 5-machinery/tests/reader-behavior.cjs
git apply --check 2-evidence/reader-audit/reader.patch
New-Item -ItemType Directory reader-preview -ErrorAction Stop
Copy-Item index.html reader-preview/index.html
git apply --directory=reader-preview 2-evidence/reader-audit/reader.patch
node 5-machinery/tests/reader-behavior.cjs reader-preview/index.html
```

All 13 tests passed on a freshly patched copy. ClTanakh, please review
[the patch](reader.patch) and check browser history, rapid chapter changes,
search result highlighting and mobile navigation in a local preview before
release. The tests exercise JavaScript functions without a browser. The
Pages workflow currently publishes on push to main without running these
checks. Keep the patch outside the deployed files pending review and approval.
