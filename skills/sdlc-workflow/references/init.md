# Setup and readiness

Install once with Node 24+, npm and Git. The Skills CLI installs the entry point
and updater globally. It does not execute the scripts.

```sh
npx skills@latest add jayanthponnada-caw/sdlc-workflow --skill sdlc-workflow -g -y
```

In the target checkout use this prompt for first setup or a later refresh.

```text
$sdlc-workflow Install or update the workflow and its dependencies, then set up this repository. Ask about missing choices and stop before starting work.
```

## Check or update this installation

Read the target repository's rules before writes. Resolve script paths from the
installed skill and keep the checkout root as the working directory.

- **Install or update with project setup** (including the prompt above) → run
  `node "<skill>/scripts/install.mjs" --no-input` once. Add confirmed UI arguments
  if supplied. After the script, complete the first-use routes below with the
  user. Resolve repository guidance, private paths and UI context where relevant.
  Check the parallel runbook without creating a worktree or starting services.
- **Update only** → run `node "<skill>/scripts/install.mjs" --no-project`.
- **Version check only** → run `node "<skill>/scripts/install.mjs" --check`.
  Exit 0 means current, 2 means changes available, 1 means the check failed.
- **Repository setup only** → use the readiness checks below. Skip global
  updates when the dependencies are present. For a read-only question or
  readiness check, report gaps without installing anything.

The updater compares before replacing managed global skills and backs up prior
versions. Never replace a live workflow during a session. Reopen the refreshed
global entry point and recheck readiness after installation. If a project-local
copy shadows it, report the conflict and use the global path for the rest of setup.
Never delete or overwrite a project-local copy automatically. Stop after an
installation or setup-only request. Never enable Labs, publish issues or
provision services during setup.

## Start or check a project

Read the governing instructions first. Reuse a fresh probe for the same checkout.
Run these from its root with paths resolved from this skill:

1. `node scripts/init-skills.mjs --check` with --parallel before environment work,
   --map before mapping, --frontend for UI. --all audits the complete installation.
   Exit 2 names missing skills. Exit 1 indicates a CLI or argument problem.
   If a session lacks companions or OpenSpec, explain
   the global changes and use the update-only route when authorized. Otherwise
   offer the setup prompt after confirming the checkout. Resolve other errors
   at their source. Reuse passing checks in this session. Before dispatch,
   confirm all required dependencies passed.
2. `node scripts/setup.ts` with the same scope flags. Pass --t3-host when the
   active harness identifies itself as T3 without T3CODE_THREAD_ID. For a human
   override pass --driver goal or --driver t3. No mode question. A CLI on PATH
   alone does not mean this is a T3 session. A known run or existing driver wins
   until ownership is reconciled. Use --driver bound to skip selection inside a run.
   On explicit T3 outside T3 relay the warning before any handoff. Exit 2 means
   requested T3 unavailable. Automatic fallback requires no prior live or uncertain run.
3. Resolve only the actions required for the selected work. Paths are hints.
   Verify actual contents, project-specific alternatives and inherited guidance.
   For a setup-only request report confirmed readiness and unresolved decisions,
   then stop. Never create an issue or provision services for a probe.

## First-use routes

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
  Recheck readiness and keep companion skills global. Preserve incomplete projects
  for review. Never write to a base checkout just to prepare a different worktree.
- New checkout or services → [parallel setup](../../parallel-development/references/setup.md)
  before provisioning. Reuse the T3 creation hook and the same environment on resume.
- Confirmed UI → after binding, run [Impeccable](../../impeccable/SKILL.md)'s context
  once in that project. Respect inherited product context. If missing use its init
  interview before a new design. Do not create product files for backend work.
- TypeScript → apply [module design](deep-modules.md) every time. Installing
  enforcement tooling is a separate repository decision.

Verify ignored, untracked private paths per [workspace](session-workspace.md).
Keep setup evidence in the session when created. Skip settled questions on resume.
