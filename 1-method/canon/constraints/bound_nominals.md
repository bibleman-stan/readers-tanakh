# Bound Nominals — Constraint Sub-file

Constraints governing prosodic-word and NP-level indivisibility.
Master index: [../constraint_catalog_v1.md](../constraint_catalog_v1.md)

## Constraints in this file

- **TNK-JM13-maqqef-group** — Maqqef-group indivisibility (Prec 1, HARD, BIND)
- **TNK-JM103-proclitic-stranding** — Proclitic line-final stranding (Prec 1, HARD, BIND)
- **TNK-JM103e-compound-prep-object** — Compound-preposition object stranding (Prec 1, HARD, BIND)
- **TNK-JM129-construct-chain** — Construct-chain integrity (Prec 2, HARD, BIND)

## Interaction notes

TNK-JM13 and TNK-JM103 operate at the sub-word level (prosodic-word boundary); they fire before any NP-level or clause-level constraint. TNK-JM129 fires at the NP level (NPofNP constituent). When a construct chain is also maqqef-joined, TNK-JM13 fires first (Prec 1); TNK-JM129 is redundant in that case but fires separately for non-maqqef construct chains.

TNK-JM103e (compound preposition) is a superset of TNK-JM103 in the sense that any compound preposition whose object is stranded also has a proclitic-stranding issue, but the mechanisms differ: TNK-JM103 covers single morpheme-prefix proclitics; TNK-JM103e covers multi-morpheme compound prepositions that are orthographically independent words.

## Validator coverage

| Constraint | Primary Validator | Notes |
|---|---|---|
| TNK-JM13 | validate_maqqef_integrity.py | Syntax layer |
| TNK-JM103 | validate_line_final_tokens.py | Syntax layer |
| TNK-JM103e | validate_compound_preposition_object.py | Colometry layer |
| TNK-JM129 | validate_construct_chain.py + validate_bare_construct_head.py | IR path + fallback |
