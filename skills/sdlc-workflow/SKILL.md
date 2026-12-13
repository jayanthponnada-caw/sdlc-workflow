---
name: sdlc-workflow
description: Install, update or set up SDLC Workflow in a repository. Start or resume six-phase software delivery from an initiative, issue, baseline or OpenSpec milestone. Use for SDLC planning, delivery, review, verification, T3 workflow control or native goal mode.
---

# SDLC workflow

One session, checkout, coordinator and driver. In T3 and goal mode the agent that
starts the session remains the user's single contact. After setup, use
[Chief of Staff](../chief-of-staff/SKILL.md) for delegation and project memory.
Follow the [communication rules](references/communication.md) and use the host's
question tool when available. The coordinator owns engineering decisions and gate evidence.

## Installation and updates

After a Skills CLI install, use the [setup prompt and updater](references/init.md) for dependencies and project setup. For install, update or setup requests, follow the matching route there and stop before delivery. On first use in another checkout, handle missing project setup without a routine global update.

## Choose the driver

Only the workflow's execution agent runs [one turn](references/execution/step.md).
The starting agent follows [run controls](references/execution/workflow.md) for an
existing T3 run. Honor the recorded driver and reconcile ownership [before transfer](references/execution/workflow.md#resume-or-switch).

For a new session follow [setup](references/init.md) once. Choose silently. Do not ask a driver question.

- In T3 with a reachable workflow use [run controls](references/execution/workflow.md). Otherwise use [goal mode](references/execution/goal.md).
- An explicit goal request always selects goal. An explicit T3 request outside T3 triggers a short warning about the connected server and separate thread. Use T3 if reachable and the same checkout is registered. If unavailable, explain the blocker and offer goal mode. Never silently override an explicit request.
- For engine changes read [T3 authoring](../t3-workflows/SKILL.md).
For a question about a phase, skill or preference, summarize the matching route without starting work.

## Verification

At setup [ask Lite or Full](references/verification.md#setup-and-changes) for main Phase 4.
Phase 3 and its recursive milestone loops [always use Lite](references/verification.md#lite).
Recommend a switch when risk changes. Only an explicit choice changes the policy.
Apply [deep modules and flow tracing](references/deep-modules.md) to every code change.

## Every turn

- For a new or unbound session use [bootstrap](references/bootstrap.md). Bind using
  [authorities](references/authorities.md), repository instructions and [workspace](references/session-workspace.md).
- Record new instructions once at their authority or in SESSION-PREFERENCES before acting.
  Cite effective SP-IDs. After resume or compaction reread this file, SESSION-PREFERENCES,
  Current state and recent Log, VISION, PLAN, DELEGATION, then the active phase.
  Recover any missing instructions and run [preflight](#preflight). Refresh dependencies once per run.
- [Cadence and human-only decisions](references/decisions.md) govern pauses.
  Default to autonomous delivery within the agreed scope and stop condition.
  Use [decision routing](references/decision-loop.md) for unresolved material choices.
- Read the [routing rules](references/skill-routing.md) before selecting helpers.
  Get only the active gate and applicable routes with
  `node "<resolved sdlc-workflow>/scripts/route.ts" <0-5> [main|milestone] [lite|full]`.
  For main Phase 4 supply the effective mode from `snapshot <sessionRoot>`.
  Resolve `confirm` before dispatch. Read the matched phase and required branches only. Reuse valid proof until its inputs change.
- Use [coordination](references/coordination.md) before decomposition, dispatch, handoff,
  checkpoint or transfer. Use [communication](references/communication.md) for updates,
  [reports](references/reporting.md) at main phase changes and [retro](references/retrospective.md)
  for preference suggestions, optional helpers or requested process review.

## Gates

| Phase | Read | Gate |
| --- | --- | --- |
| 0 Orient | [orient.md](references/phases/0-orient.md) | Item, evidence, and draft vision settled |
| 1 Plan | [plan.md](references/phases/1-plan.md) | Minimal outcome plan and proof complete |
| 2 Review | [review-plan.md](references/phases/2-review-plan.md) | Vision frozen; every required review result and selected route has no blocker |
| 3 Deliver | [deliver.md](references/phases/3-deliver.md) | Every planned milestone delivered; every selected subloop accepted |
| 4 Verify | [verify.md](references/phases/4-verify.md) | Batched required reviews agree and session-selected verification is valid |
| 5 Consolidate | [consolidate.md](references/phases/5-consolidate.md) | Accepted session records closed and next action named |

After main Phase 1 make the [handoff](references/execution/handoff.md) once.
During main Phase 3 follow [milestone order](references/phases/3-deliver.md#milestone-delivery-and-optional-subloop).
Inherit valid early proof. Verify and consolidate each subloop, then return to Phase 3.
Record milestones in the primary issue without advancing the main phase.
Require evidence and no unresolved blocker for every selected route.

## Preflight

From the checkout root use `node "<resolved sdlc-workflow>/scripts/sdlc-check.mjs"`
with the arguments below. Resolve findings or explain each disposition in a `Process:` line.
A structural check never grants permission or accepts a gate.

| Boundary | Check |
| --- | --- |
| Resume or compaction | `session <sessionRoot>` and reconstruct the earliest unmet gate |
| Dispatch | `brief <path>` on the complete brief |
| Checkpoint | [Checkpoint rules](references/checkpoints.md), `git diff --cached --stat` and `staged` including warnings. Require independent Git authorization. |
| Gate acceptance | Apply effective register entries, write the [receipt](references/phases/4-verify.md#gate-receipt), then check `session <sessionRoot>` |

## Correction rule

Classify [corrections and breaches](references/corrections.md) before editing. Changes to frozen
scope need human approval. Repair the current gate in the bound session. Queue unrelated work.
Keep one authority per fact. OpenSpec owns observable outcomes and necessary constraints.
Apply the reviewed active change in Phase 3. Only Phase 5 sync writes main specs.
Only the archive route creates immutable history. Correct archived behavior through a new change.
Record process friction as feedback. Change skills only in an explicitly scoped maintenance task.
