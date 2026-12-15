# Brief <ID>: <one question or outcome>

<!-- Replace all placeholders, including angle brackets and double braces.
Use the snapshot mode. Phase 3 always uses Lite (e.g. SP-01 — Lite: targeted tests).
Only main Phase 4 can use Full. Use Scoped outside verification. -->

Read and follow this brief; finish with the Return below.

## Tuple

- repoRoot: <copied from the primary issue's Current state>
- branch:
- sessionRoot:
- milestoneId:
- issuePath:
- changeId:
- fixedPoint:
- mainPhase:
- activeGate:
- Verification policy: SP-NN — <Lite, Full or Scoped>: <effective limits for this dispatch>

## Session rules

- SP-NN: <effect of each effective entry that applies at dispatch, always, or this phase>

## Task

- Question: <one question or outcome>
- Serves: <accepted requirement, gate or VISION link>
- Candidate: <review only: the captured candidate from verify.md main step 1 |
  none>
- Correction: <none | C<n> material|narrow; authority; invalidated proof; regression target>

## Read first

- <current phase reference path>
- <each selected skill entrypoint and playbook path>

Coordinator reread: <phase reference>, references/coordination.md, references/skill-routing.md

## Write allowlist

- <one exact file path per bullet, no globs | none>

Never written by a helper: the primary issue, map, VISION, PLAN, GOAL,
SESSION-PREFERENCES, DELEGATION and verification ledgers. OpenSpec paths only when
listed above; in Phase 3 return task ticks instead of writing them.

## Constraints

- <restriction> — protects <requirement link>

Return at once, without editing VISION, when the work may breach VISION, needs a
path outside the allowlist, or a restriction blocks a required result. Give the
conflict and the smallest delta.

## Proof

- <existing evidence links or exact missing checks, owner, directory and expected discovery. Review-only helpers run no tests>

Wait for your own proof to finish before returning. Preserve existing encoding and
line endings, and inspect both the plain and the CR-insensitive diff. Product
tests must not read or write session state, or skip when it is absent.

## Return

For challenges and reviews, list all remaining mismatches with evidence or give a pass.

Final message: done | partial | blocked; changed paths; items read; observed
commands with exit codes; requirement conflicts; questions for the human;
proposed shared-record deltas (task ticks, ledger rows, Log lines); guidance or
friction met, as proposed register entries.
