import { execFileSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";

const { workflow, step, agent, within, ask, stop, title } = T3;
// Use the server checker, with a fallback for upgrades from the v3 global installer.
const installedChecker = join(process.env.T3CODE_WORKFLOWS || join(homedir(), ".t3", "workflows"), "sdlc-check.mjs");
const checker = existsSync(installedChecker) ? installedChecker : join(homedir(), ".agents", "skills", "sdlc-workflow", "scripts", "sdlc-check.mjs");
const payload = Schema.Struct({
  project: Schema.String,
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

function inspect(project: string, session: string, runId: string, readOnly: boolean) {
  const git = (...args: string[]) => execFileSync("git", ["-C", project, ...args], { encoding: "utf8" }).trim();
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

workflow("sdlc-workflow", { version: 4, payload }, Effect.fn(function* (input, run) {
  if (!isAbsolute(input.project) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.session) || !input.request.trim())
    return yield* stop("Provide an absolute checkout, kebab-case session and nonempty request");
  const project = yield* step("checkout", { returns: Schema.String }, Effect.try(() => realpathSync(resolve(input.project))));
  if (input.agentDir !== undefined && !/^\.[\w-]+$/.test(input.agentDir))
    return yield* stop("Invalid project skill directory");
  const skills = join(input.projectSkills ? project : homedir(), input.agentDir ?? ".agents", "skills");
  yield* title("SDLC " + input.session);
  return yield* within("sdlc-" + project, { limit: 1 }, Effect.gen(function* () {
    let thread;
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
      const answer = yield* agent("gate-" + i, {
        ...(thread ? { thread } : { project, workspace: { type: "root" } }),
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
