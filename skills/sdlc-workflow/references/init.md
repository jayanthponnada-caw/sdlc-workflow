# Setup and readiness

Installation is per user. Repository setup is per project. Session choices are separate.
Run `npx -y github:jayanthponnada-caw/sdlc-workflow` to install or refresh with Node 24+, npm and Git.
This updates the user skill root, T3 definition and OpenSpec CLI. It initializes
missing OpenSpec projects and offers UI and tracker setup when appropriate.
Never enable Labs, create external issues or provision services during installation.

## Check or update this installation

Resolve the script from the active skill. For a version check use
`node scripts/install.mjs --check`. Exit 0 means current, 2 means changes available,
1 means the check failed. This compares the complete installation against upstream.
For an update request run `node scripts/install.mjs --no-project` directly. It checks
before applying changes and backs up replaced files. Use the same script without
the flag only when project setup is requested. For noninteractive agent runs pass
--no-input and follow up on project decisions with the relevant setup skill.
Never overwrite a live workflow during an active session. Reopen the installed
entry point after updating. Do not start delivery for an installation request.

## Start or check a project

Read the governing instructions first. Reuse a fresh probe for the same checkout.
Run these from its root with paths resolved from this skill:

1. `node scripts/init-skills.mjs --check` with --parallel before environment work,
   --map before mapping, --frontend for UI. --all audits the complete installation.
   Exit 2 names missing skills. Exit 1 indicates a CLI or argument problem.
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
- OpenSpec → [project entry](../../openspec/SKILL.md). If missing, settle project
  initialization under repository policy. Keep companion skills global.
- New checkout or services → [parallel setup](../../parallel-development/references/setup.md)
  before provisioning. Reuse the T3 creation hook and the same environment on resume.
- Confirmed UI → after binding, run [Impeccable](../../impeccable/SKILL.md)'s context
  once in that project. Respect inherited product context. If missing use its init
  interview before a new design. Do not create product files for backend work.
- TypeScript → apply [module design](deep-modules.md) every time. Installing
  enforcement tooling is a separate repository decision.

Verify ignored, untracked private paths per [workspace](session-workspace.md).
Keep setup evidence in the session when created. Skip settled questions on resume.
