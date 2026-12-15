# Shared Session Workspace

Bind one integration worktree, branch and `.scratch/<main-session>/` for all
milestones, resumes and helpers. Helpers create no child worktrees, branches,
stacks or replacement sessions.

## Tracker and private state

At bind, run [readiness and tracker checks](init.md#start-or-check-a-project).
For new SDLC sessions use GitHub. Find or create the primary and
milestone issues there, using explicit repository targeting, human publishing
authority and a lookup before retrying. Reconcile title, scope and current URL.
For runtime state and Log use `execution/SESSION.md` from the ISSUE template.
Replace `<record>.md` with `SESSION.md` in links. Throughout this skill "primary issue" means this record for execution and
the linked GitHub issue for shared work. Keep issuePath local. GitHub owns
shared outcomes, ticket decisions and tracker status. Keep machine paths,
preferences, logs and evidence private. Link progress without mirroring bodies.
A GitHub outage blocks dependent operations. Never create shadow issues.
Before writing private records verify the exact paths with git check-ignore
and git ls-files. Ignore rules do not untrack older files. Never stage private
records, upload the directory, rewrite historical records or change tracking
as a setup side effect. If an existing record is tracked, keep new private
material in an ignored, untracked path and reconcile the binding before use.
Existing local sessions retain their original issues, maps and proof in place.

## Bind the checkout and session

Infer `start` or `resume` from human context; no command form or skill name is
required.

Settle the checkout choice before launch. In goal mode bind the checkout here.
For an explicit T3 run with a new worktree, [let T3 create it](execution/workflow.md#start)
under the original project. Never pre-create or register a second project.
Inside a run, a mismatch blocks writes until reconciled. Never provision again.
For a new session reuse an explicit choice. Otherwise ask: “Should I make a separate repository copy in a new worktree and branch,
based on the branch open now?” Offer
**yes (recommended)—keep this work separate**,
then **no—use this folder and branch**. For yes, pass [init](init.md)'s dependency
gate and follow [parallel-development](../../parallel-development/SKILL.md) for
creation, shared naming, ownership and setup. Use the agreed base, otherwise the
current branch, and record its commit. For no, bind this checkout. Resumes and
helpers reuse it; moves require explicit human direction.

Worktree choice grants no checkpoint permission. Reuse a human-selected policy
only while its target matches. Otherwise ask before the first checkpoint:
“How should I save checkpoints for this session?” Offer **commit and push to
`<remote>/<branch>` automatically (recommended)**, then **ask before each commit
and push**. Bundle unknown worktree, checkpoint and carry-forward questions when
the target is unambiguous; keep their meanings separate. Record policy, target,
selection time/source in the primary issue; under `ask`, record each approval's
action/target/time/source. Resume asks again only for missing policy or changed
target.

For a resume, bind only when exactly one root is identified, in order:

1. Use an explicit session path, or match a supplied GitHub issue or map URL
   to one local SESSION record.
2. Otherwise use the `.scratch/<session>/` ancestor of the selected issue or
   `map.md`.
3. Otherwise search existing PLAN files for the exact active OpenSpec change ID
   and require exactly one match.
4. Otherwise bind the sole root whose session name, primary issue, or PLAN
   identifies the selected work with no competing match.

Ask only when a resume has zero or multiple candidates. Read the selected
root's primary issue, VISION, PLAN, map when present, evidence, and active
change, then resume its earliest unmet gate. Missing required decision or confirmation proof leaves the bounded Phase 0 adoption gate unmet.
Never derive a replacement root from a milestone or change ID.

For starts, reuse the worktree-binding session name. Preserve resume naming
exceptions; parallel-development owns naming. Before Phase 0 reconcile stable
`MNN` from issue and PLAN; require agreement, allocate next unused only when
neither has one, and never renumber active/completed milestones.

## Session preferences

Before Phase 0, create/read `execution/SESSION-PREFERENCES.md` from
[its template](../templates/SESSION-PREFERENCES.md), and create
[DELEGATION](../templates/DELEGATION.md). The register alone holds session
operating instructions; never copy them into AGENTS, CLAUDE, GOAL or memory.

### Record and classify

Record every human preference, request, exception and loop feedback before
acting, in the same turn. Cite its SP-ID in Log lines, briefs and chat when
acting under it. Apply kinds in order:

1. **exception:** relaxes/replaces a skill, repository or active-entry rule.
   Requires the human's own words naming or clearly describing the rule; never
   infer one. Require `Overrides: <file#anchor rule | SP-NN>`, bounded Scope and
   Expires. A task-specific proof exception or model override is an example.
   No exception waives future human-only pauses, permissions or the human-only
   test in advance. State the limit; record real grants at their authority.
2. **request:** adds a step, check, artifact, pass or restriction: a handoff
   guardian, extra Phase 4 passes, skill inventory or narrower write scope.
3. **preference:** chooses a verification mode, model, tool or communication style.
   “Keep going while I step away” retains the human-only test.
4. **feedback:** comments on the loop, including strictness or retro friction.

Origin is independent: `human`; `carried from <session> <SP-NN | legacy
"heading or quote"> (<original date>), confirmed <date>`; `delegated` (human explicitly delegated mode selection);
legacy `default` (requires confirmation before Full); or `observation` (coordinator friction, never human words).

| Concern | Authority | Register |
| --- | --- | --- |
| Operating methods, requests, exceptions, loop feedback | SESSION-PREFERENCES | Full entry |
| Permission/grant, checkpoint policy/approval, PR, reset/deletion, deployment, credentials, reserved stop | Primary issue | Authority first; Effect `routed → <link>` |
| Outcomes, scope, exclusions, binding constraints, completion | Draft VISION, or frozen VISION's breach rule | Authority first; Effect `routed → <link>` |
| Decision-question answer | One `Human:` Log line | No entry |
| Phase 0 orientation answer | Owning decision or GitHub ticket | No entry |

### Effective entries and verification

**Effective** means active, unexpired and in scope. `Overrides` shadows within
scope; expiry restores the broader rule. `Supersedes` replaces permanently:
mark old Status `superseded by SP-NN`. Edit only Status and Disposition;
append changed instructions.
On `Expires` events, the coordinator sets Status to
`expired: <event>` by handoff integration or the boundary.

At setup use the [verification choice](verification.md#setup-and-changes).
Both Lite and Full are first-class preferences. Scoped exceptions can narrow
proof but cannot expand Lite. Reuse valid proof. Empty proof never passes.

For mid-run instructions, record first, then steer affected running helpers
before affected work continues with changed SP-IDs/effects. Record the steer as
a `Handoff:` or `Process:` line; the original brief remains immutable history.

### Applies

Use a nonempty list: `always`, `bind`, `dispatch`, `handoff` (helper return),
`task-group`, `checkpoint`, `milestone`, `phase-0` through `phase-5` (main
phases), `close`.
Apply every matching effective entry at each moment. Batched checks name moments
and covered handoff IDs. A guardian covers applicable non-guardian handoffs;
integrating its own result does not trigger itself again. Finding-driven fixes
receive normal coverage.

### Carry forward and dispositions

For reusable suggestions consult [prior patterns](retrospective.md#highest-priority).
Skip the carry-forward question when no earlier register exists or the human
already chose adoption/fresh start. Show the newest earlier session's effective
session-scope entries, legacy candidates by heading/quote, and exceptions
separately. Offer
**carry them all (recommended)**, **let me choose**, **start fresh**. Copy only
confirmed entries with carried Origin. Rewrite carried Overrides and Supersedes
to the new IDs; keep the old ID only in Origin. Settle verification explicitly for the new session. Never carry permissions,
checkpoint targets, product decisions, finished requests or expired exceptions.
Same-session resume is not carry forward.

At milestone boundaries disposition due feedback/exceptions; at main Phase 5,
every remaining one: `skill-task <name>`, `carry`, `deferred: <trigger>`,
`rejected: <reason>` or `addressed: <proof>`. Exceptions repeated in at least two
sessions are skill-task candidates. Run a session retro only when requested by an entry.
A skill-task waits for a human-named task and touches only human-named files.

For legacy adoption, move old text unchanged under final `## Legacy entries`.
Re-register effective rules with Origin `carried from <this session> legacy
"<heading>"`, attributed to the original date. The checker reads only `### SP-`
blocks.

## Layout

Keep private records under the bound checkout. Resolve any repository restriction
with the user before choosing another location. Keep installable builds and
releases in a stable location outside disposable session storage.

```text
.scratch/<main-session>/
├── map.md                         # legacy local map only
├── issues/                         # legacy local issues only
│   └── NN-<decision-or-milestone>.md
├── evidence/
│   ├── session/                   # main Phase 4–5 evidence
│   └── MNN/
│       ├── intake.md              # fresh Phase 0 assessment snapshot
│       ├── verification.md        # one milestone verification ledger
│       ├── briefs/                # immutable dispatch briefs
│       └── <immutable-proof>.md
└── execution/
    ├── SESSION.md                 # new GitHub-linked runtime record
    ├── VISION.md
    ├── PLAN.md
    ├── SESSION-PREFERENCES.md      # instruction register
    ├── DELEGATION.md               # Live helpers and Skill map
    └── GOAL.md                    # filled main Phase 1 autonomous prompt
```

Create the primary issue from [templates/ISSUE.md](../templates/ISSUE.md).
Its Current state is exact live state; rewrite it at every gate in agreement
with PLAN. Append typed Log lines for decisions, blockers, corrections, routes,
reports, transitions and checkpoints. Milestone issues hold links and Log lines
only, never Current state; `issuePath` always names the primary issue. Git owns
checkpoint results. The private final receipt identifies the verified revision.

The bound tuple is
`{ repoRoot, branch, sessionRoot, milestoneId, issuePath, changeId, fixedPoint,
mainPhase, activeGate }`. `mainPhase` is PLAN's monotonic session phase;
`activeGate` names `main Phase N` or `MNN Phase N`, with an optional `recheck`.
A main gate cannot run ahead of the projection. Finish at `main Phase 5`. Use
`milestoneId: session` during main Phase 4–5 across milestones in the tuple,
PLAN and `evidence/session/`. Resolve every field
before delegation; helpers never ask the user for a value already owned by the
primary issue. Use `not-created` only before Phase 1 creates `changeId`, and
`none` after Phase 5 archives it or while no correction change is active.

Use the [orientation gate](phases/0-orient.md) to decide whether a GitHub map is needed.
Keep confirmation and independent challenge proof in the primary record.

Freeze fresh intake at its first Phase 0 pass. Inherited Phase 0 points to reused
evidence without new intake. Other evidence is immutable research, prototype or
proof, never live state. Disposable HTML reports live in OS temp, indexed by the
primary issue; phase reports may link dependency reports.

## Verification ledger

Create `evidence/<milestoneId>/verification.md` at the first new check. Use
one row per observed command:

```markdown
| Time | Validated state | Phase/correction | Command | Scope and purpose | Summary | Exit | Artifacts | Validity |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
```

Use one physical line per row, escape pipes as `\|` and fill every cell (use
`none` when appropriate). Start main verification's phase cell with `4`.
Record the observed result and target. Use `Valid` for current passing proof
with exit `0`, `Unmet` for a missed requirement, and `Historical` for superseded
or diagnostic runs. Every milestone ledger counts for outstanding `Unmet`
rows, including ledgers omitted from the receipt. Change an unmet row to historical
only after recording the corrective proof or an explicit change of requirement
and reassessment. Preserve unaffected valid rows.

## VISION, PLAN, and integration

At first Phase 0 pass create [VISION](../templates/VISION.md),
[PLAN](../templates/PLAN.md) and any required [orientation map](phases/0-orient.md). VISION owns
scope; PLAN only projects milestones, phases and authority links. Refine draft
VISION in Phase 1–2 from disposed evidence/decisions; Phase 2 rechecks orientation
and freezes it before delivery. Create [GOAL](../templates/GOAL.md) at the
Autonomous main Phase 1 handoff. Later scope changes use SKILL.md's breach rule.

PLAN mainPhase advances monotonically 0–5, staying 3 during milestone paths.
Milestones project direct/subloop and current gate. At each main gate pass, tick
Session progress and advance Current main phase together. Rechecks live in the
primary issue and never untick progress.

The coordinator alone talks to the human; the coordinator alone writes the
primary issue, map, VISION, PLAN, GOAL,
SESSION-PREFERENCES, DELEGATION and verification ledgers. Helpers propose deltas.
Write facts at their authority; project only pointers/coarse state elsewhere.
Reread shared files before integration and block on semantic conflicts.

Milestone delivery and subloop selection:
[deliver.md](phases/3-deliver.md#milestone-delivery-and-optional-subloop).

## Prospective adoption

Keep historical instructions and receipts intact. Resolve a retired SDLC entry
point in an old GOAL, brief or compaction summary to [this skill](../SKILL.md).
Use the [gate index](../SKILL.md#gates) for old phase filenames and the
[handoff](execution/handoff.md) for old goal instructions. Preserve scope,
authority, active gate and evidence. Never run a missing historical script.

At an existing session's next unmet gate:

- Append a `Process:` adoption note containing `adopted`; preserve valid completed
  gates, issue/PLAN history and reports. Legacy PLAN exact-state fields remain
  historical; update only projection/pointers.
- Create missing VISION from adopted scope: draft before Phase 2 passes, otherwise
  frozen. Disagreement or scope alteration invokes the vision-breach rule.
- Recover missing Phase 4 fixedPoint only from durable pre-change evidence,
  never current HEAD. Without a unique point keep the gate unmet and ask.
- Create ledgers prospectively; cite old clean proof only with durable observed
  output. Never reconstruct it.
- Reuse genuine prior evidence. Append dated receipts in order with pointers to
  the original results where the checker needs structured fields. Never invent
  an activation, launch, approval or passing result. Missing proof invalidates
  its gate. Confirm any recovered handoff and recheck affected successors.
  Missing required decision evidence, human confirmation or independent challenge
  requires bounded Phase 0 adoption before planning/delivery; retain valid intake.
- Never replace the session, regenerate old reports or repeat valid Phase 0
  collection merely because this skill changed.
