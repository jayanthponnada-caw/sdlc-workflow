# Phase 0 — Orient

1. Confirm the bound root and primary issue from
   [session-workspace.md](../session-workspace.md). Read execution order, owning
   sources, human context, VISION and PLAN when present, the session map when
   present, and active
   change.
2. For each new current item, assess its starting material in
   `evidence/MNN/intake.md` from
   [`templates/INTAKE.md`](../../templates/INTAKE.md). Treat every baseline claim
   as a hypothesis until evidence or an authorized human decision disposes it;
   record the assessment rather than copying sources. Keep live gaps and
   decisions in the primary issue; freeze intake when this phase first passes.
   Include the prompt and supplied baseline for the session's first item. For a
   later item, prove it fits frozen VISION or invoke the vision-breach rule.
3. Inspect implementation, tests, migrations, runtime commands, the dirty tree
   and recent history (`git log -- <touched paths>`).
4. Build the intake evidence matrix: claim, source, evidence, disposition, and
   proof. Store immutable supporting proof beneath `evidence/MNN/`.
5. Resolve technical uncertainty from repository evidence and delegated
   authority. Use [decision-loop.md](../decision-loop.md) only when its material
   decision or map-expansion test matches. For first-run flows and wizards,
   ask “Blocking or guidance only?” first unless already settled. Lead human
   options with the smallest change that fits today's product.
6. Before the session's human orientation frontier, create draft
   `execution/VISION.md` from
   [`templates/VISION.md`](../../templates/VISION.md) when absent. Draft VISION
   from disposed intake evidence and decisions; keep uncertainty explicit.
7. Closing tickets leaves the orientation gate open. Run any requested synthetic
   grilling first. For each new screen run Impeccable `shape` now, reusing valid
   proof. Fill the [Skill map](../../templates/DELEGATION.md#skill-map) for all phases.
   Confirm the outcome, exclusions, constraints, risks and completion proof
   with the human. Reuse exact answers already given. Record direct decisions
   in the primary issue. For an explicit map or when the three conditions in
   [decision routing](../decision-loop.md) hold, use the
   [GitHub map procedure](../dependency-overlays.md#wayfinder-and-direct-grilling).
8. Give an independent challenger the intake, confirmed orientation, draft
   VISION, any map destination, and governing evidence. Require `pass` or all
   remaining mismatches with evidence. Reopen each affected decision and grilling
   frontier. Repeat until human confirmation and an independent pass agree.
   Reconcile VISION and any map destination to the confirmed orientation, and
   record the confirmation and challenge pass in the primary issue. Only then
   create `execution/PLAN.md` from
   [`templates/PLAN.md`](../../templates/PLAN.md) when absent.

Record enough behavior, scope, ownership, side effects, risks, and proof that a
smaller implementation model can proceed without rediscovery. Stop exploring
when every material claim has a disposition; speculative alternatives and
private implementation shape are not orientation gaps.
Any later evidence or decision that changes the confirmed intake, VISION, or map
destination reopens steps 7–8 before this gate can pass.

**Gate:** every material intake claim disposed; exact item and completion
contract; any required map decisions are resolved; human orientation is confirmed; the independent challenge
passed; intake, confirmation, VISION, and any mapped destination agree; human material
incorporated; evidence gaps classified;
every required material decision resolved, expressly out of scope, or blocked
on its selected route; no unresolved material claim missing an owner or route.

An inherited milestone Phase 0 reuses the session orientation proof. A fresh
milestone Phase 0 inside frozen VISION uses autonomous deliberation for only its
new intake and must prove that the session orientation still covers it. An
approved VISION revision repeats the human confirmation and independent
challenge, then updates any existing map; create a decision ticket only when the
map-expansion test matches. Existing sessions use prospective adoption: preserve
valid intake evidence, but complete this bounded orientation gate when required decision evidence, human confirmation, or challenge proof is missing.
