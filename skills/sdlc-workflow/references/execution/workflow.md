# Run controls

## Start

Read the repo instructions and [binding rules](../session-workspace.md#bind-the-checkout-and-session).
Use only on explicit request. Start from the original registered project root.
Verify it with `git rev-parse --show-toplevel`. Include the agreed checkout
choice and any existing grants in the brief. Resolve the session slug, original
request, GitHub target and permissions. Never silently attach a fresh agent to
unrelated in-progress work. Reuse the [readiness](../init.md) probe and check for an existing driver.
Outside T3, only an explicit T3 request permits a remote handoff. Warn once
that the workflow runs on the connected T3 server and may lack this checkout
or thread context. Confirm server and checkout equivalence from evidence.
Confirm the project has a usable provider and version 5 is loaded before
delivery. An accessible CLI alone does not establish either condition.
On an ambiguous response, reconcile the idempotency key first.

- Root checkout → run the commands below unchanged.
- New isolated checkout → append `--worktree` to both commands. Use the
  selected local branch at HEAD. Check that project skills and setup hooks
  are available on that base. T3 creates one worktree and chooses its branch
  under this project on **run** only. Verify the hook result and actual
  target before writes. Never infer push permission for a generated branch.
- Existing linked checkout or exact branch naming required → offer goal mode.
  Never register another project, switch to the root for edits or create a
  replacement worktree. Resume a live workflow by run ID.

Run from that checkout with Node 24 or newer. The launcher handles Windows CLI
quoting. Use the installed launcher from the chosen scope. For a project installation,
use the path below. For a global one, prefix the path with `$HOME/`.

```powershell
$start = ".agents/skills/sdlc-workflow/scripts/start.ts"
node $start <session-slug> check
Get-Content -Raw -LiteralPath <approved-brief-path> | node $start <session-slug> run
```

Replace placeholders. For a short request pipe the exact user text as a
literal string. The brief travels in the T3 journal. Keep credentials out.
The check reads session readiness only. A new session has no evidence yet.
Use `t3 workflow show <run-id> --json` to inspect the result. A started run
is not proof of completion. Surface the run ID and next wait to the user.
Transfer execution once. Keep [communication](../communication.md) in the starting chat.
Follow the same run through its next decision, blocker or completion. Use host
notifications or waits where available. If you cannot stay attached, report
the run ID and last verified state without promising background updates.

For a pending decision, match `t3 workflow questions --json` by run ID and wait
name. Present its choices once in the original chat. Recheck before relaying
the user's exact choice and any clarification with `t3 workflow signal` using
`--run`, `--wait` and a stable `--id` per answer. Pass JSON as data. If already
answered in T3, honor that answer. Verify the next state and never start a second run.

## Resume or switch

- Reissuing the same session, operation and attempt returns the same run.
  Only for a deliberate new attempt after a terminal run, increment the final
  numeric argument. Use a fresh check attempt for a fresh snapshot.
  Legacy records without a valid tuple need [prospective adoption](../session-workspace.md#prospective-adoption)
  in their original checkout before workflow transfer. Do not rewrite history.
- Running or queued → inspect. Waiting → distinguish an active agent from a
  pending decision. Relay only explicit answers as above. A blocker retry confirms readiness only. Paused →
  inspect the error, repair its cause and use `t3 workflow resume <run-id>`.
  If T3 is offline resume with that server. Never duplicate a live run.
- To switch a live driver, settle all writes, record the exact gate, confirm the
  requested transfer and stop the previous driver. Cancellation is permanent.
  Verify the terminal state before recording `Driver: released` in the local
  record. Reconcile interrupted effects and reuse the same session and GOAL.
  Set Driver to the new run ID or `goal`. Never release on a network timeout.
  After an autonomous handoff, confirm the new owner against the same saved
  objective. Append its [Goal receipt](handoff.md) and keep the original
  pre-Phase 2 receipt. A transfer cannot replace a missing initial handoff.
- Missing definition or disabled feature before launch → offer goal mode.
  A workflow failure after launch needs diagnosis. Check the selected run and
  loaded version before changing a workflow with unfinished runs.
