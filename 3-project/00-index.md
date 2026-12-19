# Handoff Index — Tanakh Reader

These handoffs describe the earlier edition. Start with [the reader guide](../README.md) for current work. Earlier procedures and line rules are historical under m222.

| File | Covers |
|---|---|
| `00-index.md` | This index and update protocol |
| `01-overview.md` | Project vision, scholarly landscape, methodological commitments, source-text rationale |
| `../4-process/03-architecture.md` | Repo structure, build pipeline (planned), private folder convention, data sources |
| `02-text-editorial.md` | How a chapter goes from raw TAHOT to gold-standard reading edition (headed "04 — Editorial Workflow") |
| `../4-process/02-operational-protocols.md` | **READ THIS CAREFULLY** — work-smarter operating discipline ported from sibling projects: find-the-class fixes, mandatory two-phase pipeline pattern, parallel dispatch, adversarial testing, tools-over-bash, tanakh-specific failure modes |

The slots `02-` and `05-13-` are intentionally skipped. Methodology (the colometry canon) lives in `private/01-method/colometry-canon.md`, not in handoffs, because it is pre-publication scholarly material. The `14-` slot mirrors the bofm/gnt convention so the operational-protocols file occupies the same numeric position across sibling projects (an internal convention only — repos remain publicly siloed per CLAUDE.md).

For the shared rebuild and current responsibilities, see `../../atu-method/00-start-here.md` (m222).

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

