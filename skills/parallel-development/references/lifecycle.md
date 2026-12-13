## Bind names and ownership

Keep an existing branch and checkout on resume. For a new branch, honor the
user's requested name and the repository's documented rules. If they conflict,
resolve that choice before creation. Otherwise follow a clear local convention
from the runbook, branch checks or recent branches. Without one, use a short
descriptive name such as `request-search`. Never add a prefix for the agent or
harness. Validate the candidate with `git check-ref-format --branch <name>` and
check existing refs and worktrees for collisions. Never reset a branch to reuse it.

Use a separate lowercase kebab-case session slug. Reuse it for a new worktree
directory when allowed. A ticket or namespace in a branch need not appear in
the slug. Follow the repository's allocator for environment identities. Check
collisions across stopped stacks and retained volumes when using Compose.
Preserve assigned identities on resume.

Use the agreed base or the repository's documented base. Inspect dirty state
and worktree assignments. Uncommitted changes stay in the original checkout.
Clarify inclusion when it matters. For an authorized manual checkout, pass
the resolved names as separate arguments to
`git worktree add -b <branch> <directory> <base-ref>`. Run later commands
from that checkout.

An app may have already created a detached or mechanically named worktree.
Establish a named branch before persistent environment allocation. Reuse the
assigned checkout rather than creating a nested worktree. If exact directory
naming is required, arrange it before starting work; do not move an active
app-managed checkout behind the app. Preserve existing session bindings on resume.

Record the absolute worktree root, branch, base revision, owner and any applicable
environment identifiers, endpoints and process handles in the existing task
record. Record references to secrets, not secret values. Use atomic allocation
where the repository supports it; observing a free slot or port is not a reservation.

## Prepare only the services needed

When the repository requires it, install locked dependencies per worktree. Reuse package-download
caches, not installed dependency directories or mutable build outputs. A setup
hook should be bounded: dependency preparation and announced regeneration from
the project's local template are appropriate when the runbook defines that
contract. Keep detached setup dependency-only. Distinguish configuration reset
from data deletion; starting every stack, copying another checkout's secrets,
destructive data resets and global process cleanup are not task-creation defaults.

For Compose, use a consistent project name via the repository wrapper, `-p`, or
`COMPOSE_PROJECT_NAME` for every operation. Keep services separate, for example
database, API and web; host-run API/web plus containerized infrastructure is also
valid. Avoid fixed `container_name`, unscoped volumes/networks and shared
bind-mounted data directories. Explicit volume and network names must remain
project-scoped and stable. Verify owning-root and Compose-project labels, and
reject resources used by another environment before mutations.
Inspect existing declared volumes and networks by name as well as label inventory;
both owning-root and Compose-project labels must match. Legacy-named owned data
blocks scoped mutations until explicit migration or retirement resolves the naming change.
Give each environment its own database/schema,
job state, object storage and mail capture as required by the application.

Internal container ports may repeat across isolated networks. Published host
ports must not collide and should bind to loopback unless access is requested.
Derive API/web origins, auth redirects, CORS, HMR, workers and test URLs together.
Use service DNS for container-to-container traffic and published addresses for
host processes. Ports do not isolate browser cookies: use distinct browser hosts
or independent browser profiles with compatible authentication configuration.

Keep the project's typed environment boundary (for example T3 Env) authoritative.
When setup generates editable local configuration, announce replacement before
overwriting edits and publish atomically. Ordinary runtime commands read that
file without regenerating defaults over it; keep identity/ownership metadata
outside editable values. Use the repository's start-only command to retain edits,
and its explicit setup command to restore defaults. Preserve schema validation
and server-secret separation; never copy another worktree's secret file.

Containers are optional toolchain isolation, not a prerequisite for parallelism.
If using Linux containers on Windows, prefer Linux-filesystem source and separate
Linux dependency volumes; never share Windows-installed native modules with Linux.
Mount only the intended source and keep mutable service data environment-owned.

## Dispatch and prove readiness

