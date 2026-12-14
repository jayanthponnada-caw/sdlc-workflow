# SDLC Workflow

[Interactive guide](https://jayanthponnada-caw.github.io/sdlc-workflow/) · [Skill entry point](skills/sdlc-workflow/SKILL.md) · [Setup and updates](skills/sdlc-workflow/references/init.md)

Give a coding agent six phases for delivering a change. Goal mode is the default everywhere, including T3. Ask for a T3 workflow when you want its durable checkpoints and waits.

## Get started

Use the same two steps for a first install or an update. Finish any active workflow runs first.

### 1. Install or update the skill with the Skills CLI

Run this in a terminal at the root of your Git repository. You’ll need Node.js 24+ and npm.

```sh
npx skills@latest add jayanthponnada-caw/sdlc-workflow --skill sdlc-workflow
```

Choose **Project** (default) for this repository or **Global** for all your projects. When updating, choose the same scope as before.

### 2. Ask your agent to set up the repository

Open the same repository in your coding agent and paste this prompt. If `$sdlc-workflow` doesn’t appear, refresh the agent’s skill list first.

```text
$sdlc-workflow Set up this repository. Install missing workflow dependencies and update any that are out of date. Reuse existing settings and ask me about any missing choices. Verify setup, report what changed, and stop before starting a task.
```

The agent checks companion skills, OpenSpec, Impeccable and the T3 workflow. Setup creates `.scratch/wiki/index.md` for Chief of Staff if missing and preserves existing entries. The agent reports any remaining decisions and waits for your [first task](#use-the-skill).

### First use in another repository

For a **Project** install, repeat both steps in each new repository. For a **Global** install, skip straight to step 2. The agent may ask about issue tracker permissions or UI context.

### What the installer manages

Review the [installer](skills/sdlc-workflow/scripts/install.mjs) and [upstream sources](skills/sdlc-workflow/scripts/dependencies.mjs) before running code from a new source. Project installs keep skills in `.agents/skills/` and update managed entries in `skills-lock.json`. Review the diff before sharing them. Global installs use the user skill directory.

You need **Node.js 24+, npm with npx, Git and network access**. Use a writable npm global prefix on PATH. GitHub Issues and Wayfinder also need the GitHub CLI and a signed-in account. T3 is optional.

1. The installer stages the selected upstream skills using the [Skills CLI](https://github.com/vercel-labs/skills). It reads the single T3 skill from its official GitHub source. It validates names before replacing installed files.
2. It checks managed skills in the selected scope. Both scopes share the T3 checker and definition at `~/.t3/workflows/sdlc-workflow.ts` or the configured `T3CODE_WORKFLOWS` directory. It replaces changed directories in full and keeps the old versions under `~/.agents/sdlc-backups/`. Unrelated skills stay in place.
3. It installs or updates `@fission-ai/openspec` globally via npm and initializes a missing OpenSpec project with the default spec-driven schema. OpenSpec itself generates no duplicate skill copies. An empty folder can be initialized. Incomplete projects with existing files are left for review.
4. It verifies the Impeccable engine, reuses product context, or prompts for missing UI facts. It writes a new `PRODUCT.md` only with supplied answers. It verifies the new file with Impeccable and preserves existing product and design files. An agent asks for missing facts when running unattended.
5. For an unconfigured single-context GitHub project, it can offer a preview of the Matt Pocock guidance and ask separately before creating labels. Existing or custom setups stay intact. For unresolved choices, follow the printed guidance with your agent.

For manual discovery, open `.agents/skills/sdlc-workflow/SKILL.md` relative to your repository or home directory, as appropriate. Run a project installation from its own checkout.

### Terminal alternative

For a global skill installation with project setup in one terminal command, run this from your Git checkout. For a project installation, run `node .agents/skills/sdlc-workflow/scripts/install.mjs` after step 1.

```sh
npx -y github:jayanthponnada-caw/sdlc-workflow
```

Append the following options to this command when needed.

| Option | Effect |
| --- | --- |
| `--check` | Compare against live upstream sources. Exit 0 for current, 2 for available changes, 1 for failure. No deployment or project setup. |
| `--no-project` | Update the active installation without running repository setup. |
| `--ui-dir apps/web` | Select a frontend from the Git root. Use this in a monorepo when context is ambiguous. |
| `--users "..." --purpose "..."` | Provide the audience and desired outcome. |
| `--constraints "..."` | Supply constraints or accessibility needs. |
| `--platform web` | Select web, ios, android or adaptive. Default to the detected platform or web. |
| `--no-ui` | Skip project product context for backend or tooling work. |
| `--no-input` | Skip questions and defer unanswered choices. OpenSpec still initializes unless you pass `--no-project`. |

```sh
npx -y github:jayanthponnada-caw/sdlc-workflow --ui-dir apps/web --users "Report analysts" --purpose "Export filtered reports" --constraints "Keyboard accessible" --no-input
```

For a deeper product interview run `$impeccable init` in your agent. Repository-specific policies, authentication, external writes, worktree provisioning and installing new project dependencies require their own decisions. No installer can infer those safely from a fresh checkout.

## Use the skill

```text
$sdlc-workflow Check this repository's setup only. Resolve missing guidance with me.
$sdlc-workflow Add CSV export for filtered reports. Use Lite verification.
$sdlc-workflow Resume the report-export session from the last confirmed phase.
$sdlc-workflow Use goal mode and Full verification for this change.
$sdlc-workflow Check for updates and update the installed skill and dependencies.
```

The installed agent entry point routes updates to `scripts/install.mjs`. It checks for changes before applying them. For a read-only check from the installed skill folder run `node scripts/install.mjs --check`.

### Execution and verification

Stay in the chat where you started. That agent uses Chief of Staff to coordinate helpers and bring you progress, blockers and results. Helpers can delegate smaller tasks within the same limits. After setup, routine decisions stay with the team. The starting agent uses your environment’s question tool when available for [decisions that need you](skills/sdlc-workflow/references/decisions.md).

The starting chat shows a six-phase checklist in the host's task panel or in chat. After planning, the coordinator starts or confirms the native goal against the saved prompt. A file-only handoff is reserved for hosts without native goal tools. Resuming keeps the existing driver.

For an optional T3 run, enable **Settings → Labs → Workflows**, connect the CLI and say `$sdlc-workflow Use a T3 workflow for this task.` Follow named steps in **Open workflows → All runs**. T3 hides workflow agent threads from the sidebar. Use the original project with its root checkout or let T3 create a new worktree there. For an existing linked checkout, stay in goal mode. See [run controls](skills/sdlc-workflow/references/execution/workflow.md).

| Phase | Outcome |
| --- | --- |
| 0 · Orient | Bind one checkout, clarify scope and capture success criteria. |
| 1 · Plan | Split the work into small end-to-end changes and choose functional proof. |
| 2 · Review | Resolve specification, architecture and simplicity concerns. |
| 3 · Deliver | Apply OpenSpec tasks. Recurse for complex milestones using targeted Lite checks only. |
| 4 · Verify | Review correctness and maintainability independently. Apply the agreed verification policy. |
| 5 · Consolidate | Sync and validate accepted specs, archive the change and confirm the authorized checkpoint. |

Unless you already selected it, the agent asks about main Phase 4 verification at setup. **Lite** reuses evidence and runs only missing or invalidated functional checks. **Full** adds agreed repository checks. The agent can recommend a switch. You authorize any change.

Delivery can stop before formal closure. A missing approval, failed check or
missed target keeps the affected gate open. To inspect a run, use the
[session preflight](skills/sdlc-workflow/SKILL.md#preflight) from its checkout.
The snapshot exposes the recorded state, effective state and findings. Only
`ready: true` with `state: complete` supports a completion claim.

### Dependencies

| Source | Managed responsibilities |
| --- | --- |
| This project | SDLC Workflow, Parallel Development, Engineering Principles and the TypeScript/Effect T3 definition |
| [Matt Pocock](https://github.com/mattpocock/skills) | Chief of Staff, setup, Wayfinder, research, domain modeling, design, review, triage, deep modules, testing, retro and planning skills |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | CLI and all 13 selected OpenSpec skills |
| [Impeccable](https://github.com/pbakaus/impeccable) and [Emil Kowalski](https://github.com/emilkowalski/skills) | UI context, design engineering and choreography |
| [Ponytail](https://github.com/DietrichGebert/ponytail) and [Thermos](https://github.com/poteto/plugins) | Simplification and independent review |
| [T3 Code](https://github.com/pingdotgg/t3code) | Workflow authoring skill. The optional T3 server supplies Effect. |

The [manifest](skills/sdlc-workflow/scripts/dependencies.mjs) lists every managed skill. No third-party skill snapshots are committed. The installer follows the selected source for each name, preserving Matt Pocock's prototype skill when two providers offer the same name.

### Repository and private state

- GitHub Issues holds new shared work and Wayfinder maps. Configure the target and permissions before publishing.
- OpenSpec owns executable specifications and changes under `openspec/`.
- Keep execution records, preferences, delegation and evidence in `.scratch/<session>/`. Ignore new execution and evidence paths. Check existing Git tracking before storing private data. The installer never migrates past sessions.
- [Parallel development setup](skills/parallel-development/references/setup.md) checks the repository runbook before creating any environment. Branch names follow your explicit choice and the repository's rules. With no convention, use a short task name without a prefix. Helpers reuse the session environment. If the project cannot isolate services, run the affected work in sequence.

### Parallel development status

Run the following from the checkout for a project install. For a global install, use the same script under your user skills directory.

```sh
node .agents/skills/sdlc-workflow/scripts/setup.ts --parallel
```

The JSON field `project.parallel.status` reports the state of the repository configuration.

| Status | Meaning |
| --- | --- |
| `missing` | No review record or recognized runbook. Look for custom instructions. |
| `unverified` | A runbook exists and still needs a review. |
| `configured` | The reviewed setup files still match the recorded digest. |
| `stale` | The record is invalid or its evidence changed or disappeared. |
| `not-applicable` | A review confirmed that this project needs no isolated runtime. |

During setup, the agent follows the [parallel development checklist](skills/parallel-development/references/setup.md#record-a-verified-configuration) and records reviewed file paths and a digest in `.agents/parallel-development.json` when appropriate. Read-only checks never create the record. Live readiness and checkout ownership are checked separately before using services.

## Maintain this project

Edit `skills/` here. Run `npm test`, then `node skills/sdlc-workflow/scripts/install.mjs --no-project` to install local changes and refresh upstream dependencies. Review and push to the default branch to distribute changes. GitHub Pages serves `docs/` directly. The standalone page has no build step.

[Find SDLC Workflow on Skills.sh](https://www.skills.sh/jayanthponnada-caw/sdlc-workflow/sdlc-workflow).
