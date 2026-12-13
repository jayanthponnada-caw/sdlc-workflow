#!/usr/bin/env node
// Read-only. Run in the bound checkout. The skills live beside this installation.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { groups, bundled, supportsOpenSpec, skillName } from './dependencies.mjs';

const flags = new Set(process.argv.slice(2));
if ([...flags].some(f => !['--check', '--all', '--parallel', '--frontend', '--map'].includes(f))) {
  throw new Error('Use --check with --all or optional --parallel, --frontend or --map');
}
const skills = flags.has('--all') ? bundled : Object.entries(groups)
  .filter(([group]) => group === 'core' || flags.has('--' + group)).flatMap(([, names]) => names);
const missing = skills.filter(name => {
  const file = fileURLToPath(new URL('../../' + name + '/SKILL.md', import.meta.url));
  if (!existsSync(file)) return true;
  return skillName(readFileSync(file, 'utf8')) !== name;
});
const win = process.platform === 'win32';
const cli = spawnSync(win ? process.env.ComSpec : 'openspec', win ? ['/d', '/c', 'openspec --version'] : ['--version'], { encoding: 'utf8' });
if (cli.status !== 0) {
  console.error(cli.error?.message || cli.stderr || 'OpenSpec unavailable');
  process.exitCode = 1;
} else if (!supportsOpenSpec(cli.stdout.trim())) {
  console.error('Expected OpenSpec 2.4.1 or newer, found', cli.stdout.trim(), 'Check the active PATH before switching.');
  process.exitCode = 1;
} else if (missing.length) {
  console.error('Missing or invalid skills:', missing.join(', '));
  process.exitCode = 2;
} else console.log('SDLC dependencies ready. OpenSpec', cli.stdout.trim());

if (process.exitCode && missing.length) {
  console.error('For first setup, ask your agent to run the install and setup prompt in sdlc-workflow/references/init.md.');
}
