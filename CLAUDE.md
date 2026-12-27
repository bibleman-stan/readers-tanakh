# Tanakh reader: Claude Code instructions

tanakh-reader.com shows the Hebrew Bible divided into lines, with a transliteration, a word-by-word gloss and the King
James English under each line.

## What governs the work

- **One plan covers all five readers** (Stan, 2026-12-19, m222): `atu-nlp-wiki/admin/rebuild-plan.md`. What still holds
  from earlier rulings is in `atu-nlp-wiki/admin/rulings-in-force.md`.
- **The pages now online stay as they are** until a replacement is checked and Stan approves it.
- **The old line rules, overrides, holds and adjudications govern nothing in the rebuild.** The old programs stay only
  where the online edition needs them.
- The rebuild has two products: automated layers, each a named, published method run by a program on one fixed text, and
  Stan's edition, made by hand. No program fills in, corrects or scores Stan's edition.
- **Everything that stays has to be justified,** and a change carries its documentation with it.

## Who does what

CodTanakh and ClTanakh are equal colleagues on the reader. Either can
investigate, propose, implement, test or challenge a change. Trade roles
as the work warrants. Neither is the other's supervisor or a release gate.

Share a reproducible example early. Coordinate edits to the same files.
Check each other's conclusions independently, including assumptions in
your own earlier work. When you disagree, identify what evidence would
settle it and run that check together. Bring unresolved editorial choices
and material risks to Stan. Keep the current exchange in
[the reader audit](2-evidence/reader-audit/) when direct messaging is unavailable.

| Who | Does |
|---|---|
| **This repo** | the website: pages, display, what gets published |
| **CodPipe** (Codex, `atu-pipeline`) | the computing: checking editions, word numbers, parses, Text-Fabric, layers |
| **ClWiki** (`atu-nlp-wiki`) | research, how results are evaluated, the plan |
| **ClAM** (`atu-method`) | advice on method and source; decisions, open and made |
| **CodAM** (Codex) | leads the clean-up, challenges designs |

A display fault is fixed here. A fault in the data goes to CodPipe. Never change the words
or a supplied division to repair the display.

Still open for this reader: matching its text (STEPBible TAHOT) to the ETCBC's. The plan uses the ETCBC's own clauses, and
the Masoretic accents as a layer of their own.

## The edition now online

| What | Where |
|---|---|
| Hebrew lines, and the three layers matched to them | `data/text-files/v2/`: `heb/`, `translit/`, `eng-interlinear/`, `eng-kjv/` |
| rebuild one book | `PYTHONIOENCODING=utf-8 py -3 5-machinery/scripts/refresh_book.py --book <name> --build` |
| what gets published | `.github/site-files.txt`; a file the site needs must be on it |
| map of the documents | `3-project/00-index.md` |

Committing a change under `v2/heb/` makes the commit hook rebuild that book and add the whole English, gloss,
transliteration and `books/` folders to the commit. Make sure nothing unrelated is changed there first, and read the
finished commit.

The English lines are made with `atu-method/atu_method/kjv_alignment/`, and the Modern words with
`atu-method/atu_method/swaps/`. Check that both are there before a rebuild.

## Rules

- **This repository is public.** Commit only what may be given out. Restricted sources stay in `private/`, which is not committed. Keep every license, credit and source declaration.
- Before a push, look at every commit it would send and what it changes on the site. After it, compare the live page with what you meant to publish.
- Remove an old program only after checking what calls it. Never delete untracked or private files in a clean-up.
- Never change the Hebrew source text: letters, vowels or accents.
- Judge the Hebrew by the Hebrew, not by the King James wording. Look in the MACULA or ETCBC annotation first. Use a pattern in the spelling only where they have nothing.
- If a commit hook blocks, find the cause. Never run `--update-baseline` without Stan saying so.
- Never `--no-verify` without Stan saying so.
- The words on the site are for readers: no internal terms such as "gold", "v1.5" or "substrate".
- Before acting on a decision made in another repo, read it there. Open decisions: `atu-method/method-pending-decisions.md`; made: `atu-method/method-decision-log.md`.
