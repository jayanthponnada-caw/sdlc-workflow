# Repository setup

Use this checklist before creating an environment. Locate the root instructions,
linked runbook and actual scripts first. Reuse what exists. Resolve references
relative to the project. Names and tools are repository choices.

| Establish | Evidence to find |
| --- | --- |
| Scope | Base ref, branch naming policy, one checkout per independent session, current worktree inventory and ownership |
| Creation | What the host hook already does, manual equivalent, working directory, prerequisites, install and safe resume |
| Configuration | Generated files, overwrite behavior, identity source, collision handling, secret sources without values |
| Isolation | Ports, URLs, credentials, databases, queues, storage, containers and test resources scoped to this checkout |
| Readiness | Canonical start/status commands, identity checks, readiness signal and a narrow functional check |
| Lifecycle | Stop, resume, data-preserving teardown, reset, deletion, cleanup and release, with approval boundaries |

Classify each relevant row as supported with a source, missing, or inapplicable
with a reason. Verify script names against the owning manifests and host hook.
A file name alone proves nothing. A source-only project can have no services.
Never run setup to discover what it does. Before provisioning, report only
material gaps and their consequences. In a bound session preserve the runbook
pointer and confirmed ownership, not secret values.

If missing, first recover commands from the project. For an explicit repository
setup request, document confirmed facts in the existing runbook or the project's
chosen location, link it from the agent instructions and mark unsupported
operations. Ask only for choices the project cannot settle. Never invent a
lifecycle script or add dependencies to fill a gap. If safe isolation is
unavailable, serialize affected work or use an explicitly agreed existing
checkout. Do not prepare shared state as if isolated.

For new branches, [resolve names](lifecycle.md#bind-names-and-ownership) before creation.
Use only the lifecycle steps the project requires.
A pre-provisioned T3 worktree, helper or resume reuses its environment.
Require fresh explicit approval before any destructive reset or deletion.

## Record a verified configuration

For SDLC Workflow use `node "<sdlc-workflow>/scripts/parallel.mjs"` from the
checkout. It reports the same status as `project.parallel` in `setup.ts --parallel`.
Missing means no review record or recognized runbook. Unverified means a runbook
was found. Stale means the record is invalid or reviewed files changed or vanished.
Search for custom guidance in all three cases. Recheck gaps before provisioning.

After an authorized setup, record **configured** only when the checklist above
has evidence for every relevant row, including safe isolation, identity and
teardown. Supply the actual runbook, relevant manifests, hooks and setup scripts
as separate repo-relative paths with forward slashes. For example, when these
are the files reviewed, run

```sh
node "<sdlc-workflow>/scripts/parallel.mjs" configured docs/agents/parallel-development.md package.json
```

For a project with no environment to isolate, use `not-applicable` instead of
`configured` and supply the files establishing that fact. Record neither state
for an incomplete setup. Never pass credentials, environment files or generated
state. The command writes `.agents/parallel-development.json` containing paths
and a digest. Read-only probes must never write or refresh it. A valid record
saves repeating the same configuration review. Check new rules, the current
checkout, ownership, resource isolation and live health independently.
