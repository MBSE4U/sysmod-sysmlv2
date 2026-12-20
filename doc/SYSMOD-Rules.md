# Managing the SYSMOD rules

The rules that the SYSMOD viewer and the SysML v2 checker (switch *SYSMOD checks*) apply to a SYSMOD project have two parts:

| Part | Where | Contains |
|---|---|---|
| **Declaration** | `SYSMOD.sysml`, package `SYSMOD::Rules` | one `constraint def` per rule: short name = rule id, declared name, `doc` = rationale, attributes `title`, `severity` (enumeration `RuleSeverity`: `error`, `warning`, `info`), `enabled` |
| **Evaluation** | `viewer/src/sysmod-viewer-core.js`, object `RULES` | one function per rule id: `(v, k) => [passed, text if passed, text if failed, not applicable]` |

The viewer and the checker read the declaration from the model (the library is part of it) and call the function with the same id. Without the library in the model, the built-in copy `DEFAULT_RULES` applies. The viewer test (`node viewer/test/smoke.mjs`) fails if `DEFAULT_RULES` and `SYSMOD.sysml` differ, or if a rule has no function or a function no rule.

## Tasks

- **Change title, severity, rationale:** edit the constraint def in `SYSMOD.sysml`; then the same title/severity in `DEFAULT_RULES`. No code change otherwise.
- **Switch a rule off for a while:** `attribute enabled = false;`.
- **Change what a rule tests or its message:** edit its function in `RULES`.
- **Add a rule:** (1) add `constraint def <'SYSMOD-016'> MyRule { doc /* why */ attribute title = "…"; attribute severity : RuleSeverity = RuleSeverity::warning; attribute enabled = true; }` to `SYSMOD::Rules`; (2) add `'SYSMOD-016'` to `RULES`; (3) add it to `DEFAULT_RULES`; (4) run the tests. Rule ids are never reused.
- **Delete a rule:** remove the constraint def (and the entry in `DEFAULT_RULES`, and the function). If the rule only should rest, use `enabled = false`.
- **A rule that is declared but has no function** (the library is newer than the viewer) is not run; `rulesReport()` lists it.

## Later

When the SysML v2 engine can evaluate constraint expressions, the body of the `constraint def` can hold the test itself and the function in `RULES` goes away, rule by rule. The ids, titles and severities stay.
