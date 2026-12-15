# Setup and readiness

**1. Install or update the skill with the Skills CLI.** Run from the repository
root with Node 24+, npm and Git. Select Project (default) or Global when prompted.
For updates, use the same scope as before. Add `-g` to request Global.

```sh
npx skills@latest add jayanthponnada-caw/sdlc-workflow --skill sdlc-workflow
```

**2. Set up the repository.** Paste this prompt into your coding agent in the same checkout.

```text
$sdlc-workflow Set up this repository. Install missing workflow dependencies and update any that are out of date. Reuse existing settings and ask me about any missing choices. Verify setup, report what changed, and stop before starting a task.
```

## Check or update this installation

Read the target repository's rules before writes. Resolve script paths from the
installed skill and keep the checkout root as the working directory.

- **Install or update with project setup** (including the prompt above) → run
  `node "<skill>/scripts/install.mjs" --no-input` once. Add confirmed UI arguments
  if supplied. After the script, complete the first-use routes below with the
  user. Resolve repository guidance, private paths and UI context where relevant.
  Review and [record parallel setup](../../parallel-development/references/setup.md#record-a-verified-configuration) when supported. Report the resulting status. Never create a worktree or start services to check setup.
- **Update only** → run `node "<skill>/scripts/install.mjs" --no-project`.
- **Version check only** → run `node "<skill>/scripts/install.mjs" --check`.
  Exit 0 means current, 2 means changes available, 1 means the check failed.
- **Repository setup only** → use the readiness checks below. Skip global
  updates when the dependencies are present. For a read-only question or
  readiness check, report gaps without installing anything.

Choose the repository copy when both scopes exist, unless explicitly told to
update the global one. Project installs refresh the same
checkout's skills and Skills CLI lock. Global installs refresh user skills. Never
switch scope during an update. Both use a user-level OpenSpec CLI and T3 runner.
Backups stay outside the checkout. Wait for active workflow runs to finish.
Reopen the updated entry point in the same scope and recheck readiness.
Stop after an installation or setup-only request. Never enable Labs, publish
issues or provision services during setup.

## Start or check a project

At session bind and after any skill update, rerun both checks from the checkout
root. Compare `docs/agents/issue-tracker.md` (or its declared equivalent) with
the session tracker. Resolve missing guidance or a mismatch before tracker work.
Resolve script paths from this skill.

1. `node scripts/init-skills.mjs --check` with --parallel before environment work,
   --map before mapping, --frontend for UI. --all audits the complete installation.
   Exit 2 names missing skills. Exit 1 indicates a CLI or argument problem.
   If a session lacks companions or OpenSpec, explain
   the selected scope and shared tools and use the update-only route when authorized. Otherwise
   offer the setup prompt after confirming the checkout. Resolve other errors
   at their source. Reuse passing checks until the next bind or update. Before dispatch,
   confirm all required dependencies passed.
2. `node scripts/setup.ts` with the same scope flags. Pass --t3-host when the
   active harness identifies itself as T3 without T3CODE_THREAD_ID. Default and
   --driver auto select goal even in T3. Pass --driver t3 only on explicit request.
   No mode question. A known run or existing driver wins
   until ownership is reconciled. Use --driver bound to skip selection inside a run.
   On explicit T3 outside T3 relay the warning before any handoff. Exit 2 means
   requested T3 unavailable. Reconcile any live or uncertain run before switching.
3. Resolve only the actions required for the selected work. Paths are hints.
   Verify actual contents, project-specific alternatives and inherited guidance.
   For a setup-only request report confirmed readiness and unresolved decisions,
   then stop. Never create an issue or provision services for a probe.

## First-use routes

- [Chief of Staff](../../chief-of-staff/SKILL.md) → after binding, read
  `.scratch/wiki/index.md` and relevant linked pages before delegation. If missing,
  run `node "<skill>/scripts/project.ts" --no-input --no-ui` when setup is authorized.
  Preserve existing entries and review incomplete or linked paths before writing.
  Give the coordinator sole write ownership. Have helpers return proposed changes.
  Index dated, sourced project lessons. Keep individual preferences,
  private evidence and credentials out. Setup grants no publishing authority.

- Missing project guidance → [Matt Pocock setup](../../setup-matt-pocock-skills/SKILL.md).
  Check tracker, triage, glossary, ADRs and root delegation. Honor declared legacy
  paths. Confirm only unresolved choices, including publication and label creation.
  Recheck changed guidance. Do not repeat setup on an already configured project.
- GitHub → reconcile the exact owner/repo and access. Use the selected remote if
  different from origin. Check canonical triage and Wayfinder labels when relevant.
  Missing CLI or authentication blocks only dependent work. Never migrate local history.
- OpenSpec → [project entry](../../openspec/SKILL.md). For project setup or a new session,
  confirm the target checkout first. When repository rules allow, initialize
  missing OpenSpec there with `node "<skill>/scripts/project.ts" --no-input --no-ui`.
  Recheck readiness and keep companion skills in the same installation. Preserve incomplete projects
  for review. Never write to a base checkout just to prepare a different worktree.
- New checkout or services → [parallel setup](../../parallel-development/references/setup.md)
  before provisioning. Reuse the T3 creation hook and the same environment on resume.
- Confirmed UI → after binding, run [Impeccable](../../impeccable/SKILL.md)'s context
  once in that project. Respect inherited product context. If missing use its init
  interview during setup. Resolve the app directory for monorepos and ask for
  users and purpose in chat if deferred. Run Impeccable context to confirm the
  saved product path. Keep existing design files. Skip backend-only work.
- TypeScript → apply [module design](deep-modules.md) every time. Installing
  enforcement tooling is a separate repository decision.

Verify ignored, untracked private paths per [workspace](session-workspace.md).
Keep setup evidence in the session when created. Skip settled questions on resume.
