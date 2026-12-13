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
4. Close or update the primary issue, record deferrals with
   owner/reason/trigger, and update PLAN only after the evidence contract passes.
5. Apply the mode and stop condition. A direct or subloop milestone returns to
   main Phase 3 for the next dependency-ready same-root milestone; main Phase 5
   completes the session. A different root requires user direction.
6. Report a main phase change through [reporting.md](../reporting.md); report a
   milestone boundary in chat and the primary issue. Write the Phase 5
   [gate receipt](4-verify.md#gate-receipt), run the gate-acceptance preflight, then
   complete the mandatory checkpoint from `SKILL.md` as the last tracked write
   before advancing.

**Gate:** main specs contain only accepted behavior; every applicable active
change is archived; records are evidence-backed; the milestone or session is
complete; next item, blocker, or stop is unambiguous; its checkpoint is pushed.
