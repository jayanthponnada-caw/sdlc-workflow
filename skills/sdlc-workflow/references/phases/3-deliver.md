# Phase 3 — Deliver

Keep `mainPhase: 3`. Every path, repair, helper and nested gate uses
[Lite verification](../verification.md#lite), regardless of the final choice.

## Milestone delivery and optional subloop

1. Confirm frozen VISION covers the milestone. Project the frontier in PLAN.
   Resolve status and apply instructions for the active OpenSpec change.
2. Assess Phase 0 (confirmed outcome, no new intake decision), Phase 1
   (current PLAN and OpenSpec proof) and Phase 2 (reviewed scope, no blocker).
   Cite inherited gates in the primary issue.
3. Choose `direct` only for simple work with all three gates satisfied.
   Choose a **Lite subloop** for missing or invalidated proof or a complex
   group, even with a valid plan. Coupled decisions across modules, a multi-step
   write needing recovery or unclear error propagation signal complexity.
4. Record the reason, group ID, parent return point and `activeGate` before
   descending. Reuse the driver, checkout, issue, ledger and change. No new
   session, bootstrap, goal handoff, main reports or full gate.

### Lite subloop

- **Orient, plan, review.** Confirm the group's outcome, owner, failure paths,
  order and smallest proof against the plan. Skim satisfied gates by reference.
  Reopen only gaps and affected successors, starting at the earliest unmet
  gate. Follow [decision routing](../decision-loop.md) and [coordination](../coordination.md).
  A bounded helper proposes corrections. The coordinator integrates them
  without reversing PLAN or expanding scope.
- **Deliver.** Use the task steps below. Recurse only for a strictly smaller
  complex group with its own observable outcome. Resume at the deepest
  unfinished gate. Repair an unchanged failure directly.
- **Verify and consolidate.** Perform [Lite review](4-verify.md#milestone-path).
  For a child group record its result and proof, then restore the parent gate.
  No sync, archive, issue closure, push or milestone advancement for a child.

## Task steps

1. Implement the smallest dependency-complete group with Engineering Principles,
   Ponytail ultra and [deep modules](../deep-modules.md). Trace the changed user
   and data flows through success and relevant failure paths.
2. Run Ponytail Review against the group and callers. Repair in-scope defects
   at their owner, simplify with Ponytail ultra and fill only missing or
   invalidated functional proof. Never tick a task with an erroneous flow.
3. Helpers return findings and proposed ticks. The coordinator updates task
   and proof status, the ledger and adopted docs. Keep main specs frozen.
   Intent changes use [bounded repair](../corrections.md). Queue unrelated
   work in GitHub with reason and trigger. Checkpoint substantial recoverable
   groups under [checkpoint rules](../checkpoints.md).

**Milestone gate.** When all groups pass, verify the milestone once, reusing
child evidence. Complete [milestone Phase 5](5-consolidate.md) once. Start
the next milestone in PLAN order only after the [receipt](4-verify.md#gate-receipt).

**Main Phase 3 gate.** All milestones passed Phase 5 and all nested groups
returned with accepted proof. Only then enter main Phase 4.
