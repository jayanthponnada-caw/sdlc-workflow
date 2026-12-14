## Safe checkpoints

A bound session commits and pushes authorized changes under the primary issue's
checkpoint policy: `push` (standing) or `ask` (per checkpoint). Worktree choice
alone grants no Git-write permission;
[session-workspace.md](session-workspace.md) records the exact policy
and target, plus each approval required by `ask`. An explicit override or
stricter repository rule wins. Never force-push. Exclude private session records and evidence from every checkpoint.

Under `ask` record each actual answer in the dated Log before its action.
Use `Human: approve commit on BRANCH; TIME, SOURCE, SCOPE` and
`Human: approve push SHA to REMOTE/BRANCH; TIME, SOURCE` with the full commit
ID. Use `decline` for a refusal. Stop the affected action until the human
grants new authority. A matching receipt alone never grants permission.

Checkpoint when either condition holds.

1. A coherent, substantial task group or repair reaches a recoverable boundary
   where losing it would materially delay recovery.
2. A milestone completes.

Recipe: [coordination.md#checkpoint](coordination.md#checkpoint).
