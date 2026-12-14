# <NN> — <outcome title>

## Current state

- Tracker: <primary GitHub issue URL>
- Driver: <goal or workflow run ID>

- repoRoot: <absolute path>
- branch: <branch>
- sessionRoot: <absolute path>
- milestoneId: <MNN | session>
- issuePath: <absolute path of this primary issue>
- changeId: <id | not-created | none>
- fixedPoint: <commit SHA>
- mainPhase: <0-5>
- activeGate: <main, milestone or recheck gate>
- Mode: <Autonomous | Guided | Pairing> · State: <running | awaiting-human | blocked | paused | complete>
- Stop condition: <condition>
- Checkpoint policy: <push | ask> → <remote/branch>; selected <time> by <source>
- Open blockers and dispositions: <list | none>
- Links: [VISION](../execution/VISION.md) · [PLAN](../execution/PLAN.md) · [preferences](../execution/SESSION-PREFERENCES.md) · [delegation](../execution/DELEGATION.md) · <GitHub map URL or none>

Rewrite Current state at every gate; it must agree with PLAN.

## Log

<!-- Append-only and dated; one typed prefix per line.
- YYYY-MM-DD Human: <decision answer or permission, with source>
- YYYY-MM-DD Decision: <agent decision made for the human; options; reason>
- YYYY-MM-DD Correction: C<n> material|narrow; authority; invalidated proof; regression target
- YYYY-MM-DD Route: <gate> <route> run <n>; candidate <SHA + working-tree basis>; verdict "<quoted>"; report <path>
- YYYY-MM-DD Goal: <confirmed driver receipt from references/execution/handoff.md using snapshot goalHash>
- YYYY-MM-DD Handoff: <brief path> done|partial|blocked; deltas integrated; coverage <SP-NN check | none>
- YYYY-MM-DD Checkpoint: <reason>; scope; proof; target
- YYYY-MM-DD Gate: main Phase <N> passed; <receipt and next gate>
  - Report: launched <absolute HTML path>
  - Verification: <Lite or Full> <effective SP-ID>; targets met; proof <ledger lines, main Phase 4 only>
  - Checkpoint: <full confirmed revision, main Phase 5 only>
- YYYY-MM-DD Gate: main Phase <N> unmet; <reason and next safe action>
- YYYY-MM-DD Process: <self-audit, warning disposition, adoption note, steer>
-->
