import { execFileSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";

const { workflow, step, agent, within, ask, stop, title } = T3;
// Use the server checker, with a fallback for upgrades from the v3 global installer.
const installedChecker = join(process.env.T3CODE_WORKFLOWS || join(homedir(), ".t3", "workflows"), "sdlc-check.mjs");
const checker = existsSync(installedChecker) ? installedChecker : join(homedir(), ".agents", "skills", "sdlc-workflow", "scripts", "sdlc-check.mjs");
const payload = Schema.Struct({
  project: Schema.optional(Schema.String),
  newWorktree: Schema.optional(Schema.Struct({ root: Schema.String, branch: Schema.String, commit: Schema.String })),
  agentDir: Schema.optional(Schema.String),
  projectSkills: Schema.optional(Schema.Boolean),
  session: Schema.String,
  request: Schema.String,
  checkOnly: Schema.optional(Schema.Boolean),
});
const result = Schema.Union([
  Schema.Struct({ action: Schema.Literals(["advance", "repair", "complete"]), evidence: Schema.String }),
  Schema.Struct({ action: Schema.Literal("ask"), question: Schema.String, choices: Schema.Array(Schema.String) }),
  Schema.Struct({ action: Schema.Literal("blocked"), reason: Schema.String }),
]);
const snapshot = Schema.Struct({
  branch: Schema.String, gate: Schema.String, state: Schema.String, ready: Schema.Boolean,
  verification: Schema.Literals(["setup", "scoped", "lite", "full", "confirm"]),
});

const gitAt = (root: string, ...args: string[]) =>
  execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();

function phaseName(gate: string) {
  const phase = gate.match(/phase[ -]*([0-5])\b/i)?.[1];
  if (!phase) return gate === "bootstrap" ? "phase-0-orient" : "reconcile-session";
  const label = ["orient", "plan", "review", "deliver", "verify", "consolidate"][Number(phase)];
  return (/milestone/i.test(gate) ? "milestone-" : "") + "phase-" + phase + "-" + label;
}

function inspect(project: string, session: string, runId: string, readOnly: boolean) {
  const git = (...args: string[]) => gitAt(project, ...args);
  if (realpathSync(git("rev-parse", "--show-toplevel")) !== project) throw Error("Expected checkout root");
  const branch = git("symbolic-ref", "--short", "HEAD");
  const dir = join(project, ".scratch", session);
  if (!existsSync(dir)) return { branch, state: "new", gate: "bootstrap", ready: false, verification: "setup" };
  for (const path of [dir, join(dir, "execution"), join(dir, "issues")]) {
    if (existsSync(path) && relative(path, realpathSync(path))) throw Error("Unexpected session redirect");
  }
  if (!existsSync(join(dir, "execution", "SESSION.md")) && !existsSync(join(dir, "issues")))
    return { branch, state: "partial", gate: "reconcile bootstrap", ready: false, verification: "setup" };
  const record = JSON.parse(execFileSync("node", [checker, "snapshot", dir], { cwd: project, encoding: "utf8" }));
  if (!record.repoRoot || !record.sessionRoot || relative(record.repoRoot, project)
      || relative(record.sessionRoot, dir) || record.branch !== branch)
    throw Error("Session checkout or branch mismatch. Adopt legacy records before transfer.");
  if (!readOnly && record.driver && record.driver !== runId && record.driver !== "released")
    throw Error("Another driver owns this session. Reconcile before transfer.");
  return { branch, state: record.state ?? "unknown", gate: record.gate ?? "unknown", ready: record.ready, verification: record.verification };
}

workflow("sdlc-workflow", { version: 5, payload }, Effect.fn(function* (input, run) {
  const base = input.newWorktree;
  const root = base?.root ?? input.project;
  if (!root || (base && input.project) || !isAbsolute(root) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.session) || !input.request.trim())
    return yield* stop("Provide an absolute checkout, kebab-case session and nonempty request");
  const original = yield* step("checkout", { returns: Schema.String }, Effect.try(() => realpathSync(resolve(root))));
  if (input.agentDir !== undefined && !/^\.[\w-]+$/.test(input.agentDir))
    return yield* stop("Invalid project skill directory");
  yield* title("SDLC " + input.session);
  return yield* within("sdlc-" + original, { limit: 1 }, Effect.gen(function* () {
    let project = original;
    let thread;
    if (base) {
      const before = yield* step("check-worktree-base", { returns: Schema.Array(Schema.String) }, Effect.try(() => {
        if (inspect(original, input.session, run.id, true).state !== "new" ||
            gitAt(original, "symbolic-ref", "--short", "HEAD") !== base.branch ||
            gitAt(original, "rev-parse", "HEAD") !== base.commit)
          throw Error("Expected a new session on the selected branch and commit.");
        return gitAt(original, "worktree", "list", "--porcelain", "-z").split("\0")
          .filter(line => line.startsWith("worktree ")).map(line => line.slice(9));
      }));
      if (input.checkOnly) return { branch: base.branch, state: "new", gate: "bootstrap", ready: false, verification: "setup" };
      const binding = yield* agent("identify-new-worktree", {
        project: original, title: "SDLC " + input.session,
        workspace: { type: "worktree", baseRef: base.branch, startFromOrigin: false },
        brief: "Read only. Return the absolute checkout root from git rev-parse --show-toplevel. Do not edit, provision, switch branches or launch a session.",
        returns: Schema.Struct({ root: Schema.String }),
      });
      thread = binding.thread;
      project = yield* step("verify-new-worktree", { returns: Schema.String }, Effect.try(() => {
        if (!isAbsolute(binding.value.root)) throw Error("Expected an absolute worktree root.");
        const path = realpathSync(binding.value.root);
        const common = (dir: string) => realpathSync(gitAt(dir, "rev-parse", "--path-format=absolute", "--git-common-dir"));
        if (before.some(dir => !relative(dir, path)) || relative(common(original), common(path)) ||
            gitAt(path, "rev-parse", "HEAD") !== base.commit || inspect(path, input.session, run.id, true).state !== "new")
          throw Error("New checkout does not match this repository, base or session. Inspect before continuing.");
        return path;
      }));
    }
    const skills = join(input.projectSkills ? project : homedir(), input.agentDir ?? ".agents", "skills");
    let reply = "";
    let branch;
    let finished = false;
    let lastEvidence = "";
    for (let i = 0; ; i++) {
      const current = yield* step("inspect-" + i, { returns: snapshot },
        Effect.try(() => inspect(project, input.session, run.id, !!input.checkOnly)));
      if (input.checkOnly) return current;
      if (branch && branch !== current.branch) return yield* stop("Checkout branch changed");
      branch = current.branch;
      if (finished && current.state === "complete" && current.ready) return current;
      if (i === 0 && current.state === "complete") return yield* stop("Session already closed. Inspect with check.");
      if (i > 0 && ["new", "partial"].includes(current.state) && !reply) return yield* stop("No session record after bootstrap");
      if (finished) return yield* stop("Completion disagrees with session evidence");
      const brief = [
        current.state === "complete" ? "Reconcile outstanding answers and verify closure before submitting complete." : "",
        current.ready ? "Mechanical preflight passed. Verify semantic evidence." : "Bootstrap if new. For partial setup, reconcile in place without repeating side effects. Otherwise inspect checker findings before continuing.",
        "You are the sole SDLC workflow coordinator. Read " + join(skills, "sdlc-workflow", "references", "execution", "step.md"),
        "Run " + run.id + " / turn " + i + ". Work only in " + project + " on " + branch,
        "Bound session: .scratch/" + input.session + ". Current gate: " + current.gate,
        current.verification === "setup" || current.verification === "confirm"
          ? "Resolve main Phase 4 verification from the human choice. If undecided, ask Lite or Full with a recommendation before proceeding."
          : "Verification ceiling for this turn: " + current.verification + ". Reuse proof. Phase 3 always stays Lite, including nested loops and repairs.",
        "Original user request: " + input.request,
        reply,
      ].join("\n");
      const answer = yield* agent(phaseName(current.gate) + "-turn-" + (i + 1), {
        ...(thread ? { thread } : { project, title: "SDLC " + input.session, workspace: { type: "root" } }),
        brief, returns: result, timeout: "2 hours",
      });
      thread = answer.thread;
      reply = "";
      const decision = answer.value;
      if ("evidence" in decision && !decision.evidence.trim()) return yield* stop("Missing step evidence");
      if ("evidence" in decision) {
        if (decision.evidence === lastEvidence) return yield* stop("No new evidence. Inspect the session.");
        lastEvidence = decision.evidence;
      }
      if (decision.action === "complete") finished = true;
      if (decision.action === "ask" || decision.action === "blocked") {
        const blocked = decision.action === "blocked";
        const choices = blocked ? ["Retry once unblocked"] : decision.choices;
        if (!choices.length || choices.some(c => !c.trim())) return yield* stop("Missing decision options");
        const response = yield* ask("decision-" + i, {
          title: blocked ? decision.reason : decision.question,
          choices: [...choices, "Stop session"],
        });
        if (Option.isNone(response) || response.value.choice === "Stop session") return yield* stop("No continuation authorized");
        reply = "Human response to the last pending question: " + JSON.stringify(response.value);
      }
    }
  }));
}));
