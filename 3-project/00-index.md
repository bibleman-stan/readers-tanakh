# Handoff Index — Tanakh Reader

These documents capture project state so that any session (human or AI) can spin up with full context. Read them in order.

| File | Covers |
|---|---|
| `00-index.md` | This index and update protocol |
| `01-overview.md` | Project vision, scholarly landscape, methodological commitments, source-text rationale |
| `../4-process/03-architecture.md` | Repo structure, build pipeline (planned), private folder convention, data sources |
| `02-text-editorial.md` | How a chapter goes from raw TAHOT to gold-standard reading edition (headed "04 — Editorial Workflow") |
| `../4-process/02-operational-protocols.md` | **READ THIS CAREFULLY** — work-smarter operating discipline ported from sibling projects: find-the-class fixes, mandatory two-phase pipeline pattern, parallel dispatch, adversarial testing, tools-over-bash, tanakh-specific failure modes |

The slots `02-` and `05-13-` are intentionally skipped. Methodology (the colometry canon) lives in `private/01-method/colometry-canon.md`, not in handoffs, because it is pre-publication scholarly material. The `14-` slot mirrors the bofm/gnt convention so the operational-protocols file occupies the same numeric position across sibling projects (an internal convention only — repos remain publicly siloed per CLAUDE.md).

**Methodology and architecture references**: this repo's methodology canon at `private/01-method/colometry-canon.md` and several handoffs (01, 03, 04) cite framework material that now lives authoritatively in atu-method: `atu-method/1-method/framework.md`, `atu-method/1-method/glossary.md`, `atu-method/3-implementation/architecture.md`, `atu-method/3-implementation/apparatus.md` (the former change-protocol is now framework §7). When reading those handoffs, treat framework-level content as a recap and the atu-method docs as normative. *(Repointed 2026-11-30 from the retired atu-method docs/ folder; the files above were renumbered into the five tiers — the old names survive in their own headings.)*

---

## Update Protocol

When updating handoff docs, append a dated block at the bottom of the relevant file:

```markdown
---
### Update — 2026-MM-DD
- What changed
- What was decided
- New state
```

Never overwrite history — always append.

