# Run controls

## Start

Read the repo instructions and [binding rules](../session-workspace.md#bind-the-checkout-and-session).
Resolve a single named branch and checkout before launch. Include the agreed
checkout choice and any existing grants in the brief. Follow repository setup policy. Use the same registered T3 project root. Verify it is the selected
checkout with `git rev-parse --show-toplevel`. Resolve the session slug, original
request, GitHub target and permissions. Never silently attach a fresh agent to
unrelated in-progress work. Reuse the [readiness](../init.md) probe and check for an existing driver.
Outside T3, only an explicit T3 request permits a remote handoff. Warn once
that the workflow runs on the connected T3 server and may lack this checkout
or thread context. Confirm server and checkout equivalence from evidence.
An accessible CLI alone does not establish that a particular definition is loaded.
If an automatic launch is definitively rejected before a run exists, use goal
mode. On an ambiguous response, reconcile the idempotency key first.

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
- Missing definition or disabled feature before launch → native fallback.
  A workflow failure after launch needs diagnosis. Check the selected run and
  loaded version before changing a workflow with unfinished runs.
