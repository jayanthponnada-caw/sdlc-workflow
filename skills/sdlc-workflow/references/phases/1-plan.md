# Phase 1 — Plan

1. Plan the smallest end-to-end slice. Identify the [module owner and flow](../deep-modules.md),
   including the expected result, failure behavior and smallest functional proof.
   Apply Engineering Principles in Guide mode and Ponytail ultra. Use [Ponytail Review](../../../ponytail-review/SKILL.md)
   on the proposal and affected callers before accepting scope. Record needless
   work removed, retained safeguards and the smallest proof for each risk.
   Have planners trace every write path back to its real caller. For a new or
   replacement role, search all accepted specs and live docs for the old role
   name and list each hit with its disposition.
2. Keep OpenSpec outcome-focused:
   - Requirements describe observable behavior and scenarios.
   - Design records only load-bearing ownership, transactions and side-effect
     ordering, security, compatibility, data invariants, and necessary seams.
   - Tasks name deliverable slices and observable proof.
   - Parity requirements ("match X") name every real variant of X's policy input
     in tasks.md; use table-driven tests over that list.
   - Recommendations are non-binding; private helper names, adapters, and file
     layouts constrain delivery only when correctness depends on them.
   Each parallel group registers and runs its own new tests. Integration keeps
   only the registries all groups truly share.
3. Set the archive order across milestones. Before parallel planning, put the
   coordinator's ruling on each overlap in every planner's brief, including who
   owns shared rules and writes.
   Preserve the current stable milestone ID and issue. Give each additional
   independently governed milestone one linked tracker issue and one deterministic
   OpenSpec change. Reuse the active change for the same outcome. Project its
   delivery path as `direct` for simple covered work, `subloop` for complexity
   or missing or invalidated early proof, or `pending` until
   Phase 2 evidence lets Phase 3 finalize it. A milestone drafted ahead of its
   dependency cites that milestone's outputs by name ("as M03 ships") rather than
   restating formats; before building, the milestone's first task checks its
   plan's assumptions against what the dependency actually shipped.
4. Refine draft VISION only from disposed evidence or a human material decision.
   An unsupported draft-scope change opens a bounded Phase 0 repair before the
   edit; frozen scope uses the vision-breach rule. Update PLAN only with milestone
   outcomes/order/dependencies, coarse phase projection, current frontier, and
   authority links. Keep exact state in the issue and detailed
   behavior/design/tasks in OpenSpec.
5. Record any observed planning command in the milestone verification ledger.
6. Use material decision routing only when its selection test matches; the
   coordinator decides routine sequencing and technical trade-offs.

Plan deeply enough that a smaller implementation model can deliver each slice
from recorded outcomes, constraints, ownership, side effects, failure behavior,
and proof. Stop when the gate is satisfied; leave speculative alternatives and
non-binding private structure to delivery.

**Gate:** assumptions and exclusions explicit; smallest boundary selected;
every milestone has one issue and change; every task has observable proof; PLAN,
VISION, the primary issue, and OpenSpec agree without duplicating authority.

After the main-loop gate passes, load [driver handoff](../execution/handoff.md) before
Phase 2. A subloop Phase 1 never repeats this handoff.
