#!/usr/bin/env node
// Read-only mechanical preflight; consent and review quality remain human judgments.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, posix, relative, resolve, sep, win32 } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tupleKeys = ['repoRoot', 'branch', 'sessionRoot', 'milestoneId', 'issuePath', 'changeId', 'fixedPoint', 'mainPhase', 'activeGate'];
const phases = ['orient', 'plan', 'review-plan', 'deliver', 'verify', 'consolidate'];
const kinds = ['preference', 'request', 'exception', 'feedback'];
const moments = ['always', 'bind', 'dispatch', 'handoff', 'task-group', 'checkpoint', 'milestone', ...phases.map((_, i) => `phase-${i}`), 'close'];
const placeholder = /<[^>]*>|\{\{/;
const isAbsolute = path => posix.isAbsolute(path) || win32.isAbsolute(path);
const mojibake = /\ufffd|\u00e2\u20ac|[\u00c3\u00c2][\u0080-\u00ff]/;
const findings = [];
const warnings = [];
const deferred = [];
const externalMissing = [];
const withoutComments = (text) => text.replace(/<!--[\s\S]*?-->/g, '');
const withoutFences = (text) => text.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\s*$/gm, '');
const unquote = (text) => text.trim().replace(/^`(.*)`$/, '$1');
const words = (text) => text.trim().split(/\s+/).filter(Boolean).length;
const hasToken = (text, token) => (text?.match(/[\w-]+(?:\.[\w-]+)*/g) ?? []).includes(token);

function section(text, heading) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line === `## ${heading}`);
  if (start < 0) return '';
  const end = lines.findIndex((line, index) => index > start && /^## /.test(line));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n');
}

function fields(text) {
  return Object.fromEntries([...text.matchAll(/^- ([A-Za-z][A-Za-z ]*):[\t ]*(.*)$/gm)]
    .map(([, key, value]) => [key, unquote(value)]));
}

