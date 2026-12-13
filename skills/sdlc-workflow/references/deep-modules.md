# Design and trace the changed flow

Apply [codebase-design](../../codebase-design/SKILL.md#glossary) during planning,
implementation and review. For TypeScript use [the deep-module rules](../../setup-ts-deep-modules/SKILL.md#the-shape-this-enforces)
and the repository's package guide and exports. Read the shape only. Tool
installation, sample packages and configuration belong to explicit setup work.

- Put the decision and its invariants behind the smallest useful interface in
  the existing owner. Keep implementation private and acyclic. Other packages
  and tests use public entry points. Tests may share their own fixtures.
  Avoid speculative wrappers, giant barrels and new packages without a need.
- Trace the changed user action or input through validation, authorization,
  the owning decision, state changes and external effects to the visible result.
  Trace each affected error or denial to its caller. Check for invalid transitions,
  lost errors, duplicate writes, stale state and side effects after rejection.
- Before ticking a task, remove or fix each in-scope erroneous path at its owner
  and demonstrate the result through the interface. A failing path blocks the
  task. Record the affected path and proof with the existing task or ledger row.
  Preserve unrelated flows. If the fix changes agreed intent, use [corrections](corrections.md).
