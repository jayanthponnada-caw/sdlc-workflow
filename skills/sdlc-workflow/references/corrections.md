## Correction rule

The coordinator classifies every correction. Write the `Correction:` Log line
before the first edit or dispatch of the correction.

A correction is **material** when it changes an approved requirement, product
scope, architecture or ownership, public contract, auth/security policy, schema
semantics, runtime topology, or milestone boundary. Ambiguity defaults to
material. Open a bounded repair against the earliest owning phase and repeat
every affected downstream gate while the main phase projection stays monotonic.

A **narrow** correction restores already-approved behavior without changing
those dimensions. Return directly to its owning location, run the smallest
affected proof, and rerun only routes it could invalidate. Preserve unrelated
valid gates. Only Full main Phase 4 may repeat an invalidated full gate.
Every Phase 3 repair and Lite recheck follows [targeted proof](verification.md#lite).

Tool or environment failures are diagnosed and retried proportionately without
discarding unrelated valid proof.

A **vision breach** exists when safe continuation would require changing the
frozen VISION outcomes, scope, exclusions, binding constraints, or completion
boundary. Immediately stop the current phase, leave VISION unchanged, record
the evidence, consequence, and proposed delta as `awaiting-human`, and produce
an immediate chat status. Only the human may choose to revise, stay within
VISION, or stop. An approved revision opens a bounded Phase 0 repair, reopens
VISION as draft, amends it, and repeats the affected Phase 1 and Phase 2 gates
without reversing PLAN's completed-phase projection. New milestones already
inside VISION use the ordinary correction and planning rules.