function parseRegister(text, errors) {
  const source = withoutComments(text).split(/^## Legacy entries\s*$/m)[0];
  const entries = [];
  for (const match of source.matchAll(/^### (SP-[^\s]*)([^\n]*)\n([\s\S]*?)(?=^#{1,3} |$(?![\s\S]))/gm)) {
    const [, id, heading, body] = match;
    const header = heading.match(/^ \u00b7 (\d{4}-\d{2}-\d{2}) \u00b7 (\w+) \u00b7 Applies: (.+)$/);
    const entry = { id, ...fields(body) };
    if (!header) errors.push(`${id}: invalid entry heading`);
    entry.kind = header?.[2];
    entry.applies = header?.[3].split(',').map((s) => s.trim()) ?? [];
    if (!/^SP-\d+$/.test(id) || !kinds.includes(entry.kind)) errors.push(`${id}: invalid ID or kind`);
    if (!entry.applies.length || entry.applies.some((s) => !moments.includes(s))) errors.push(`${id}: invalid Applies`);
    for (const part of (entry.Scope ?? '').split(/ \u00b7 /)) {
      const meta = part.match(/^(Expires|Origin|Status): (.+)$/);
      if (meta) entry[meta[1]] = meta[2].trim();
    }
    entry.Scope = entry.Scope?.split(/ \u00b7 /)[0];
    for (const key of ['Words', 'Effect', 'Scope', 'Expires', 'Origin', 'Status']) {
      if (!entry[key] || placeholder.test(entry[key])) errors.push(`${id}: missing or placeholder ${key}`);
    }
    if (entry.kind === 'exception' && !entry.Overrides) errors.push(`${id}: exception missing Overrides`);
    entries.push(entry);
  }
  let previous = -1;
  const ids = new Set();
  for (const entry of entries) {
    const number = Number(entry.id.slice(3));
    if (ids.has(entry.id) || number <= previous) errors.push(`${entry.id}: IDs must be unique and increasing`);
    ids.add(entry.id);
    previous = number;
  }
  for (const entry of entries) {
    if (entry.Supersedes && (!ids.has(entry.Supersedes) || Number(entry.Supersedes.slice(3)) >= Number(entry.id.slice(3)))) {
      errors.push(`${entry.id}: Supersedes must name an existing earlier ID`);
    }
    const successor = entry.Status?.match(/^superseded by (SP-\d+)$/)?.[1];
    // The old entry points forward; the new entry's Supersedes points back.
    if (successor && !entries.some((e) => e.id === successor && e.Supersedes === entry.id)) {
      errors.push(`${entry.id}: superseded by must name its existing replacement`);
    }
  }
  const policyId = source.match(/^Verification policy: (SP-\d+)\s*$/m)?.[1];
  const policy = entries.find((entry) => entry.id === policyId);
  if (!policy || policy.Scope !== 'session' || policy.Status !== 'active') errors.push('Verification policy must name an active session-scope entry');
  return { entries, policyId };
}

function effective(entry, context) {
  if (entry.Status !== 'active') return false;
  if (/^\d{4}-\d{2}-\d{2}$/.test(entry.Expires) && entry.Expires < context.today) return false;
  return entry.Scope === 'session' || entry.Scope === `milestone ${context.milestoneId}`
    || entry.Scope === `phase ${context.mainPhase}` || (context.taskId && entry.Scope === `task ${context.taskId}`);
}

function effectivePolicy(register, context) {
  let policy = register.entries.find((e) => e.id === register.policyId && effective(e, context));
  for (const entry of register.entries) {
    if (policy && entry.kind === 'exception' && effective(entry, context)
      && (hasToken(entry.Overrides, policy.id) || /(?:^|[\s/])(?:4-)?verify\.md#[\w-]+\)?[\t ]+(?:verification[- ]policy|default full gate)\b/i.test(entry.Overrides ?? ''))) policy = entry;
  }
  return policy;
}

function parseTuple(text, errors) {
  const state = fields(text);
  for (const key of tupleKeys) {
    if (!state[key] || placeholder.test(state[key])) errors.push(`tuple: missing or placeholder ${key}`);
  }
  for (const key of ['repoRoot', 'sessionRoot', 'issuePath']) {
    if (state[key] && !placeholder.test(state[key]) && !isAbsolute(state[key])) errors.push(`tuple: ${key} must be absolute`);
  }
  return state;
}

function planAgreement(plan, state, errors) {
  const gate = state.activeGate?.match(/^(main|M\d+) Phase ([0-5])(?: recheck)?$/);
  if (!gate || (gate[1] === 'main' ? Number(gate[2]) > Number(state.mainPhase) : Number(state.mainPhase) < 3))
    errors.push('activeGate is invalid or ahead of mainPhase');
  if (plan === null) return;
  const change = plan.match(/^Current OpenSpec change: (.+)$/m)?.[1];
  if (change && unquote(change) !== state.changeId) errors.push('PLAN changeId disagrees with session');
  const phaseText = plan.match(/^Current main phase: (.+)$/m)?.[1] ?? '';
  const phase = /^complete$/i.test(phaseText) ? '5' : phaseText.match(/^(?:Phase )?([0-5])\b/i)?.[1];
  const milestone = unquote(plan.match(/^Current milestone: (.+)$/m)?.[1] ?? '');
  if (phase !== state.mainPhase) errors.push(`PLAN mainPhase ${phase ?? 'missing'} disagrees with ${state.mainPhase}`);
  if (milestone !== state.milestoneId) errors.push(`PLAN milestoneId ${milestone || 'missing'} disagrees with ${state.milestoneId}`);
}

function logRecords(log) {
  return [...log.matchAll(/^- \d{4}-\d{2}-\d{2} (.*(?:\n  - .*)*)/gm)].map(match => match[1]);
}

function gatePassed(line, prefix) {
  return line?.startsWith(prefix) && /^passed(?:;|\n|$)/.test(line.slice(prefix.length));
}

function completedMilestones(plan, log, activeChange, reportExists, errors, notes) {
  const records = logRecords(log);
  const adoption = records.findIndex((record) => /Process:.*\badopted\b/i.test(record));
  for (const match of plan.matchAll(/^- \*\*(M\d+)[^\n]*\n[\s\S]*?(?=^- \*\*M\d+|^## |$(?![\s\S]))/gm)) {
    const block = match[0];
    const id = match[1];
    if (!/`complete`/.test(block.split('\n')[0])) continue;
    const namesMilestone = (record) => new RegExp(`\\b${id}\\b`).test(record);
    const prospective = records.slice(adoption + 1).some((record) => record.split('\n').some((line) =>
      namesMilestone(line) || (/\bGate:/.test(line) && !/\bM\d+\b|Gate:\s*main\b/i.test(line))));
    const legacy = adoption >= 0 && !prospective;
    const prefix = 'Gate: ' + id + ' ';
    const lastGate = records.findLast(record => record.startsWith(prefix));
    // Preserve older milestones without structured receipts, never an explicit failure.
    if ((!legacy || lastGate) && !gatePassed(lastGate, prefix + 'Phase 5 '))
      errors.push(id + ': missing a current milestone Phase 5 pass');
    if (legacy) continue;
    const change = unquote(block.match(/OpenSpec ID: (.+)/)?.[1] ?? '');
    if (!/^(?:none|not-created|[a-z0-9][a-z0-9-]*)$/.test(change) || change === 'archive') {
      errors.push(`${id}: invalid OpenSpec ID`);
    } else if (!['none', 'not-created'].includes(change) && activeChange(change)) {
      errors.push(`${id}: complete but ${change} is still active`);
    }
    const scoped = records.filter(namesMilestone);
    if (!scoped.some((line) => (line.includes('openspec/changes/archive/') && line.includes(change)) || /no[- ]change(?: applied)?(?: reason)?\s*[:;-]\s*\S|reason.*no[- ]change/i.test(line))) {
      errors.push(`${id}: missing archive path or recorded no-change reason in Log`);
    }
    const route = scoped.flatMap((record) => record.split('\n')).find((line) => /Route:.*Architecture and Simplicity/.test(line) && /; report\s+\S/.test(line));
    if (!route) errors.push(`${id}: missing Architecture and Simplicity Route with report`);
    else {
      const report = unquote(route.split(/; report\s+/)[1].trim().replace(/^"(.*)"$/, '$1'));
      if (!reportExists(report)) notes.push(`${id}: disposable report missing: ${report}`);
    }
  }
}

function tableRows(text, name) {
  return section(text, name).split('\n').filter((line) => line.startsWith('|')
    && !/^\|[\s:|\-]+\|$/.test(line) && !/^\| (ID|Skill) \|/.test(line));
}

function canonicalPath(path, base) {
  let current = resolve(base, path.replace(/\\/g, '/'));
  const suffix = [];
  while (!existsSync(current) && dirname(current) !== current) {
    suffix.unshift(current.slice(dirname(current).length + (dirname(current).endsWith(sep) ? 0 : 1)));
    current = dirname(current);
  }
  current = resolve(existsSync(current) ? realpathSync(current) : current, ...suffix);
  return process.platform === 'win32' ? current.toLowerCase() : current;
}

function ownedPaths(state) {
  return [state.issuePath, join(state.sessionRoot, 'map.md'),
    ...['VISION', 'PLAN', 'GOAL', 'SESSION-PREFERENCES', 'DELEGATION'].map((name) => join(state.sessionRoot, 'execution', `${name}.md`)),
    join(state.sessionRoot, 'evidence', state.milestoneId, 'verification.md'),
    join(state.sessionRoot, 'evidence', 'session', 'verification.md')];
}

// Only main Phase 4 can authorize a full run. Legacy registers used "Targeted".
function verificationMode(state, policy, scoped) {
  if (state.mainPhase === '3') return 'lite';
  if (!policy || !scoped) return 'confirm';
  if (!/^main phase[ -]*4\b/i.test(state.activeGate ?? '')) return state.mainPhase === '4' ? 'lite' : 'scoped';
  if (!['4', '5'].includes(state.mainPhase)) return 'scoped';
  if (/^(lite|light|targeted)\b/i.test(policy.Effect ?? '') || scoped.id !== policy.id) return 'lite';
  return policy.Origin !== 'default' && /^full\b/i.test(policy.Effect ?? '') ? 'full' : 'confirm';
}

function checkBriefText(text, register, errors, canonicalize, extraOwned = [], today) {
  const state = parseTuple(section(text, 'Tuple'), errors);
  const ids = new Set(register.entries.map((entry) => entry.id));
  const policy = text.match(/^- Verification policy: (SP-\d+)\b/m)?.[1];
  if (!ids.has(policy)) errors.push('brief: Verification policy SP-ID missing from register');
  const task = fields(section(text, 'Task'));
  const taskIds = register.entries.map((entry) => entry.Scope?.match(/^task (.+)$/)?.[1]).filter(Boolean);
  const taskId = taskIds.find((id) => [task.Question, task.Serves].some((value) =>
    hasToken(value, id)));
  const expectedPolicy = effectivePolicy(register, { ...state, taskId, today });
  if (!expectedPolicy || expectedPolicy.id !== policy) errors.push('brief: Verification policy is not effective for this scope');
  for (const [, id] of section(text, 'Session rules').matchAll(/\b(SP-\d+)\b/g)) {
    if (!ids.has(id)) errors.push(`brief: Session rules ${id} missing from register`);
  }
  const phase = state.activeGate?.match(/phase[ -]*([0-5])/i)?.[1] ?? state.mainPhase;
  const rule = section(text, 'Tuple').match(/^- Verification policy: (.*)$/m)?.[1] ?? '';
  const declared = rule.match(/^SP-\d+ [—-] (lite|full|scoped)\b/i)?.[1].toLowerCase();
  const base = register.entries.find(e => e.id === register.policyId);
  const mode = verificationMode(state, base, expectedPolicy);
  const reads = section(text, 'Read first');
  const invalidFull = declared === 'full' && mode !== 'full';
  if (invalidFull || placeholder.test(rule) || (/references[\\/]phases[\\/]/.test(reads) &&
      (!declared || mode === 'confirm' || (mode === 'lite' && declared !== 'lite')))) {
    const reason = invalidFull ? 'full verification requires an explicit Full main Phase 4 policy' : 'invalid verification mode';
    const fix = mode === 'confirm' ? 'Resolve the policy before dispatch'
      : `Use "- Verification policy: ${expectedPolicy?.id ?? 'SP-NN'} — ${mode}: ..." with the actual limits`;
    errors.push(`brief: ${reason}. ${fix}.`);
  }
  if (!new RegExp(`references[\\\\/](?:phases[\\\\/]${phase}-)?${phases[Number(phase)]}\\.md`).test(reads)) errors.push('brief: Read first must include current phase reference');
  const reread = text.match(/^Coordinator reread: (.+)$/m)?.[1] ?? '';
  if (!reread.includes('coordination.md') || !reread.includes('skill-routing.md')) errors.push('brief: Coordinator reread is incomplete');
  for (const [name, value] of [...['Task', 'Read first', 'Write allowlist', 'Proof'].map((name) => [name, section(text, name)]), ['Coordinator reread', reread]]) {
    if (placeholder.test(value)) errors.push(`brief: unfilled placeholder in ${name}. Replace angle brackets and {{ tokens with concrete values.`);
  }
  const candidate = section(text, 'Task').match(/^- Candidate: (.*)$/m)?.[1];
  if (/phase[ -]*4/i.test(state.activeGate ?? '') && (!candidate || /^none\b/i.test(candidate) || placeholder.test(candidate))) errors.push('brief: Phase 4 requires Candidate');
  const allowlist = section(text, 'Write allowlist').split('\n').filter((line) => /^- /.test(line)).map((line) => unquote(line.slice(2)));
  if (!allowlist.length) errors.push('brief: missing Write allowlist (use none for read-only)');
  if (!tupleKeys.every((key) => state[key] && !placeholder.test(state[key]))) return;
  const owned = [...ownedPaths(state), ...extraOwned].map((path) => canonicalize(path, state.repoRoot));
  for (const path of allowlist.filter((path) => path !== 'none')) {
    if (placeholder.test(path) || /[*?]/.test(path)) { errors.push(`brief: allowlist requires exact paths, one per line. Replace ${path} with files or "- none".`); continue; }
    const canonical = canonicalize(path, state.repoRoot);
    const sessionEvidence = canonicalize(join(state.sessionRoot, 'evidence'), state.repoRoot).replace(/\\/g, '/');
    const normalized = canonical.replace(/\\/g, '/');
    const futureLedger = normalized.startsWith(`${sessionEvidence}/`) && /^[^/]+(?:\/verification\.md)?$/.test(normalized.slice(sessionEvidence.length + 1));
    if (futureLedger || owned.some((record) => record === canonical || record.startsWith(`${canonical.replace(/[\\/]$/, '')}/`) || record.startsWith(`${canonical.replace(/[\\/]$/, '')}\\`))) {
      errors.push(`brief: allowlist equals or encloses coordinator record: ${path}`);
    }
  }
}

function slugs(text) {
  const used = new Set();
  for (const [, heading] of withoutFences(text).matchAll(/^#{1,6} (.+?)\s*#*\s*$/gm)) {
    const base = heading.replace(/<[^>]*>/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim().toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replace(/ /g, '-');
    let slug = base;
    for (let n = 1; used.has(slug); n += 1) slug = `${base}-${n}`;
    used.add(slug);
  }
  return used;
}

function links(text, template = false) {
  return [...withoutFences(text).matchAll(/\[[^\]]*\]\(([^\n]*?)\)/g)].map(([, raw]) => {
    const target = raw.trim().replace(/^<([^>]+)>$/, '$1').replace(/\s+["'][^"']*["']$/, '');
    const runtimeRelative = /^(?:\.{1,2}\/)*(?:(?:issues|execution|evidence)\/|(?:map|VISION|PLAN|GOAL|SESSION-PREFERENCES|DELEGATION)\.md(?:#|$))/.test(target);
    return { target, deferred: template && !/^[a-z][a-z0-9+.-]*:/i.test(target) && (placeholder.test(target) || runtimeRelative) };
  });
}

function encodingErrors(text) {
  return [text.startsWith('\ufeff') && 'BOM', text.includes('\r') && 'CR', mojibake.test(text) && 'mojibake/U+FFFD'].filter(Boolean);
}

function walk(directory, seen = new Set()) {
  const real = realpathSync(directory);
  if (seen.has(real)) return [];
  seen.add(real);
  return readdirSync(directory).sort().flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return walk(path, seen);
    const target = realpathSync(path);
    if (seen.has(target)) return [];
    seen.add(target);
    return [path];
  });
}

function readText(path) { return existsSync(path) ? readFileSync(path, 'utf8') : ''; }

function checkSkill() {
  let prose = 0;
  let total = 0;
  for (const file of walk(skillDir)) {
    const text = readText(file);
    const name = relative(skillDir, file).replace(/\\/g, '/');
    const count = words(text);
    const lineCount = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
    process.stdout.write(`${name}: Node count ${count} words, ${lineCount} lines\n`);
    total += count;
    if (name === 'SKILL.md' || /^references\/.*\.md$/.test(name)) prose += count;
    for (const error of encodingErrors(text)) findings.push(`${name}: ${error}`);
    if (!file.endsWith('.md')) continue;
    for (const link of links(text, name.startsWith('templates/'))) {
      const label = `${name}: ${link.target}`;
      if (link.deferred) { deferred.push(label); continue; }
      if (/^[a-z][a-z0-9+.-]*:/i.test(link.target)) continue;
      const [path, anchor] = link.target.split('#').map(decodeURIComponent);
      const target = path ? resolve(dirname(file), path) : file;
      if (!existsSync(target)) {
        if (/^(?:\.\.\/)+[^/]+\/SKILL\.md$/.test(path)) externalMissing.push(label);
        else findings.push(`link missing: ${label}`);
      } else if (anchor && target.endsWith('.md') && !slugs(readText(target)).has(anchor)) findings.push(`anchor missing: ${label}`);
    }
  }
  process.stdout.write(`Prose total (Node count): ${prose}\nAll-files total (Node count): ${total}\nInternal failures: ${findings.length}\n`);
  for (const [name, items] of [['Deferred', deferred], ['External-missing warnings', externalMissing]]) {
    process.stdout.write(`${name}: ${items.length}\n${items.map((s) => `  ${s}\n`).join('')}`);
  }
}

function checkHandoff(state, records, gates, prompt) {
  const goal = prompt.trim().replaceAll('\r\n', '\n');
  const hash = goal && createHash('sha256').update(goal).digest('hex');
  if (Number(state.mainPhase) >= 2 && state.Mode?.startsWith('Autonomous ')) {
    // A confirmed transfer changes the owner, never the original handoff deadline.
    const owner = line => {
      if (line === `Goal: native active ${hash}` || line === `Goal: file only ${hash}; host lacks native goal tools`) return 'goal';
      const run = line?.match(/^Goal: workflow (\S+) ([a-f0-9]{64})$/);
      if (run && run[2] === hash && !['goal', 'released'].includes(run[1])) return run[1];
    };
    const isGoal = line => line.startsWith('Goal: ');
    if (!owner(records.slice(gates[1].index + 1, gates[2]?.index).findLast(isGoal)))
      findings.push('confirm the handoff after Phase 1 and before accepting Phase 2');
    if (!state.Driver || owner(records.findLast(isGoal)) !== state.Driver)
      findings.push('confirm the current driver against GOAL.md');
    // Match the GOAL template slots without treating ordinary comparisons as markup.
    const unfilled = ['initiative objective', 'observable stopping condition', 'main-session',
      'absolute repository root', 'branch', 'commit or comparison point', 'resolved sdlc-workflow',
      'command, report, or observable acceptance evidence', 'session-specific external blocker or approval condition']
      .some(slot => goal.includes('<' + slot + '>'));
    if (!goal || unfilled || goal.split('\n').length >= 150)
      findings.push('handoff requires a filled execution/GOAL.md under 150 lines');
  }
  return hash || undefined;
}

function mainGates(records, count, errors) {
  let previous = -1;
  return phases.slice(0, count).map((_, phase) => {
    const prefix = `Gate: main Phase ${phase} `;
    const index = records.findLastIndex(line => line.startsWith(prefix));
    const receipt = records[index]?.slice(prefix.length) ?? '';
    const details = fields(receipt.replace(/^  - /gm, '- '));
    const report = details.Report?.match(/^launched (.+\.html)$/)?.[1];
    if (index <= previous || !gatePassed(records[index], prefix))
      errors.push(`main Phase ${phase} needs a current pass after its prerequisites`);
    else if (!report || !isAbsolute(report) || placeholder.test(report))
      errors.push(`main Phase ${phase} needs a report launch receipt`);
    previous = Math.max(previous, index);
    return { index, ...details };
  });
}

function checkVerification(session, receipt, register, policy, today) {
  const context = { mainPhase: '4', milestoneId: 'session', activeGate: 'main Phase 4', today };
  const scoped = effectivePolicy(register, context);
  const mode = verificationMode(context, policy, scoped);
  const proof = receipt.Verification?.match(/^(Lite|Full) (SP-\d+); targets met; proof ((?:session|M\d+):\d+(?: (?:session|M\d+):\d+)*)$/);
  if (!proof || proof[1].toLowerCase() !== mode || proof[2] !== scoped?.id) {
    findings.push('main Phase 4 needs the effective policy, targets met and ledger proof');
    return;
  }
  const refs = proof[3].split(' ');
  if (mode === 'full' && !refs.some(ref => ref.startsWith('session:')))
    findings.push('Full requires main Phase 4 proof in the session ledger');
  // An outstanding target stays unmet even if the receipt cites only other checks.
  const evidence = join(session, 'evidence');
  const milestones = existsSync(evidence) ? readdirSync(evidence).filter(id => /^M\d+$/.test(id)) : [];
  for (const id of new Set(['session', ...milestones, ...refs.map(ref => ref.split(':')[0])])) {
    const rows = readText(join(session, 'evidence', id, 'verification.md')).split(/\r?\n/);
    if (rows.some(row => /\|\s*Unmet\s*\|\s*$/i.test(row))) findings.push(`${id} has unmet acceptance targets`);
    for (const ref of refs.filter(value => value.startsWith(id + ':'))) {
      const row = rows[Number(ref.split(':')[1]) - 1] ?? '';
      const cells = row.trim().split(/(?<!\\)\|/).slice(1, -1).map(value => value.trim());
      if (cells.length !== 9 || cells.some(value => !value) || cells[6] !== '0' || cells[8] !== 'Valid' ||
          (id === 'session' && !/^(?:(?:main )?(?:phase|full|lite) )?4\b/i.test(cells[2])))
        findings.push(`${ref} needs a valid passing verification row`);
    }
  }
}

function checkCheckpoint(state, records, receipt) {
  const policy = state['Checkpoint policy']?.match(/^(push|ask) → ([^\s;]+\/[^\s;]+); selected .+/);
  const sha = receipt.Checkpoint;
  if (!policy || !/^[a-f0-9]{40}(?:[a-f0-9]{24})?$/.test(sha) || !state.repoRoot || relative(state.repoRoot, process.cwd())) {
    findings.push('verify the checkpoint policy, revision and bound checkout');
    return;
  }
  const [, permission, target] = policy;
  if (permission === 'ask') {
    const commit = records.findLastIndex(line => /^Human: (approve|decline) commit /.test(line));
    const push = records.findLastIndex(line => /^Human: (approve|decline) push /.test(line));
    const unchanged = sha === state.fixedPoint && commit < 0 && push < 0;
    // One push can publish multiple local commits. Each needs its own prior grant.
    const grant = 'Human: approve commit on ' + state.branch + '; ';
    const approvals = new Set(records.slice(0, push).filter(line => line.startsWith(grant)));
    const count = /^[a-f0-9]{7,64}$/.test(state.fixedPoint) &&
      git(['rev-list', '--first-parent', '--count', state.fixedPoint + '..' + sha], true)?.toString().trim();
    const reused = records.slice(commit + 1, push).some(line => {
      const prior = line.match(/^Human: (?:approve|decline) push (\S+)/);
      return prior && prior[1] !== sha;
    });
    if (!unchanged && (!count || Number(count) > approvals.size || reused || commit >= push || push >= receipt.index ||
        !records[commit]?.startsWith(grant) ||
        !records[push]?.startsWith(`Human: approve push ${sha} to ${target}; `)))
      findings.push('missing commit or push approval for this checkpoint');
  }
  // Inspect only the invoking checkout and its local tracking ref. Never fetch or update the index.
  const status = git(['--no-optional-locks', 'status', '--porcelain=v2', '--branch', '--untracked-files=normal',
    '--ignore-submodules=none'], true)?.toString().trimEnd().split(/\r?\n/);
  const tracked = git(['show-ref', '--verify', '--hash', 'refs/remotes/' + target], true)?.toString().trim();
  if (!status?.includes('# branch.head ' + state.branch) || !status.includes('# branch.oid ' + sha) ||
      status.some(line => !line.startsWith('# ')) || tracked !== sha)
    findings.push(`checkpoint must match clean HEAD on ${state.branch} and ${target}`);
}

function checkSession(session) {
  const record = join(session, 'execution', 'SESSION.md');
  if (!existsSync(session)) { findings.push(`missing session: ${session}`); return; }
  const exec = (name) => join(session, 'execution', name);
  for (const name of ['SESSION-PREFERENCES.md', 'DELEGATION.md']) if (!existsSync(exec(name))) findings.push(`missing execution/${name}`);
  const register = parseRegister(readText(exec('SESSION-PREFERENCES.md')), findings);
  const issues = existsSync(join(session, 'issues')) ? readdirSync(join(session, 'issues')).filter((name) => name.endsWith('.md')) : [];
  const primaries = [record, ...issues.map((name) => join(session, 'issues', name))].filter(existsSync).filter((path) => /^## Current state\s*$/m.test(readText(path)));
  if (primaries.length !== 1) { findings.push(`expected one primary issue with Current state; found ${primaries.length}`); return; }
  const issue = readText(primaries[0]);
  const state = parseTuple(section(issue, 'Current state'), findings);
  const status = state.Mode?.match(/^(?:Autonomous|Guided|Pairing) · State: ([a-z-]+)$/)?.[1];
  if (!/^[0-5]$/.test(state.mainPhase)) findings.push('invalid mainPhase');
  const log = section(withoutFences(withoutComments(issue)), 'Log');
  const records = logRecords(log);
  const closing = status === 'complete';
  const gates = mainGates(records, closing ? 6 : Number(state.mainPhase), findings);
  const goalHash = checkHandoff(state, records, gates, readText(exec('GOAL.md')));
  if (!['running', 'awaiting-human', 'blocked', 'paused', 'complete'].includes(status)) findings.push('missing or invalid Mode and State. Use one line, e.g. "- Mode: Guided · State: running"');
  if (primaries[0] === record) {
    if (!state.Driver || placeholder.test(state.Driver)) findings.push('missing driver');
    if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/[1-9]\d*$/.test(state.Tracker ?? '')) findings.push('Use a plain GitHub issue URL, e.g. "- Tracker: https://github.com/owner/repo/issues/1". Put the map on the Links line.');
    if (resolve(state.sessionRoot ?? '') !== session || resolve(state.issuePath ?? '') !== primaries[0]) findings.push('record belongs to another session');
  }
  const policy = register.entries.find((entry) => entry.id === register.policyId);
  const today = new Date().toISOString().slice(0, 10);
  if (gates[4] !== undefined) checkVerification(session, gates[4], register, policy, today);
  if (policy && !effective(policy, { ...state, today })) findings.push('Verification policy is expired or outside current scope');
  const plan = existsSync(exec('PLAN.md')) ? readText(exec('PLAN.md')) : null;
  planAgreement(plan, state, findings);
  if (Number(state.mainPhase) > 0 && (!plan?.trim() || !readText(exec('VISION.md')).trim()))
    findings.push('PLAN and VISION are required after Phase 0');
  if (plan !== null) {
    if (primaries[0] !== record && !existsSync(join(session, 'map.md'))) findings.push('missing legacy map.md');
    completedMilestones(plan, log, (change) => Boolean(state.repoRoot) && existsSync(join(state.repoRoot, 'openspec', 'changes', change)),
      (report) => existsSync(resolve(session, report)), findings, warnings);
  }
  if (closing) {
    if (state.mainPhase !== '5' || state.activeGate !== 'main Phase 5' || state.milestoneId !== 'session' ||
        state.changeId !== 'none' || state.Driver === 'released')
      findings.push('completion requires an owned main Phase 5 with no active change or recheck');
    if (tableRows(readText(exec('DELEGATION.md')), 'Live helpers').length) findings.push('complete session has Live helpers rows');
    if (state['Open blockers and dispositions'] !== 'none') findings.push('resolve open blockers before completion');
    const progress = section(plan ?? '', 'Session progress');
    if (!/^Current main phase: complete$/m.test(plan ?? '') ||
        phases.some((_, n) => !new RegExp(`^- \\[x\\] Phase ${n}\\b`, 'm').test(progress)) ||
        /^- \*\*M\d+.*`(?:active|queued)`/m.test(plan ?? ''))
      findings.push('PLAN needs complete phase and milestone progress');
    checkCheckpoint(state, records, gates[5]);
  }
  const scoped = effectivePolicy(register, { ...state, today });
  const verification = verificationMode(state, policy, scoped);
  if (verification === 'confirm') findings.push('Resolve the main Phase 4 verification choice');
  return { branch: state.branch, repoRoot: state.repoRoot, sessionRoot: state.sessionRoot, verification,
    driver: state.Driver, gate: state.activeGate, goalHash, ready: findings.length === 0, findings,
    state: closing && findings.length ? 'blocked' : status, declaredState: status };
}

function checkBrief(path) {
  if (!existsSync(path)) { findings.push(`missing brief: ${path}`); return; }
  const text = readText(path);
  const preliminary = fields(section(text, 'Tuple'));
  const registerPath = preliminary.sessionRoot && !placeholder.test(preliminary.sessionRoot) ? join(preliminary.sessionRoot, 'execution', 'SESSION-PREFERENCES.md') : '';
  const register = parseRegister(readText(registerPath), findings);
  const evidence = preliminary.sessionRoot && !placeholder.test(preliminary.sessionRoot) ? join(preliminary.sessionRoot, 'evidence') : '';
  const ledgers = evidence && existsSync(evidence) ? walk(evidence).filter((file) => file.endsWith(`${sep}verification.md`)) : [];
  checkBriefText(text, register, findings, canonicalPath, ledgers, new Date().toISOString().slice(0, 10));
}

function git(args, optional = false) {
  const result = spawnSync('git', args, { maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
  if (result.error || result.status !== 0) {
    if (optional) return null;
    throw new Error(`git ${args[0]}: ${result.error?.message ?? result.stderr?.toString('utf8')}`);
  }
  return result.stdout;
}

function lineEndings(text) {
  const lf = (text.match(/\n/g) ?? []).length;
  const crlf = (text.match(/\r\n/g) ?? []).length;
  return !lf ? 'none' : !crlf ? 'LF' : crlf === lf ? 'CRLF' : 'mixed';
}

function checkStaged(allowed) {
  const parts = git(['diff', '--cached', '--name-status', '--no-renames', '-z']).toString('utf8').split('\0').filter(Boolean);
  for (let i = 0; i < parts.length; i += 2) {
    const [status, path] = [parts[i], parts[i + 1]];
    if (status === 'D') continue;
    if (/^\.scratch\/[^/]+\/(execution|evidence)\//.test(path)) findings.push(path + ': private session data staged');
    const size = Number(git(['cat-file', '-s', `:${path}`]).toString('utf8'));
    if (size > 100000 && !allowed.has(path)) findings.push(`${path}: ${size} staged bytes exceeds 100000; needs named disposition`);
    const staged = git(['show', `:${path}`]);
    if (staged.includes(0)) continue;
    const head = status === 'A' ? null : git(['show', `HEAD:${path}`], true);
    if (head && !head.includes(0) && lineEndings(head.toString('utf8')) !== lineEndings(staged.toString('utf8'))) findings.push(`${path}: text line-ending style differs from HEAD`);
    const diff = git(['diff', '--cached', '--no-ext-diff', '--no-textconv', '--no-color', '--unified=0', '--', path]).toString('utf8');
    for (const line of diff.split('\n').filter((line) => line.startsWith('+') && !line.startsWith('+++ '))) {
      if (mojibake.test(line)) findings.push(`${path}: added line has mojibake/U+FFFD`);
      if (!path.startsWith('.scratch/') && /(?:^|\/)(?:__tests__|e2e)\/|\.(?:test|spec)\.[^/]+$/.test(path) && line.includes('.scratch/')) warnings.push(`${path}: added test line mentions .scratch/; disposition required`);
    }
  }
}

function selfTest() {
  let count = 0;
  const test = (name, run) => { run(); count += 1; process.stdout.write(`PASS ${name}\n`); };
  const entry = (id, kind = 'preference', scope = 'session', extra = '') => `### ${id} \u00b7 2026-11-11 \u00b7 ${kind} \u00b7 Applies: dispatch, phase-4\n- Words: chosen\n- Effect: tests\n- Scope: ${scope} \u00b7 Expires: session end \u00b7 Origin: human \u00b7 Status: active\n${extra}\n`;
  const registerText = `Verification policy: SP-01\n${entry('SP-01')}`;
  const parse = (text) => { const errors = []; const result = parseRegister(text, errors); return { result, errors }; };
  const state = { repoRoot: '/repo', branch: 'test', sessionRoot: '/repo/session', milestoneId: 'session', issuePath: '/repo/session/issues/01.md', changeId: 'none', fixedPoint: 'b2d6577aa', mainPhase: '4', activeGate: 'main Phase 4' };
  const tuple = Object.entries(state).map(([key, value]) => `- ${key}: ${value}`).join('\n');
  const brief = `## Tuple\n${tuple}\n- Verification policy: SP-01 - tests\n## Session rules\n- SP-01: tests\n## Task\n- Question: Review T1\n- Serves: accepted requirement\n- Candidate: b2d6577aa plus working tree\n## Read first\n- references/verify.md\nCoordinator reread: references/coordination.md, references/skill-routing.md\n## Write allowlist\n- none\n## Proof\n- node --check script.mjs from /repo; syntax check exits 0\n`;
  const briefErrors = (text, canon = (path, base) => resolve(base, path.replace(/\\/g, '/')), register = parse(registerText).result) => { const errors = []; checkBriefText(text, register, errors, canon, [], '2026-11-11'); return errors; };
  test('register valid', () => assert.deepEqual(parse(registerText).errors, []));
  test('scoped policy shadows and expires back', () => {
    const register = parse(registerText + entry('SP-02', 'exception', 'task T1', '- Overrides: SP-01')).result;
    const context = { ...state, taskId: 'T1', today: '2026-11-11' };
    assert.equal(effectivePolicy(register, context).id, 'SP-02');
    assert.equal(effectivePolicy(register, { ...context, taskId: 'T2' }).id, 'SP-01');
    register.entries[1].Expires = '2026-11-10';
    assert.equal(effectivePolicy(register, context).id, 'SP-01');
  });
  test('missing Overrides rejected', () => assert.ok(parse(registerText + entry('SP-02', 'exception')).errors.some((s) => s.includes('Overrides'))));
  test('duplicate SP-ID rejected', () => assert.ok(parse(registerText + entry('SP-01')).errors.length));
  test('legacy section ignored', () => assert.deepEqual(parse(`${registerText}\n## Legacy entries\n${entry('SP-01')}`).errors, []));
  test('supersession references', () => {
    const text = registerText.replace('Status: active', 'Status: superseded by SP-02').replace('Verification policy: SP-01', 'Verification policy: SP-02') + entry('SP-02', 'preference', 'session', '- Supersedes: SP-01');
    assert.deepEqual(parse(text).errors, []);
    assert.ok(parse(text.replace('Supersedes: SP-01', 'Supersedes: SP-99')).errors.length);
  });
  test('invalid kind and Applies rejected', () => assert.ok(parse(registerText.replace('preference', 'choice').replace('dispatch, phase-4', 'sometimes')).errors.length >= 2));
  test('missing metadata rejected', () => assert.ok(parse(registerText.replace('Expires: session end', 'Expires: ')).errors.length));
  test('missing or inactive policy rejected', () => {
    assert.ok(parse(registerText.replace('Verification policy: SP-01', 'Verification policy: SP-99')).errors.length);
    assert.ok(parse(registerText.replace('Status: active', 'Status: expired: finished')).errors.length);
  });
  test('pre-PLAN state', () => { const errors = []; parseTuple(tuple, errors); planAgreement(null, state, errors); assert.deepEqual(errors, []); });
  test('session milestone PLAN agreement', () => { const errors = []; planAgreement('Current main phase: Phase 4\nCurrent milestone: session', state, errors); assert.deepEqual(errors, []); });
  test('PLAN disagreement rejected', () => { const errors = []; planAgreement('Current main phase: Phase 3\nCurrent milestone: M01', state, errors); assert.equal(errors.length, 2); });
  test('missing tuple field rejected', () => { const errors = []; parseTuple(tuple.replace('- branch: test', ''), errors); assert.equal(errors.length, 1); });
  test('blank tuple field rejected', () => { const errors = []; parseTuple(tuple.replace('branch: test', 'branch: '), errors); assert.equal(errors.length, 1); });
  const plan = '- **M01 - outcome** `complete`\n  - OpenSpec ID: feature\n';
  const log = '- 2026-11-11 Route: M01 Phase 4 Architecture and Simplicity run 1; report /temp/report.html\n- 2026-11-11 Gate: M01 Phase 5 passed; archive openspec/changes/archive/2026-11-11-feature';
  test('completed milestone active change rejected', () => { const errors = []; completedMilestones(plan, log, () => true, () => true, errors, []); assert.ok(errors.some((s) => s.includes('still active'))); });
  test('completed milestone pass and disposable report warning', () => { const errors = []; const notes = []; completedMilestones(plan, log, () => false, () => false, errors, notes); assert.deepEqual(errors, []); assert.equal(notes.length, 1); });
  test('receipt sub-bullets and missing close evidence', () => {
    const errors = [];
    completedMilestones(plan, log.replace('; archive ', '\n  - archive '), () => false, () => true, errors, []);
    assert.deepEqual(errors, []);
    completedMilestones(plan, '', () => false, () => true, errors, []);
    assert.ok(errors.some(s => s.includes('milestone Phase 5 pass')));
    assert.equal(errors.length, 3);
  });
  test('prospective adoption preserves prior completion', () => { const errors = []; completedMilestones(plan, `${log}\n- 2026-11-11 Process: adopted`, () => true, () => false, errors, []); assert.deepEqual(errors, []); });
  test('legacy session adopted after milestone completed', () => {
    const errors = [];
    completedMilestones(plan, '- 2026-11-11 Process: adopted', () => false, () => false, errors, []);
    assert.deepEqual(errors, []);
  });
  test('completion after adoption still checked', () => {
    const errors = [];
    completedMilestones(plan, `- 2026-11-11 Process: adopted\n${log}`, () => true, () => true, errors, []);
    assert.ok(errors.some((s) => s.includes('still active')));
  });
  test('fresh milestone close after receipt passes', () => {
    const errors = [];
    completedMilestones(plan, log.split('\n')[0], () => false, () => true, errors, []);
    assert.ok(errors.some((s) => s.includes('missing archive path')));
    errors.length = 0;
    completedMilestones(plan, log, () => false, () => true, errors, []);
    assert.deepEqual(errors, []);
  });
  test('adopted milestone with Route but no receipt still checked', () => {
    const errors = [];
    completedMilestones(plan, `- 2026-11-11 Process: adopted\n${log.split('\n')[0]}`, () => true, () => true, errors, []);
    assert.ok(errors.some((s) => s.includes('still active')));
  });
  test('adopted milestone named by any later Log line still checked', () => {
    for (const record of ['- 2026-11-11 Human: close M01', '- 2026-11-11 M01 close']) {
      const errors = [];
      completedMilestones(plan, `- 2026-11-11 Process: adopted\n${record}`, () => true, () => true, errors, []);
      assert.ok(errors.some((s) => s.includes('still active')));
    }
  });
  test('adopted Gate without milestone attribution still checked', () => {
    const errors = [];
    completedMilestones(plan, `- 2026-11-11 Process: adopted\n${log.replaceAll('M01 ', '')}`, () => true, () => true, errors, []);
    assert.ok(errors.some((s) => s.includes('still active')));
  });
  test('adopted main Gate preserves prior milestone completion', () => {
    const errors = [];
    completedMilestones(plan, '- 2026-11-11 Process: adopted\n- 2026-11-11 Gate: main Phase 4 passed', () => true, () => true, errors, []);
    assert.deepEqual(errors, []);
  });
  test('numbered gate matches the active phase', () => {
    const current = brief.replace('references/verify.md', 'references/phases/4-verify.md')
      .replace('SP-01 - tests', 'SP-01 — Lite: tests');
    const register = parse(registerText.replace('Effect: tests', 'Effect: Lite: test')).result;
    assert.deepEqual(briefErrors(current, undefined, register), []);
    for (const invalid of ['<Lite or Full>', 'scoped', '']) {
      assert.ok(briefErrors(current.replace('Lite:', invalid), undefined, register).some(e => e.includes('verification mode')));
    }
    assert.ok(briefErrors(current.replace('4-verify.md', '3-verify.md')).some(e => e.includes('current phase')));
  });
  test('only a Full main verification gate permits full checks', () => {
    const full = { id: 'SP-01', Effect: 'Full repository gate: verify' };
    const mode = (current, policy) => verificationMode(current, policy, policy);
    assert.equal(mode(state, full), 'full');
    assert.equal(verificationMode({ ...state, mainPhase: '0' }), 'confirm');
    assert.equal(mode({ ...state, mainPhase: '5', activeGate: 'main Phase 4 recheck' }, full), 'full');
    assert.equal(mode(state, { ...full, Origin: 'default' }), 'confirm');
    assert.equal(mode(state, { ...full, Origin: 'delegated' }), 'full');
    assert.equal(mode({ ...state, mainPhase: '2' }, full), 'scoped');
    const expired = parse(registerText.replace('Effect: tests', 'Effect: Full: verify')
      .replace('Expires: session end', 'Expires: 2026-11-10')).result;
    const active = effectivePolicy(expired, { ...state, today: '2026-11-11' });
    assert.equal(verificationMode(state, expired.entries[0], active), 'confirm');
    for (const activeGate of ['main Phase 4', 'milestone Phase 4', 'subloop Phase 2', 'Phase 3 repair'])
      assert.equal(mode({ ...state, mainPhase: '3', activeGate }, full), 'lite');
    assert.equal(mode({ ...state, activeGate: 'milestone Phase 4' }, full), 'lite');
    assert.equal(verificationMode(state, full, { id: 'SP-02' }), 'lite');
    for (const Effect of ['Lite: functional evidence', 'Targeted review and verification only', 'Light mode'])
      assert.equal(mode(state, { Effect }), 'lite');
    assert.equal(mode(state, { Effect: 'unspecified' }), 'confirm');
  });
  test('a helper cannot escalate Lite to Full', () => {
    const register = parse(registerText.replace('Effect: tests', 'Effect: Lite: functional checks')).result;
    const request = brief.replace('SP-01 - tests', 'SP-01 - Full: verify');
    assert.ok(briefErrors(request, undefined, register).some(e => e.includes('full verification')));
    assert.deepEqual(briefErrors(request.replace('Full:', 'Lite:'), undefined, register), []);
  });
  test('brief valid', () => assert.deepEqual(briefErrors(brief), []));
  test('brief uses effective scoped verification policy', () => {
    const register = parse(registerText + entry('SP-02', 'exception', 'milestone session', '- Overrides: SP-01')).result;
    assert.ok(briefErrors(brief, undefined, register).some((s) => s.includes('not effective')));
    const scoped = brief.replace('Verification policy: SP-01', 'Verification policy: SP-02');
    assert.deepEqual(briefErrors(scoped, undefined, register), []);
    register.entries[1].Scope = 'task T1';
    assert.deepEqual(briefErrors(scoped, undefined, register), []);
    assert.ok(briefErrors(scoped.replace('Review T1', 'Review T2'), undefined, register).length);
    register.entries[1].Expires = '2000-01-01';
    assert.deepEqual(briefErrors(brief, undefined, register), []);
    assert.ok(briefErrors(scoped, undefined, register).length);
  });
  test('brief denial-probe exception preserves verification policy', () => {
    const register = parse(registerText + entry('SP-02', 'exception', 'session', '- Overrides: verify.md#main-loop denial-order probe')).result;
    assert.deepEqual(briefErrors(brief, undefined, register), []);
    assert.ok(briefErrors(brief.replace('Verification policy: SP-01', 'Verification policy: SP-02'), undefined, register).some((s) => s.includes('not effective')));
  });
  for (const [taskId, overrides] of [['1.2', 'SP-01'], ['T1', 'verify.md#main-loop default full gate'], ['T1', '[rule](references/verify.md#main-loop) verification-policy'], ['T1', '[rule](references/phases/4-verify.md#main-loop) verification-policy'], ['T1', 'SP-01 (full gate)']]) {
    test(`brief task exception ${taskId}, Overrides ${overrides}`, () => {
      const register = parse(registerText + entry('SP-02', 'exception', `task ${taskId}`, `- Overrides: ${overrides}`)).result;
      const scoped = brief.replace('Verification policy: SP-01', 'Verification policy: SP-02');
      assert.deepEqual(briefErrors(scoped.replace('Review T1', `Review (${taskId})`), undefined, register), []);
      assert.deepEqual(briefErrors(scoped.replace('Review T1', 'Review task').replace('accepted requirement', `Implement task ${taskId}`), undefined, register), []);
      for (const other of [`${taskId}0`, `X${taskId}`, `${taskId}.3`]) {
        assert.ok(briefErrors(scoped.replace('Review T1', `Review ${other}`), undefined, register).some((s) => s.includes('not effective')));
      }
    });
  }
  test('brief Overrides SP-ID must be a whole token', () => {
    const register = parse(registerText + entry('SP-02', 'exception', 'task T1', '- Overrides: SP-010 (full gate)')).result;
    assert.deepEqual(briefErrors(brief, undefined, register), []);
    assert.ok(briefErrors(brief.replace('Verification policy: SP-01', 'Verification policy: SP-02'), undefined, register).some((s) => s.includes('not effective')));
  });
  test('brief unfilled sections and coordinator reread rejected', () => {
    for (const [value, label] of [['Review T1', 'Task'], ['references/verify.md\nCoordinator', 'Read first'], ['- none', 'Write allowlist'], ['node --check script.mjs', 'Proof'], ['Coordinator reread: ', 'Coordinator reread']]) {
      const unfilled = brief.replace(value, `${value}<unfilled>`);
      assert.ok(briefErrors(unfilled).some((s) => s.includes(`placeholder in ${label}`)));
    }
  });
  test('allowlist issue alias rejected', () => assert.ok(briefErrors(brief.replace('- none', '- session/issues/../issues/01.md')).some((s) => s.includes('coordinator record'))));
  test('allowlist symlink alias and parent rejected', () => {
    assert.ok(briefErrors(brief.replace('- none', '- alias'), (path, base) => resolve(base, path === 'alias' ? state.issuePath : path)).length);
    assert.ok(briefErrors(brief.replace('- none', '- session')).length);
  });
  test('brief missing register ID, reread, phase or candidate rejected', () => {
    for (const text of [brief.replace('SP-01: tests', 'SP-99: tests'), brief.replace('coordination.md', 'missing.md'), brief.replace('references/verify.md', 'none'), brief.replace('b2d6577aa plus working tree', 'none')]) assert.ok(briefErrors(text).length);
  });
  test('links defer only placeholders and runtime template targets', () => {
    assert.deepEqual(links('[a](#one)'), [{ target: '#one', deferred: false }]);
    for (const target of ['../issues/<file>.md', '../map.md', 'PLAN.md', '{{path}}']) assert.ok(links(`[x](${target})`, true)[0].deferred);
    for (const target of ['../references/verify.md', '../../ponytail/SKILL.md', '#one', 'https://example.com']) assert.equal(links(`[x](${target})`, true)[0].deferred, false);
  });
  test('missing link anchor differs from existing anchor', () => {
    const headings = slugs('# Present');
    const [pass, fail] = links('[a](#present) [b](#missing)');
    assert.ok(headings.has(pass.target.slice(1)));
    assert.ok(!headings.has(fail.target.slice(1)));
  });
  test('GitHub duplicate and punctuation slugs', () => assert.deepEqual([...slugs('# A & B\n# A & B\n# A  B-1\n# snake_case\n```md\n# hidden\n```')], ['a--b', 'a--b-1', 'a--b-1-1', 'snake_case']));
  test('encoding clean and failures', () => { assert.deepEqual(encodingErrors('clean\n'), []); for (const text of ['\ufefftext', 'text\r\n', '\ufffd', '\u00e2\u20ac', '\u00c3\u00a9', '\u00c2\u00a0']) assert.ok(encodingErrors(text).length); });
  test('only the latest main pass counts', () => {
    const pass = 'Gate: main Phase 0 passed; intake checked\n  - Report: launched /temp/report.html';
    const errors = [];
    mainGates([pass, 'Gate: M01 Phase 0 unmet'], 1, errors);
    assert.deepEqual(errors, []);
    mainGates([pass, 'Gate: main Phase 0 unmet'], 1, errors);
    assert.equal(errors.length, 1);
  });
  test('complete delegation row detection', () => assert.equal(tableRows('## Live helpers\n| ID | Task |\n| --- | --- |\n| H1 | work |\n## Skill map\n', 'Live helpers').length, 1));
  process.stdout.write(`Self-test: ${count} passed (in memory; no files or processes)\n`);
}

function usage() {
  process.stderr.write('Usage: sdlc-check.mjs skill | session <sessionRoot> | snapshot <sessionRoot> | staged [--allow <path>]... | brief <path> | --self-test\n');
  process.exitCode = 2;
}

const [mode, ...args] = process.argv.slice(2);
const allowed = new Set();
let valid = mode === 'skill' || mode === '--self-test' ? args.length === 0
  : mode === 'session' || mode === 'snapshot' || mode === 'brief' ? args.length === 1 && !args[0].startsWith('-') : mode === 'staged';
if (mode === 'staged') {
  for (let i = 0; i < args.length; i += 2) {
    if (args[i] !== '--allow' || !args[i + 1] || args[i + 1].startsWith('-')) { valid = false; break; }
    allowed.add(args[i + 1].replace(/\\/g, '/'));
  }
}
if (!valid) usage();
else {
  try {
    if (mode === '--self-test') selfTest();
    else if (mode === 'snapshot') {
      const result = checkSession(resolve(args[0]));
      if (!result) throw Error('Cannot identify one session record');
      process.stdout.write(JSON.stringify(result));
    }
    else {
      if (mode === 'skill') checkSkill();
      if (mode === 'session') checkSession(resolve(args[0]));
      if (mode === 'brief') checkBrief(resolve(args[0]));
      if (mode === 'staged') checkStaged(allowed);
      for (const item of findings) process.stdout.write(`FINDING ${item}\n`);
      for (const item of warnings) process.stdout.write(`WARNING ${item}\n`);
      process.stdout.write(`${mode}: ${findings.length ? `${findings.length} finding(s)` : 'pass'}\n`);
      process.exitCode = findings.length ? 1 : 0;
    }
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
