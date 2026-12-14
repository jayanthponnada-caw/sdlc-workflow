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
Record a distinct approval for each commit, including when one push carries
multiple revisions. The checker compares those approvals with first-parent
commits since the recorded base. A push retry still requires approval. When no Git write was needed and the published revision is
still `fixedPoint`, confirm that checkpoint without inventing approvals.

Checkpoint when either condition holds.

1. A coherent, substantial task group or repair reaches a recoverable boundary
   where losing it would materially delay recovery.
2. A milestone completes.

Recipe: [coordination.md#checkpoint](coordination.md#checkpoint).
