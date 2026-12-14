# Phase 4 — Verify

Use the [effective policy](../verification.md) before dispatch. Check the ledger
before scheduling any command. All helpers inherit the same limit.

## Milestone path

Always **Lite**, including direct delivery, nested groups and repairs. Check
the relevant OpenSpec tasks against the implementation. Verify the whole
bound change only at the milestone boundary. Reuse the group's static design
review, Ponytail findings and functional results. Inspect uncovered interactions
and run only missing [Lite proof](../verification.md#lite). No main review fanout.
Apply milestone requests within that limit. Record the scoped Architecture
and Simplicity verdict and proof. Block on an unresolved defect or evidence gap.
Return a child to its parent. A passed milestone writes the [receipt](#gate-receipt)
and proceeds to milestone Phase 5.

## Lite main verification

Use main step 1 to freeze the candidate. Reuse valid milestone evidence.
Give the [Thermos](../../../thermos/SKILL.md) pair the same changed paths and
affected callers for one independent static pass. Correctness covers Spec and
failure behavior. Maintainability covers Standards, YAGNI, Ponytail ultra,
Ponytail Review and [module locality](../deep-modules.md). Keep separate
verdicts including Architecture and Simplicity. Use these reviewers for required
code-review axes. Avoid duplicate dispatches, broad audits and test runs by
reviewers. Preserve main step 2 independence and security requirements.

The coordinator traces changed flows across milestones. For access changes
verify denial before effects with the smallest representative negative case.
Skip the Full matrix. Apply requested reviews within scope. Batch accepted
repairs, recheck the diff and fill only missing [Lite proof](../verification.md#lite).
Go directly to [closure](#bookkeeping-closure). Never fall through to Full.

## Main loop

Only **Full** main Phase 4 runs this entire procedure.

1. After delivery and every already-known accepted repair, define the candidate
   with `git diff --merge-base <fixedPoint>` plus non-ignored untracked files
   from `git ls-files --others --exclude-standard`. Capture staged and unstaged
   changes without changing the index or refs.
2. Use one reviewer dispatch reporting each axis: **Standards**, **Spec**, and
   required **Architecture and Simplicity**, plus selected Phase 4 routes against
   that candidate. The reviewer never implemented the candidate. Use separate,
   independent dispatches per axis when the candidate changes auth or security
   policy or includes a destructive data migration. Keep the axes distinct in
   the report. Standards applies repository rules with Engineering Principles
   and Ponytail as lenses; Spec compares the candidate with VISION and
   authoritative outcomes; Architecture and Simplicity runs the combined route
   from
   [dependency-overlays.md](../dependency-overlays.md#architecture-and-simplicity-review).
   When selected, `code-review` supplies Standards and Spec through its overlay;
   evaluate both under this dispatch rule, retaining distinct reports,
   instead of unconditionally using its parallel subagents. Do not duplicate
   them or use it to replace Architecture and Simplicity.
   When the candidate changes an authorization-gated read or write, run a
   denial-order probe: call a denied caller with each changed downstream
   dependency class valid, missing, malformed and failing or timed out. Expect
   denial, its audit where required, and no unauthorized dependency read.
3. Run [Thermos](../../../thermos/SKILL.md) on the full candidate. Give its two
   independent reviewers the same immutable scope and briefs. Use the installed
   thermo-nuclear-review and thermo-nuclear-code-quality-review instructions in
   separate fresh contexts when named agent types are unavailable. Require both
   reports, reconcile overlaps and conflicts, and rerun invalidated reviews.
   Include Ponytail Review and Ponytail ultra for final simplification. Reuse
   matching evidence from delivery. Keep the implementer out of review.
   Run requested passes: every effective `Applies: phase-4` request (such as
   ponytail-review or ponytail ultra) runs report-only on the same candidate.
   Give each a `Route:` line and disposition every finding. Accepted findings
   join the one repair batch below; step 4 rechecks every invalidated axis.
   Consolidate findings before editing. Apply the severity rule from
   [review-plan.md](2-review-plan.md) and the correction rule from `SKILL.md`;
   implement accepted blocking findings as one coherent repair batch and defer
   optional suggestions with their required disposition.
4. After a repair batch, recapture the candidate and use one recheck dispatch
   scoped to the repair diff, covering each invalidated axis or selected route
   until it has no unresolved blocker, preserving step 2's independence rule
   and escalation trigger. Keep the axes distinct in the report.
5. After accepted repairs, reuse matching valid proof and run missing checks from the register's
   `Verification policy:` line. Use real dependencies where behavior requires
   them; append observed session proof to `evidence/session/verification.md`.
6. Persist the batched findings, dispositions, and proof, then apply the
   bookkeeping closure below. A later semantic change reruns affected axes and
   repeats the full repository gate only when it could affect command proof.
   Diagnose transient environment failures narrowly, retry proportionately, and
   retain unrelated valid proof.

## Bookkeeping closure

After the candidate passes, inspect each batch of derived coordination writes
once. Review dispositions, ledger rows, report or checkpoint metadata, phase
history, and PLAN's derived phase or frontier preserve review and command proof
when this check confirms no other meaning changed. Validate their local format
and links; this is not another review pass.

VISION, approved requirements or design, issue product decisions, PLAN outcome,
ordering or dependencies, OpenSpec behavior or load-bearing design, main specs,
code, tests, configuration, schemas, and contracts are semantic. Any change to
them enters the correction rule; never classify a whole file as bookkeeping.

**Gate:** VISION, requirements, code, tests, docs, and active artifacts agree;
Standards, Spec, Architecture and Simplicity, and every selected route have no
unresolved blocking finding; the register
`Verification policy:` is explicit; the ledger contains applicable valid clean
proof for every required check. Empty proof fails. Full requires an
architecture report stating `All Good` or its unambiguous equivalent for the
complete candidate. Lite requires the scoped static design verdict. Keep main
specs frozen. Write the [gate receipt](#gate-receipt).

## Gate receipt

A `Gate:` Log line and indented sub-bullets in the primary issue prove only the
obligations due now: Lite proof for milestones and selected
Lite or Full proof for main Phase 4. Use the [Log format](../../templates/ISSUE.md)
outside comments. Write `Gate: main Phase N passed; …` only after the work
and report launch succeed. Attach `  - Report: launched PATH.html`. On failure
write `unmet` with the reason. Never qualify a pass as partial or local only.
A later failed gate supersedes the pass. Recheck affected successors in order
and append fresh receipts, citing still-valid proof and original launches.
Include the following evidence.

1. State: rewritten Current state agrees with PLAN; list effective SP-IDs.
   Before PLAN exists in Phase 0 there is no PLAN check.
2. Due routes: one `Route:` line each with exact route, candidate and working-tree
   basis, verdict and report path. Name Architecture and Simplicity explicitly.
   In Lite record the scoped verdict in the existing verification ledger and use
   its session-relative path after `; report`. No separate HTML report.
3. Map required checks and acceptance targets to [ledger rows](../session-workspace.md#verification-ledger).
   For main Phase 4 attach one indented line, for example
   `  - Verification: Full SP-01; targets met; proof session:3 M01:8`.
   Use the effective mode and SP-ID. Each reference names a ledger directory and
   one-based file line. Full requires current main evidence under `session`.
   Lite can rely entirely on valid milestone rows. Check every required result against its
   agreed threshold before saying `targets met`. Record failed targets as unmet,
   even on exit zero. Only the human can change agreed acceptance criteria.
4. Handoffs and boundary `Applies` entries: applied and covered.
5. Corrections and deviations: dispositioned.
6. Projection: update PLAN; name next gate and stop condition.

At milestone or main Phase 5 add: Phase 4 pass; sync result or no delta; strict
spec validation; archive outcome for the milestone changeId or recorded no-change
reason; due dispositions; record reconciliation; checkpoint intended scope and
target. Record the confirmed revision in the private main closure receipt after the checkpoint.
