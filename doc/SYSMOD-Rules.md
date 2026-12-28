# Managing the SYSMOD rules

The rules that the SYSMOD viewer and the SysML v2 checker (switch *SYSMOD checks*) apply to a SYSMOD project have two parts:

| Part | Where | Contains |
|---|---|---|
| **Declaration** | `SYSMOD.sysml`, package `SYSMOD::Rules`, `constraint def SYSMODRuleSet` | one `assert constraint` per rule, typed by `AbstractSYSMODRule`: short name = rule id, declared name, `doc` = rationale, redefined attributes `title`, `severity` (enumeration `RuleSeverity`: `error`, `warning`, `info`) and optionally `enabled`; the constraint expression states the test. `Project::sysmodRuleSet` asserts the set for the project itself |
| **Evaluation** | `viewer/src/sysmod-viewer-core.js`, object `RULES` | one function per rule id: `(v, k) => [passed, text if passed, text if failed, not applicable]` |

The viewer and the checker read the declaration from the model (the library is part of it) and call the function with the same id. Without the library in the model, the built-in copy `DEFAULT_RULES` applies. The viewer test (`node viewer/test/smoke.mjs`) fails if `DEFAULT_RULES` and `SYSMOD.sysml` differ, or if a rule has no function or a function no rule.

## Tasks

- **Change title, severity, rationale:** edit the assert constraint in `SYSMOD.sysml`; then the same title/severity in `DEFAULT_RULES`. No code change otherwise.
- **Switch a rule off for a while:** `attribute :>> enabled = false;`.
- **Change what a rule tests or its message:** edit its function in `RULES`.
- **Add a rule:** (1) add `assert constraint <'SYSMOD-014'> myRule : AbstractSYSMODRule { doc /* why */ attribute :>> title = "…"; attribute :>> severity : RuleSeverity = RuleSeverity::warning; <constraint expression> }` to `SYSMODRuleSet`; (2) add `'SYSMOD-014'` to `RULES`; (3) add it to `DEFAULT_RULES`; (4) run the tests. Rule ids are never reused.
- **Delete a rule:** remove the assert constraint (and the entry in `DEFAULT_RULES`, and the function). If the rule only should rest, use `enabled = false`.
- **A rule that is declared but has no function** (the library is newer than the viewer) is not run; `rulesReport()` lists it.

## The constraint expressions

Each rule states its test as a constraint expression over `project`, e.g. `SequenceFunctions::size(project.projectStakeholders) > 1`. The sysml-toolkit (0.13.1) parses and resolves them (no findings in the library), but its evaluator (`Session.verify`) decides only constraints over attribute values. For the structure of a project (is a part redefined, how many parts, does a relationship exist) it answers *undecided*, in the definition and in a usage of `Project`. So the viewer and the checker evaluate by id with `RULES`; the expressions state each rule and are kept equal to it by hand. The rule set is the master: a rule that is not in `SYSMOD::Rules` does not run in the viewer or the checker.

## Later

When the SysML v2 engine can evaluate constraint expressions over the structure of a model, the function in `RULES` goes away, rule by rule. The ids, titles and severities stay.
