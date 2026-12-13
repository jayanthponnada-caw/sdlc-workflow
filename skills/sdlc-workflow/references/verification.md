# Verification policy

## Setup and changes

Before Phase 0 of a new session, ask once unless the human already chose.
Bundle with other setup decisions. In workflow mode return `ask` to the starting agent.
In both modes use the [original chat](communication.md). Recommend one option
first and explain why.

**How should I verify the final result in main Phase 4?**

- **Lite** — inspect the changed flows and reuse targeted functional tests. Run
  only missing or invalidated cases. Best for local, reversible changes.
- **Full** — run the agreed repository gate after final review. Prefer for
  cross-module changes, auth, migrations, shared contracts or wide regression risk.

Mention that Phase 3 always stays Lite. Wait for an answer before settling setup.
A carry-forward offer, silence or complexity assessment never selects a mode.
If chat is unavailable during a run, include advice in the next report. A
recommendation alone is never a blocking T3 question.
Only explicit delegation of this choice lets the agent decide. Autonomous
delivery on its own still asks.
Resolve the repository's actual gate before offering Full.

Use the existing [register](session-workspace.md#effective-entries-and-verification).
Set `Verification policy: SP-NN` to one active session preference. Record the
answer, origin and one Effect starting with `Lite:` or `Full:`, e.g.

- `Lite: static flow review and minimum targeted functional evidence.`
- `Full:` followed by the exact repository command and required checks.

Resume the saved choice without asking again. A legacy default is not a
human choice. Confirm it before main verification. Preserve legacy targeted commands
and scopes. Clarify only genuinely ambiguous policies before running checks.
At any phase, including setup with a preselected mode, recommend a switch
when the observed scope warrants it. Favor Lite when work proves local and
Full if the failure impact grows. Explain the risk and cost in one sentence at the next update.
Do not repeat an unchanged recommendation or pause for it. Keep the current mode
until the human agrees. Record a direct request or accepted switch immediately
using Supersedes, update the pointer, steer helpers and reuse still-valid proof.
A switch changes main Phase 4 only. Stop scheduling canceled work.
Reconcile in-flight checks before treating their results as reusable. Never start extra checks to justify a switch.

## Lite

Mandatory for every Phase 3 task, milestone, nested gate, helper, repair and
recheck, even under a Full main policy. Also applies throughout main Phase 4
when selected. Only main Phase 4 with a confirmed Full policy can launch the
full gate. This limit applies to scripts, child commands and delegated skills.

1. Inspect the actual change and affected callers. Trace [user and data flows](deep-modules.md).
   Check types, contracts, error handling, authorization, side effects and YAGNI.
   Use scoped static tools only where they add information.
2. Map each changed outcome to the [ledger](session-workspace.md#verification-ledger).
   Reuse a passing row across groups, milestones and final review if the covered
   code, dependencies, configuration, test and environment still support its claim.
   Link the row. A phase transition, report edit or new reviewer never invalidates it.
3. For each gap choose the smallest public-interface test that demonstrates the
   behavior. Include a relevant failure or denial when that path changes. Use the
   real boundary when correctness depends on it. Prefer a single filtered case or
   narrow smoke test. Check the underlying script, selection and actual discovery.
   One owner runs each missing case once. Reviewers use the result. Zero discovered
   tests, skips or static analysis alone cannot prove changed runtime behavior.
4. No full suite, aggregate verification, broad affected sweep, stress, load,
   soak, benchmark or exhaustive matrix. If no narrow command exists, isolate a
   functional example. If proof is impossible or a mandatory rule conflicts,
   record the gap and block that gate. Never silently widen, bypass or claim a pass.
5. Fix in-scope defects before marking done. Recheck only the affected path after
   a fix or diagnosed invalid run. Record why prior proof no longer applies. Report
   evidence reused, new results and checks intentionally omitted. For docs-only
   work verify the artifact directly without inventing a runtime test.
