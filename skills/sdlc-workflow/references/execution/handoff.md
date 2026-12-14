# Autonomous Goal Handoff

After main Phase 1 passes, before autonomous Phase 2, hand off once for the
remaining main loop and all subloops.

1. Reconcile the bound tuple and authority records, approvals and access.
2. Apply [human-only test](../decisions.md). Record passing conditions, continue other
   work and wait only at their boundary. Otherwise announce orientation/planning
   complete and Phase 2 autonomous; this requests no approval.
3. Helpers return a handoff request; only the coordinator writes/activates GOAL.
4. The coordinator records the selected mode in the primary issue. In Guided or
   Pairing mode, fill the template, show it without saving, and wait.
5. In Autonomous mode save the filled [prompt](../../templates/GOAL.md) in
   `execution/GOAL.md` (under 150 lines). Include the objective, proof, stop,
   approvals, authority links and SKILL.md's resume procedure. Run
   `snapshot <sessionRoot>` and copy its `goalHash` for this prompt.
6. Confirm ownership and append **one** dated Log receipt after the Phase 1 pass.
   Replace HASH and RUN-ID below. A receipt records what actually happened.

   - **Goal mode, including inside T3.** Inspect the host's current goal.
     When absent or complete, create the native goal with the full saved text.
     Reuse a matching active goal. Read it back and compare the full objective
     (ignore outer whitespace and CRLF differences). Only on an active match
     record `Goal: native active HASH`. No second user request is needed.
   - **Host lacks native goal tools.** Confirm that capability is absent, record
     `Goal: file only HASH; host lacks native goal tools` and continue here.
     A tool error, missing consent or a different live goal never qualifies.
   - **Explicit T3 workflow.** Verify the run ID equals Driver, record
     `Goal: workflow RUN-ID HASH` and return the boundary result. Never create
     a native goal inside that run.

**Gate:** For a mismatched, paused or uncertain goal, stop and reconcile ownership
before any retry. Never replace or duplicate live work. After interruption, inspect
the host again before recording a missing result. Keep the real timing of a late
activation and recheck affected gates. Preserve old evidence. Confirm the session
preflight after projecting Phase 2 and before doing its work. Guided and Pairing
sessions retain their offered prompt and wait.
