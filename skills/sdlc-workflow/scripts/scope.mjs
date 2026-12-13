import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { assertUnlinked } from './deploy.mjs';
import { homedir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';

export const installedRoot = resolve(import.meta.dirname, '../..');

// Resolve the running entry point, including Skills CLI symlinks, before any deployment.
export function location(base = installedRoot, home = homedir()) {
  const parent = dirname(base);
  const agent = basename(parent);
  const project = dirname(parent);
  if (basename(base) === 'skills' && /^\.[\w-]+$/.test(agent)) {
    if (!relative(project,home)) return {skills:base, agent};
    const root = execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
    if (relative(realpathSync(root), project))
      throw Error('Run the project skill from the checkout where it was installed.');
    return {skills:base, project, agent};
  }
  // Source checkout and the standalone GitHub bin retain their user-level destination.
  return {skills:join(home,'.agents','skills')};
}

// Keep CLI-managed project hashes and revisions aligned with the staged skills.
export function projectLock(project, scratch, names) {
  const name = 'skills-lock.json';
  const target = join(project,name);
  assertUnlinked(target,project);
  const source = join(scratch,name);
  const load = path => {
    const data = JSON.parse(readFileSync(path,'utf8'));
    if (data.version !== 2 || !data.skills || typeof data.skills !== 'object' || Array.isArray(data.skills))
      throw Error('Unsupported Skills CLI lock format at '+path);
    return data;
  };
  const next = load(source);
  const lock = existsSync(target) ? load(target) : {skills:{},version:2};
  for (const key of names) {
    const entry=next.skills[key];
    if (!entry?.computedHash) throw Error('Missing staged skill metadata: '+key);
    lock.skills[key]=entry;
  }
  return {name,source,target,lock};
}
