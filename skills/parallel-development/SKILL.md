---
name: parallel-development
description: Prepare and operate isolated Git worktrees and repository-specific development environments for independent sessions or service-backed tests. Use before initial worktree creation, environment setup, data reset, or owned-service cleanup; subagents inherit their session environment.
---

# Parallel development

Follow the repository’s branch and environment conventions. Apply Compose guidance only to repositories using Compose.
Repository commands and environment schemas remain the
implementation authority. A worktree isolates files, not databases or processes.

## First use in a repository

Before choosing or creating a worktree or stack, follow [repository setup](references/setup.md).
Reuse a verified runbook on resume. Run this check again when provisioning or
ownership rules change. Never infer readiness from the existence of a script.

## Choose the isolation boundary

The isolation boundary is an independent task/session, not each subagent. Prepare
one worktree and environment at session creation; reuse that binding for every
phase, milestone, resume and subagent. Delegation never authorizes child worktrees,
branches, port allocations or Compose stacks. Create another environment only
for separately authorized independent work, not to avoid coordinating shared work.
Parallelize reads and disjoint edits inside the session; serialize conflicting
edits, installs, code generation, builds and mutating tests under one execution
owner. Pass the existing root and environment to helpers; do not rerun setup.

Before creating resources, read the repository's agent instructions and local
development runbook. Discover its supported setup, environment, test and teardown
commands. Prefer the project's canonical package commands over repeating their
internal launcher invocations. Reuse that mechanism rather than adding another launcher. If isolation
is unsupported, identify the missing boundary and implement it only within the
authorized scope; otherwise serialize the affected work. Never fall back to a
shared database while claiming independent environments.


## Choose one operation

Resolve setup, ownership, target checks, stop, reset and cleanup from the
project's AGENTS.md and development runbook. Missing commands block only that
operation. Never infer a port, generate configuration or invent a setup command.
Read the matching section of [lifecycle](references/lifecycle.md) only as needed.

- New environment or shared resources → Bind names and ownership.
- Startup or configuration → Prepare only the services needed.
- Service-backed proof → Dispatch and prove readiness.
- Stop, reset, cleanup or transfer → Stop and hand off. Require fresh explicit
  approval before deleting data or worktrees. Keep unrelated resources intact.
