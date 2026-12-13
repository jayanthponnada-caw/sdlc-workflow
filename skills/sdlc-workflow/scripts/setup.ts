// Read-only preflight. The coordinator resolves human choices and live session ownership.
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parallelStatus } from "./parallel.mjs";
import { wikiStatus } from "./wiki.mjs";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: {
  driver: { type: "string", default: "auto" }, "t3-host": { type: "boolean" },
  frontend: { type: "boolean" }, parallel: { type: "boolean" }, map: { type: "boolean" },
} });
if (!["auto", "t3", "goal", "bound"].includes(values.driver)) throw Error("Use --driver auto, t3, goal or bound");
function run(tool: string, ...args: string[]) {
  const result = spawnSync(tool, args, { encoding: "utf8", timeout: 12000, windowsHide: true,
    env: { ...process.env, GH_PROMPT_DISABLED: "1", GIT_TERMINAL_PROMPT: "0" } });
  return result.status === 0 ? result.stdout.trim() : undefined;
}
const host = !!(values["t3-host"] || process.env.T3CODE_THREAD_ID);
const warnings: string[] = [];
function driver() {
  if (values.driver === "bound") return "bound";
  if (values.driver === "goal" || (!host && values.driver === "auto")) return "goal";
  if (!host) warnings.push("Outside T3, a workflow runs on the connected T3 server in its own thread. Confirm it has this project and checkout.");
  const dir = process.env.T3CODE_WORKFLOWS || join(homedir(), ".t3", "workflows");
  const list = process.platform === "win32"
    ? run(process.env.ComSpec || "cmd.exe", "/d", "/c", "t3 workflow list --json")
    : run("t3", "workflow", "list", "--json");
  if (existsSync(join(dir, "sdlc-workflow.ts")) && list) {
    try { if (Array.isArray(JSON.parse(list))) return "t3"; } catch { /* unusable response */ }
  }
  if (values.driver === "auto") return "goal";
  warnings.push("Cannot confirm the T3 CLI, enabled server and workflow file. Verify the target server or explicitly choose goal mode.");
  return "unavailable";
}
const selected = driver();
const root = run("git", "rev-parse", "--show-toplevel");
const actions: string[] = [];
function inspect(root: string) {
  const git = (...args: string[]) => run("git","-C",root,...args);
  const has = (p: string) => existsSync(join(root, p));
  const read = (p: string) => has(p) ? readFileSync(join(root, p),"utf8") : "";
  const guides = ["AGENTS.md", "CLAUDE.md"].filter(has);
  const tracker = read("docs/agents/issue-tracker.md");
  const missing = [
    ...(!guides.length ? ["agent instructions"] : []),
    ...["issue-tracker","triage-labels","domain"].filter(name=>!read("docs/agents/"+name+".md").trim()),
    ...(!["GLOSSARY.md","GLOSSARY-MAP.md","CONTEXT.md","CONTEXT-MAP.md"].some(has) ? ["glossary"] : []),
  ];
  if (missing.length) actions.push("Check custom paths, then setup-matt-pocock-skills for unresolved guidance: "+missing.join(", "));
  if (!has("openspec")) actions.push("Initialize OpenSpec after binding the target checkout and checking repository rules.");
  else if (!["openspec", "openspec/changes", "openspec/specs"].every(path =>
    lstatSync(join(root,path), {throwIfNoEntry:false})?.isDirectory()
  )) actions.push("Inspect incomplete or linked OpenSpec paths before spec work. Preserve existing files.");
  const branch = git("symbolic-ref","--short","HEAD");
  if (!branch) actions.push("Bind a named branch before launch.");
  const origin = git("remote","get-url","origin")?.match(/^(?:https:\/\/|git@|ssh:\/\/git@)github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/i)?.[1];
  const usesGitHub = /github issues/i.test(tracker) || values.map;
  let github: string | undefined;
  if (usesGitHub) {
    if (!origin || !tracker.toLowerCase().includes(origin.toLowerCase())) {
      actions.push("Reconcile the GitHub target with tracker guidance before issue work.");
    } else {
      const response = run("gh","repo","view",origin,"--json","nameWithOwner,hasIssuesEnabled,viewerPermission");
      const repo = response && JSON.parse(response);
      if (!repo?.hasIssuesEnabled || repo.nameWithOwner?.toLowerCase() !== origin.toLowerCase())
        actions.push("Verify gh authentication, repository access and Issues for "+origin);
      else github = origin+" ("+repo.viewerPermission+")";
    }
  }
  const paths = ["execution/SESSION.md","evidence/probe.txt"].map(p=>".scratch/sdlc-private-probe/"+p);
  if (!paths.every(path => git("check-ignore","--no-index","-q",path) !== undefined))
    actions.push("Protect session execution and evidence paths from Git before private writes.");
  const tracked = git("ls-files","--",".scratch/*/execution/*",".scratch/*/evidence/*");
  if (tracked) warnings.push("Git already tracks legacy execution or evidence. Check exact paths before resuming or staging.");
  const wiki = wikiStatus(root);
  if (wiki !== "ready") actions.push("Chief of Staff wiki "+wiki+". Check .scratch/wiki/index.md after binding the checkout.");
  const parallel = parallelStatus(root);
  if (values.parallel && !["configured","not-applicable"].includes(parallel.status))
    actions.push("Parallel development "+parallel.status+". Review the repository checklist before provisioning.");
  const product = ["PRODUCT.md",".impeccable/PRODUCT.md"].find(has);
  if (values.frontend) actions.push("Run Impeccable context in the bound UI target. If missing, complete $impeccable init and verify the resolved product path.");
  return { root, branch, guides, github, wiki, parallel, product };
}
const project = root ? inspect(root) : null;
if (!root) actions.push("Run in a Git checkout for repository setup.");
console.log(JSON.stringify({ driver: selected, project, actions, warnings }, null, 2));
if (selected === "unavailable") process.exitCode = 2;
