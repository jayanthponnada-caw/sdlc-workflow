# Goal mode

The starting agent remains the coordinator and [user contact](../communication.md)
across handoffs. Delegate work within the [same limits](../coordination.md#delegation).

Check [ownership](workflow.md#resume-or-switch) before taking over an existing session.
A live or uncertain run must be reconciled first. For new work use [bootstrap](../bootstrap.md).
For a new session [ask Lite or Full](../verification.md#setup-and-changes) before Phase 0.
Record `Driver: goal` in the session record when bound. Use the [same gates](../../SKILL.md#gates),
preflights, task groups, reporting and correction rules as workflow mode.

Follow the [Phase 1 handoff](handoff.md). On resume compare the active goal and
saved prompt, check the driver, and resume the earliest unmet gate. Reuse the
session and any matching live goal. For old paths follow
[prospective adoption](../session-workspace.md#prospective-adoption).

After each gate, task group or repair, persist proof and the next gate. Continue
until the agreed stop, a [human-only decision](../decisions.md), an external blocker
or [verified main Phase 5 closure](../phases/5-consolidate.md). Record questions
and actual answers before resuming. A local delivery, a stopped run or a failed
preflight leaves formal closure open.
