import { createHash, randomUUID } from 'node:crypto';
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { skillName } from './dependencies.mjs';

export function validateSkill(dir, name) {
  if (skillName(readFileSync(join(dir, 'SKILL.md'), 'utf8')) !== name)
    throw Error('Missing or mismatched skill ' + name);
}

function fingerprint(path) {
  const hash = createHash('sha256');
  function visit(file) {
    const stat = lstatSync(file);
    if (stat.isDirectory()) {
      for (const entry of readdirSync(file).sort()) {
        hash.update(JSON.stringify(entry));
        visit(join(file, entry));
      }
      hash.update(']');
    } else if (stat.isFile()) {
      hash.update(String(stat.size) + ':').update(readFileSync(file));
    } else throw Error('Unexpected link or device at ' + file);
  }
  visit(path);
  return hash.digest('hex');
}

export function assertUnlinked(target, root = undefined) {
  for (let path = target; path !== root && path !== dirname(path); path = dirname(path)) {
    if (lstatSync(path, {throwIfNoEntry:false})?.isSymbolicLink())
      throw Error('Review linked destination before installing: ' + path);
  }
}

export function changesFor(targets) {
  return targets.filter(({source, target}) => {
    assertUnlinked(target);
    const expected = fingerprint(source);
    return !existsSync(target) || fingerprint(target) !== expected;
  });
}

// Publish one validated tree at a time. Backups stay outside skill discovery.
export function deploy(changes, backup) {
  for (const {name, source, target} of changes) {
    mkdirSync(dirname(target), {recursive: true});
    const temp = target + '.' + randomUUID() + '.tmp';
    const previous = existsSync(target);
    const saved = join(backup, name);
    try {
      assertUnlinked(target);
      if (previous) assertUnlinked(saved);
      cpSync(source, temp, {recursive: true, errorOnExist: true, force: false});
      if (previous) {
        mkdirSync(backup, {recursive: true});
        cpSync(target, saved, {recursive: true, errorOnExist: true, force: false});
      }
      if (previous && lstatSync(target).isDirectory()) {
        const old = temp + '.old';
        renameSync(target, old);
        try { renameSync(temp, target); }
        catch (error) { renameSync(old, target); throw error; }
        rmSync(old, {recursive:true});
      } else renameSync(temp, target);
    } finally {
      rmSync(temp, {recursive:true, force:true});
    }
  }
}

export function executable(path) {
  if (process.platform !== 'win32' && !(lstatSync(path).mode & 0o100)) chmodSync(path, 0o755);
}
