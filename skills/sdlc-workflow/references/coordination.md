# Coordination

## Delegation

- The starting agent directs work through one coordinator. Permit a helper
  to delegate a smaller independent task only when useful and supported.
  The coordinator authorizes nested delegation in the parent's brief and
  prepares each child's brief, ownership record and preflight before dispatch.
  Descendants inherit scope, permissions, checkout and verification limits.
  Each parent waits for its children and consolidates their proof and blockers.
  No helper starts another driver or contacts the user.
- Default to delegating bounded independent research, inspection, implementation,
  tests, verification and reviews in parallel within capacity. Keep work local
  when dispatch costs more than it saves or the coordinator owns it. Dependencies
  retain their own subagent requirements.
- Effective register model/effort entries win. Otherwise explicitly select from
  supported runtime options by complexity, ambiguity, risk, context and judgment:
  stronger for implementation, review and material decisions; lighter for narrow
  research, inspection and routine tests. These are task defaults, never fixed
  model names/file-count tiers. Escalate for unexpected complexity, uncertainty,
  incomplete evidence or failure. If selection is unavailable use the default.
- For autonomous deliberation, use distinct questioner and answerer
  roles from [decision-loop.md](decision-loop.md), then let the coordinator
  adjudicate and continue.
- Give each dispatched unit one question, source scope, evidence target, gate,
  and exclusive write ownership. Parallelize reads; parallelize edits only when
  files and contracts are disjoint. Pass the canonical bound worktree and
  environment to every helper; no child workspace overrides or new environments.
  Follow the session ownership established at bootstrap by parallel-development;
  serialize conflicting runtime operations instead of repeating its setup route.
  Canonical session artifacts remain coordinator-owned.
- Run dependent work, including specs consuming earlier specs, in
  dependency-ordered waves. After rate-limit/capacity failure stop widening that
  provider, retain completed work and retry in lower-concurrency waves; never
  switch provider silently.
- Return findings, evidence and recommendations, never private reasoning.

## Brief

Before dispatch reread the current phase reference, this file and
[skill-routing.md](skill-routing.md). Copy [BRIEF.md](../templates/BRIEF.md) and fill it from
[the canonical tuple and ownership](session-workspace.md). Apply effective
register entries and verification policy. Use the snapshot mode for this
dispatch (Scoped outside verification, Lite or Full at verification). Resolve
any pending choice first. Inside Phase 3 always brief Lite, even when the cited
SP-ID chooses Full for main Phase 4. Give each proof gap one owner and link
existing rows. Name the task ID in Question or Serves
for task-scoped policy. Save immutably at
`evidence/<milestoneId>/briefs/<ID>.md`; give the helper its absolute path and a
one-line task. An unreadable brief fails loudly.
Every Phase 4 helper receives the same captured review snapshot in Candidate.
“Coordinator reread” attests the coordinator's reads; helpers read their
Read-first items and return each item read. Reuse never waives selected
design-skill reads.
Add a Live helpers row at dispatch; results live in the primary issue Log.

Phase 1 OpenSpec drafting and Phase 5 sync/archive may be delegated only with
exact OpenSpec write paths. Integrate with strict validation. Main specs are
written only by openspec-sync-specs in Phase 5. Then run the
[dispatch preflight](../SKILL.md#preflight).

## Handoff

0. Check it is a handoff: proof still running or no results means wait, not
   handoff.
1. Inspect actual work with `git status --short`, `git diff --stat` and cited
   evidence.
2. Accept the work or return partial work.
3. Integrate proposed shared-record deltas: ticks, ledger rows, Log lines,
   register entries.
4. Remove its Live helpers row and append a `Handoff:` line.
5. Apply every effective `Applies: handoff` entry under the register's
   [guardian termination rule](session-workspace.md#applies). Batched checks name
   covered handoffs. Settle findings before the next dispatch.
6. Choose the next group or gate.

## Checkpoint

At each checkpoint, run any due [Chief of Staff](../../chief-of-staff/SKILL.md)
helper retros (about one in five, friction first) and add durable lessons to the wiki.

For `ask`, obtain the checkpoint's permission first. Then run the narrowest
applicable proof, inspect the diff for scope and secrets, stage only authorized
product changes, excluding private session records and evidence. Run the
checkpoint preflight below. Before committing, record the checkpoint reason,
scope, proof and target in the primary issue. For `ask`, also record the approved
action, time and source. Commit with a meaningful repository-compliant message
and push the current branch only when authorized. Git
remains the authority for the resulting commit and tracking state. Report the
observed result in chat without copying it back solely to create another commit.
Resolve and retry a failed required checkpoint before further risky work; ask
only when credentials, target, or policy makes it non-delegable. Never create an
empty commit; at a clean milestone boundary, verify the existing checkpoint is
pushed.

Use evidence summaries instead of raw output. Before committing, run
`git diff --cached --stat` and
`node "<resolved sdlc-workflow>/scripts/sdlc-check.mjs" staged`.
Resolve each finding, record its disposition in the `Checkpoint:` Log line
and rerun `staged` before committing. A disposition cannot waive a finding.
Explain warnings in `Process:` lines. A staged file
over 100,000 bytes needs a named disposition; never automatically delete or
untrack it. `--allow <path>` waives
only that file's size finding.

## Transfer

For a cross-task or agent transfer persist the current gate and follow
[`handoff/SKILL.md`](../../handoff/SKILL.md) with the bound tuple. Handoff
output is context, not authority.
