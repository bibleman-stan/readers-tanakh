# Tanakh Reader — Claude Code Instructions

**Work here. Do not hand off.** The gates live where the corpus lives: the
pre-commit validators and the regression gate in `refresh_book.py` run in this
repo. (Until 2026-11-30 this file told sessions to hand off to a user-home
orchestrator at `C:\Users\bibleman\`; that orchestrator was retired in the
2026-06-28 repo-autonomy reorganization and no longer exists.)

## What this is

A colometric reading edition of the Hebrew Bible at **tanakh-reader.com**. Each line on the page is an atomic thought unit (ATU); four layers stack per Hebrew cola — Hebrew (RTL pointed) / Translit / Interlinear / KJV verbatim. Modern pill toggles archaic→modern on the English row only. Sibling to readers-bofm + readers-gnt.

- **Data sources**: TAHOT for v0/v1 (word-stream canon); BHSA via Text-Fabric for ATU boundary identification (in `~/repos/biblical-corpora/bhsa/`)
- **Source files**: `data/text-files/v2/heb/` — the **deployed mechanical-first pipeline** ATU output (BHSA clause-atoms + binding rules; Aramaic verses held). Single source of truth the reader builds from. The *source text* (v0 forms / consonants / niqqud / te'amim) is never modified; the ATU partitions are regenerable method output, **not** a hand-edit oracle.
- **Build**: `PYTHONIOENCODING=utf-8 py -3 5-machinery/scripts/refresh_book.py --book <slug> --build` runs `apply_validators.py → propagate_editorial_layers.py → regenerate_english.py → build_books.py` with regression-gate enforced
- **Live deploy**: tanakh-reader.com — GitHub Actions publishes only the paths in `.github/site-files.txt` (since 2026-11-30). A file the reader needs must be on that list.
- **Pipeline implementation**: `5-machinery/scripts/atu_pipeline_v2/` (mechanical-first, 14 binding rules). What remains **deferred** is the separate **BHSA-canon-migration** — switching the word-*form* source from TAHOT to BHSA; `data/text-files/v2-pipeline-draft/` is scratch for that, NOT the ATU-break status.

## Where to look

| For | Go to |
|---|---|
| **decisions waiting on Stan** | `atu-method/method-pending-decisions.md` — this repo has no queue of its own; tag the entry *tanakh* |
| **decisions already made** | `atu-method/method-decision-log.md` |
| what is live, per reader | `atu-method/2-evidence/deployment-status.md` — never infer it from this file |
| the doc map | [`3-project/00-index.md`](3-project/00-index.md) |
| retractions | [`2-evidence/retraction-log.md`](2-evidence/retraction-log.md) |
| cross-corpus method (authoritative for canon) | `atu-method/00-start-here.md`, `atu-method/1-method/framework.md`, `atu-method/1-method/binding-rules-hebrew.md` |
| pipeline + apparatus docs | `atu-method/3-implementation/toolset-architecture.md`, `atu-method/3-implementation/apparatus.md` |
| the code | `5-machinery/` (`scripts/`, `validators/`) |

**Before acting on anything decided in another repo, read that repo's session
transcript** (`JSONL: <workspace>`). Decisions made in `atu-method` or
`readers-bofm` routinely govern work here.

## Editorial discipline (Tanakh-specific; applies whenever touching this repo)

Moved here 2026-05-29 from user-level `~/.claude/CLAUDE.md` as part of the orientation-file restructure (per-repo-shard recommendation from the absorption audit). These ALL stay load-bearing whenever Hebrew/Tanakh work is in scope:

- **Anchor in Hebrew syntax, not English-translation surface.** KJV smooths wayyiqtol chains into English temporal subordinations ("when she saw"). Check Macula `_morph_tag` before agreeing/disagreeing with an editorial intuition sourced from English. Wayyiqtols (`Vqw*`, `Vnw*`) without intervening subordinator = sequential chain → split per framework.
- **Stan-flagged verse = class-investigation directive.** Diagnose underlying pattern → audit self first (bidirectional test + binding rules from `binding-rules-hebrew.md`) → only if step 2 finds a real gap, investigate corpus-wide.
- **Editorial-call structure.** When Stan names a verse with desired partition: line 1 = "Got it — [Stan's reading]"; line 2-N = the diff. No leading analytical defense of alternatives.
- **Cascade integrity.** `apply_validators.py` causes regression → revert → root-cause → fix → re-apply with integrity gate. Do NOT build downstream-recovery tools first.
- **No editorial overlay has force.** Te'amim, niqqud, sof-pasuq, paseq, versification: preserved for textual fidelity, zero force in editorial decisions.
- **Audit the foundation, don't assume it.** When residuals cluster and look "irreducible," suspect the substrate first (normalizer/parser/treebank) and verify each form against the ACTUAL parser, not a spelling heuristic — an unaudited foundation poisons every rule above it (51% of EME -eth/-est verbs were mis-tagged behind a suffix-only gap-detector).
- **Read full untruncated lines; audit proactively.** Truncation hides fractures (subject severed from predicate). When Stan flags ONE symptom, do a full untruncated line-by-line audit of the affected book and surface the rest yourself — don't make him flag them one at a time. Verify expected behavior, not just the absence of a diff.
- **User-facing site copy stays scholarly — NO internal jargon.** Internal substrate/method terms (gold, spray, judgment-residual, fly-swatting, v1.5/v2 stage labels) must NEVER appear in live reader text — name the actual scholarly object. Scan ported/rebranded reader copy for leaks before deploy.

## History

The full prior operational discipline (183-line CLAUDE.md, before the 2026-05-19
vault unification) is archived at
[`_archive/2026-05-19-pre-unification/CLAUDE.md`](_archive/2026-05-19-pre-unification/CLAUDE.md),
with the old cross-repo directives queue beside it. This file was a hand-off stub
from 2026-05-19 until 2026-11-30; it was rewritten on `readers-bofm`'s pattern
under atu-method decision m17.

`Audit-skippable per §7.3 (§7.4 — documentation only; no canon, no rule, no data)`
