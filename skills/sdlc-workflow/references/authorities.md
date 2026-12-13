## Authorities

| Authority | Owns |
| --- | --- |
| `evidence/MNN/intake.md` | Fresh Phase 0 assessment snapshot, frozen when orientation passes |
| `execution/VISION.md` | Session overview, outcomes, scope, exclusions, binding constraints, and completion boundary; frozen before Phase 3 |
| `execution/GOAL.md` | Filled autonomous goal prompt for the selected driver at the main Phase 1 handoff |
| `execution/SESSION-PREFERENCES.md` | Instruction register: operating preferences, requests, exceptions and loop feedback; never permissions, product scope or exact state |
| `execution/DELEGATION.md` | Live helpers and the Skill map; coordinator projection |
| `evidence/<milestoneId>/briefs/` | Immutable dispatch evidence |
| Primary issue record in `execution/SESSION.md` or legacy issue | Exact state, fixed point, decisions, blockers, corrections, regressions, review dispositions, checkpoint reasons, report links, phase-change history |
| `execution/PLAN.md` | Milestone order/dependencies, coarse phase projection, current frontier, authority pointers |
| Active OpenSpec change | Observable proposed requirements, load-bearing design, deliverable tasks and proof |
| Code and tests | Implementation evidence |
| `openspec/specs/` | Accepted behavior after Phase 5 sync |
| Wayfinder map | GitHub decision index when explicitly requested or required for dependent, multi-session decisions |
| Milestone ledger | Commands, meaningful summaries, exit codes, validated state, durable artifact links |
| Git history and tracking refs | Checkpoint commit and push truth |
| HTML reports | Disposable read-only projections |

Persist exact state at each gate or pause in the primary issue. States are
`running`, `awaiting-human`, `blocked`, `paused`, and `complete`; tracker
triage remains separate.