Give session helpers the already-bound root, branch and environment, a disjoint
write scope, acceptance checks and a return target. Keep coordinator/session
artifacts single-writer. Helpers return evidence and changes in that checkout;
they do not bootstrap environments or change branches. Coordinate shared contracts
and serialize runtime-mutating operations. If scopes cannot safely share the
environment, serialize the work instead of spawning another stack.

Allocate stacks lazily. Start with a small concurrency cap and increase only from
observed memory, CPU and service health; limit heavy builds and browser jobs.
Separate data does not make simultaneous performance benchmarks trustworthy.

When verification is authorized, prove actual service readiness before dependent
commands. Positively verify the actual owned local services and their published
ports before service-backed tests; local-looking URLs alone are not proof. Fail
before external/foreign targets or real email, without rewriting user configuration.
Run migrations/seeds only against the assigned environment. Give
mutating suites dedicated data and one execution owner; browser runners must
target their assigned servers rather than silently reuse an existing listener.
Preserve disposable database contracts instead of redirecting them to human data.

For a new or changed isolation mechanism, an authorized two-environment check
should demonstrate concurrent operation, unique probe data staying isolated, and
stopping one stack without harming the other. Track cleanup of only probe-owned
data. Reuse still-valid evidence on ordinary resumes. Configuration rendering,
skipped tests and successful dependency installation do not establish live readiness.

## Stop and hand off

Before a data reset or destructive cleanup, show the exact worktree, environment identity, data
volumes, and source/branch consequences, then ask the user for fresh approval of
that deletion. Approval to develop, test, merge, or create setup/cleanup scripts
is not approval to reset or clean up. Never perform opportunistic cleanup.
Keep the skill automatically discoverable while
gating the destructive action itself. Never supply a confirmation token on the
user's behalf without that explicit approval.

The cleanup entrypoint defaults to a non-destructive plan and requires
target-specific interactive confirmation before deletion, with no force bypass.
A non-interactive host hook may consume a short-lived, single-use approval
issued through a separate interactive command after fresh user consent. Bind it
to the target, checkout revision, Docker engine and resource inventory; recheck
before teardown. Explain that any host cleanup attempt during that window can
consume it, including automatic cleanup. Never create approval during setup or
on an agent's own initiative. Stop target writers and recorded processes first.
Use the canonical environment reset for approved service teardown; a reset
retains the descriptor and allocation claims so setup recreates the same names.
Repeated setup may regenerate configuration as documented, but preserves existing
data. Worktree removal is a separate stage:
require a services-removed receipt, refuse dirty or protected targets, use Git
worktree removal without force, then finalize claims after removal. A package
cleanup command must compose these stages rather than bypass their checks.
Removal requires a fresh, unexpired receipt and an eligibility recheck under
the lock. Delayed non-destructive finalization is independent of receipt expiry,
but still verifies that the worktree, Git registration and owned resources are gone.
Refuse ambiguous ownership, remote/production
contexts, or shared resources. Delete only approved resources; retain branches
unless separately approved. Release claims only after both resources and the
worktree are gone. If the host has no post-removal hook, document an explicit
finalization command from a retained checkout rather than releasing claims early.
Partial failure retains remaining claims and requires investigation, not prune
or force. A host pre-removal hook leaves directory removal to the host.
These safeguards depend on the host
actually loading and honoring the configured hook; do not claim universal
protection for older worktrees or missing configurations.

Interrupt only recorded process handles and operate only the owned Compose
project. An occupied port is a conflict to report, not permission to kill its
owner. Normal stop preserves volumes. Retain ownership while data survives;
renaming a Compose project does not migrate its volumes. Obtain an explicit data
migration or disposal decision before replacing an existing identity.

Release allocation records only after their owned resources are intentionally
retired. Shared Git metadata remains shared: coordinate integration and avoid
repository-wide pruning or cleanup during parallel work. Worktree removal,
volume deletion, commits and pushes retain their normal authorization boundaries.

Handoff includes exact endpoints, what remains running, retained data, commands
actually observed, and blocked/skipped checks. Never advertise readiness beyond
the evidence collected.
