# Phase 5 — Consolidate

For nested groups [return to the parent](3-deliver.md#lite-subloop) with proof
and stop there. Only milestone and main boundaries use this sequence:

1. Confirm the applicable verification gate: focused milestone acceptance for a
   milestone, or the passed main Phase 4 gate under the explicit session
   verification policy.
2. For a bound active change, sync its accepted deltas to `openspec/specs/`,
   strictly validate the affected main specs by ID, then archive it.
   Pass the exact active `changeId`; after archive, retain its ID only as
   historical text and set the bound `changeId` to `none`. Use main specs and
   never reopen or inspect the archived change. With no active change, reuse valid spec checks and
   validate only uncovered affected specs. Never run a suite at closure.
3. Disposition due feedback and exceptions under
   [session-workspace.md](../session-workspace.md#carry-forward-and-dispositions);
   all remaining ones are due at main Phase 5. For an explicit request run the [retro](../retrospective.md#requested-retro).
4. Reconcile deferrals, helpers, approvals and the next action. Run the
   [checkpoint procedure](../coordination.md#checkpoint) on the final tracked
   work. Verify the actual push, or the existing pushed revision when unchanged.
   A delivery that lacks publication authority stays at the agreed stop. Use
   `awaiting-human` for a pending choice, `paused` for a human stop or `blocked`
   for an external dependency. Name the delivered work and remaining gate.
   Do not create an issue, publish, retry a refusal or relax the goal to get a pass.
5. For a milestone, record its receipt and return to main Phase 3 after
   preflight. For the main session, confirm that the latest verification
   still covers the checkout. Close or update the issue within authority.
   Launch the [final report](../reporting.md) once. Append a fresh
   [Phase 5 receipt](4-verify.md#gate-receipt) with an indented
   `  - Checkpoint: SHA` using the full confirmed commit ID. Keep this in
   the private Log. The checker compares clean HEAD, the bound branch and the
   local tracking ref. It cannot prove remote freshness or human consent.
6. Project `State: complete`, no open blockers, `changeId: none` and PLAN
   `Current main phase: complete` with all six steps checked. Immediately run
   the [completion preflight](../../SKILL.md#preflight) from the bound checkout.
   On failure restore the open projection, append the unmet gate and repair
   from the earliest finding. Keep historical receipts and valid work intact.

**Gate:** all evidence agrees and the checkpoint is pushed. Only then finish
the active driver, tick the final user-facing step and report completion.
A snapshot can exit zero to return diagnostics. Inspect both `ready` and
`state`. A rejected completion reports `blocked` and retains `declaredState`
and `findings` for recovery.
