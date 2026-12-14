# One coordinator turn

Read [SDLC workflow](../../SKILL.md) in workflow mode. Its gates,
permissions, correction rules and source ownership govern each turn. Never
launch another driver, provision a checkout or switch branches. Check the actual
root, branch, session and existing driver against the brief before writes.
When T3 created this worktree, verify the setup hook and branch first. Preserve
the existing environment and relay any missing authorization via `ask`.

- Bootstrap only when new. Reconcile any partial writes and existing GitHub
  issue first. Record the exact run ID as Driver in the local runtime record.
  Settle [Lite or Full](../verification.md#setup-and-changes) through `ask` unless already chosen.
  Create the preference register before acting on instructions. The original
  request is context on retries. Record it once. New human answers are new
  instructions, never grant more than their stated scope.
- Otherwise read the current state and recent Log, relevant preferences and
  authority pointers. On resume or compaction use the resume order.
  Run the session checker and reconcile findings. A structural pass alone
  cannot accept a gate. Recheck external effects before retrying, especially
  GitHub publication, Git writes, migrations, OpenSpec sync and archive.
- Get the current row with `node "<resolved sdlc-workflow>/scripts/route.ts" <0-5> [main|milestone] [lite|full]`.
  For main Phase 4 supply the effective mode from this turn or a fresh snapshot.
  A new human answer takes precedence. Record it before routing. Milestone work always stays Lite.
  Read the phase file and the router's entry rules. Use only selected branches.
  Work through one gate, one Phase 3 OpenSpec task group, or one repair. Record
  durable proof and the next gate before submitting. Review planning and the
  implemented group with Ponytail ultra and Ponytail Review. Require both
  Thermos reports at final verification. Confirm the [T3 handoff](handoff.md) once at the main Phase 1 exit.
- Persist the pending question and state before waiting. Before a record
  exists, keep a bootstrap question in the T3 journal. Resume partial binding
  only when its ownership is proven, otherwise return blocked. Keep the existing
  branch and run ID. Send no credentials or sensitive evidence to the journal.

Submit one typed result. Never submit before the work and its helpers settle.

| Action | Required fields and meaning |
| --- | --- |
| advance | new receipt or ledger row and next gate after passing preflight. Use repair or blocked on findings. |
| repair | evidence identifying a specific correction and invalidated proof |
| ask | question and concrete choices for a genuine human decision. The engine adds Stop session. Never infer consent from a timeout. |
| blocked | reason naming the prerequisite and next safe retry. Retry does not grant permission. |
| complete | link the final main Phase 5 receipt after [closure](../phases/5-consolidate.md) and a fresh ready, complete snapshot |

Apply the [human-only test](../decisions.md) before escalating optional questions.
Return decisions as `ask` for the starting agent to relay, never interview the
user in a worker thread. Accept details from the original chat via the answer's
`reason`. Wait for the actual answer. Clarification grants no approval.
