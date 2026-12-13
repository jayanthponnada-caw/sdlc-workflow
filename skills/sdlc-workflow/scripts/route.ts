import { accessSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const [phase, scope = "main", requested, ...extra] = process.argv.slice(2);
if (!/^[0-5]$/.test(phase ?? "") || !["main", "milestone"].includes(scope)
    || (requested !== undefined && !["lite", "full"].includes(requested)) || extra.length) {
  throw Error("Usage: node route.ts <0-5> [main|milestone] [lite|full]");
}
const dir = new URL("../", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, dir), "utf8").split(/\r?\n/);
const gate = read("SKILL.md").find(line => line.startsWith("| " + phase + " "));
const section = gate?.match(/\]\((references\/phases\/[\w-]+\.md)\)/)?.[1];
if (!section) throw Error("Missing phase reference");
const file = fileURLToPath(new URL(section, dir));
accessSync(file);
console.log(file);
const nested = scope === "milestone" || phase === "3";
const mode = nested ? "lite" : requested;
if (phase === "4" && !mode) {
  throw Error("Resolve the main Phase 4 choice from SESSION-PREFERENCES before routing. Supply lite or full.");
}
if (nested || (phase === "4" && mode === "lite")) {
  console.log("Lite only. Reuse valid proof. No broad, stress or duplicate runs. See references/verification.md#lite.");
}
const row = phase === "4" ? (nested ? "milestone phase 4" : "main " + mode + " phase 4")
  : phase === "5" ? "milestone or main phase 5" : "phase " + phase;
const route = read("references/skill-routing.md").find(line => line.split("|")[1]?.trim().toLowerCase() === row);
if (!route) throw Error("Missing skill routing row for " + row);
const [, , required, conditional] = route.split("|").map(cell => cell.trim());
console.log("Required", required);
console.log("Conditional", conditional);
console.log("Resolve relative links from", fileURLToPath(new URL("references/", dir)));
