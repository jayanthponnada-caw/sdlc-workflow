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
5. In Autonomous mode, the coordinator:
   - keeps `state: running` and records the handoff time with Phase 2 next;
   - saves the exact [template-based prompt](../../templates/GOAL.md) as
     `execution/GOAL.md`, under 150 lines;
   - under T3 workflow control, record the run ID and GOAL path as the
     handoff, return the boundary result and let the workflow continue. Never
     activate a native goal or self-prompt in that run.
   - in goal mode only, keeps the active goal only when its full prompt matches `execution/GOAL.md`;
     otherwise starts native goal mode with the full file. If native goal mode is
     unavailable, continue from that file in the same coordinator thread;
   - records the selected driver and activation method and result in the primary issue, then
     continues.

The prompt holds one objective, stopping condition, pause conditions, authority
links and proof.
For compaction point to SKILL.md’s Every turn reread list, including DELEGATION;
never repeat the SDLC process.

**Gate:** primary issue records mode; Autonomous GOAL names completion proof and
is owned by the single selected driver; Guided/Pairing prompt was offered and wait recorded.
