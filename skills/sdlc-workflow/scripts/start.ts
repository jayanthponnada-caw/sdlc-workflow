import { execFileSync } from "node:child_process";
import { location } from "./scope.mjs";
import { createHash } from "node:crypto";
import { realpathSync, readFileSync } from "node:fs";

const [session, operation, attempt = "1", ...extra] = process.argv.slice(2);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(session ?? "") || !["run", "check"].includes(operation)
    || !/^[1-9]\d*$/.test(attempt) || extra.length) {
  throw Error("Usage: node start.ts <session-slug> run|check [attempt]. Pipe the user request to stdin for run.");
}
const project = realpathSync(process.cwd());
const request = operation === "run" ? readFileSync(0, "utf8").trim() : "Read-only readiness check";
if (!request) throw Error("Missing request");
const id = createHash("sha256").update(project).digest("hex").slice(0, 16);
const key = ["sdlc", id, session, operation, attempt].join("-");
const scope = location();
const body = { project, session, request, checkOnly: operation === "check",
  agentDir: scope.agent, projectSkills: !!scope.project };
const json = JSON.stringify(body);
if (process.platform === "win32") {
  // t3.cmd passes its arguments through cmd. Only emit fixed JSON syntax and safe characters.
  const encode = (value: string) => value.replace(/[^a-z0-9_:.,/-]/gi,
    c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  const quoted = JSON.stringify(body, (_, value) => typeof value === "string" ? encode(value) : value)
    .replaceAll("\\\\u", "\\u").replaceAll('"', '\\"');
  if (quoted.length > 7000) throw Error("Use a shorter brief with a reference to the bound record");
  execFileSync(process.env.ComSpec ?? "cmd.exe", ["/d", "/v:off", "/c", "t3", "workflow", "start",
    "sdlc-workflow", "--key", key, "--input", quoted, "--json"], { windowsVerbatimArguments: true, stdio: "inherit" });
} else {
  execFileSync("t3", ["workflow", "start", "sdlc-workflow", "--key", key, "--input", json, "--json"], { stdio: "inherit" });
}
