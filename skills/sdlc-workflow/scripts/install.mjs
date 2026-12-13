#!/usr/bin/env node
// GitHub bin and installed updater. Node runs .mjs even inside npm's package cache.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, isAbsolute, join } from 'node:path';
import { parseArgs } from 'node:util';
import { installedRoot as base, location, projectLock } from './scope.mjs';
import { bundled, owned, repository, sources, supportsOpenSpec } from './dependencies.mjs';
import { changesFor, deploy, executable, validateSkill } from './deploy.mjs';

const { values: flags } = parseArgs({ options: {
  help:{type:'boolean'}, check:{type:'boolean'}, 'no-project':{type:'boolean'},
  'no-input':{type:'boolean'}, 'no-ui':{type:'boolean'}, 'ui-dir':{type:'string'},
  users:{type:'string'}, purpose:{type:'string'}, constraints:{type:'string'}, platform:{type:'string'},
}});
if (flags.help) {
  console.log(`SDLC Workflow · Node 24+ and Git
  Run with no options to install or refresh the selected skills and set up this project.
  --check           Compare with upstream without replacing files or initializing anything
  --no-project      Skip project initialization and update the active installation
  --no-input        Defer unanswered setup questions in unattended runs
  --no-ui           Skip product context in this project
  --ui-dir PATH     Select the UI project in a monorepo
  --users TEXT --purpose TEXT [--constraints TEXT] [--platform web|ios|android|adaptive]`);
  process.exit(0);
}
if (+process.versions.node.split('.')[0] < 24) throw Error('Use Node.js 24 or newer.');
// npx prepends the caller's node_modules/.bin folders, which can mask a
// global OpenSpec install. Keep global toolchain shims (including Vite+).
process.env.PATH = process.env.PATH.split(delimiter)
  .filter(path => path && !/(?:^|[\\/])node_modules[\\/]\.bin[\\/]?$/i.test(path)).join(delimiter);
const home = homedir();
const {skills,project} = location();
const workflows = process.env.T3CODE_WORKFLOWS || join(home,'.t3','workflows');
const scratch = mkdtempSync(join(tmpdir(), 'sdlc-registry-'));
const win = process.platform === 'win32';
const packaged = existsSync(join(base,'..','.git')) && existsSync(join(base,'..','package.json')) &&
  JSON.parse(readFileSync(join(base,'..','package.json'),'utf8')).name === 'sdlc-workflow';
const version = () => {
  try { return cli('openspec', ['--version'], home); } catch { return ''; }
};

// Only built-in command tokens and manifest names reach cmd.exe. User text goes
// directly to Node as separate arguments, never through the shell.
function cli(tool, args, cwd, timeout = 180000) {
  if ([tool,...args].some(token => !/^[\w@./-]+$/.test(token))) throw Error('Invalid command token');
  const cmd = win ? process.env.ComSpec || 'cmd.exe' : tool;
  const argv = win ? ['/d','/v:off','/c',tool,...args] : args;
  return execFileSync(cmd, argv, { cwd, encoding:'utf8', timeout, windowsHide:true,
    maxBuffer:4194304, stdio:['ignore','pipe','pipe'] }).trim();
}

async function collect() {
  const wanted = {...sources};
  if (!packaged) wanted[repository] = owned;
  const roots = new Map(owned.map(name => [name, base]));
  for (const [source,names] of Object.entries(wanted)) {
    console.log('Checking '+source);
    try {
      cli('npx',['--yes','skills@latest','add',source,'--agent','universal','--skill',...names,'--copy','--yes','--json'],scratch);
    } catch (error) {
      throw Error('Skills CLI failed for '+source+'\n'+(error.stderr || error.message).slice(-950));
    }
    for (const name of names) roots.set(name, join(scratch,'.agents','skills'));
  }
  // T3 publishes one file inside a large monorepo. Read the exact upstream file.
  const t3 = 't3-workflows';
  const response = await fetch('https://raw.githubusercontent.com/pingdotgg/t3code/main/skills/t3-workflows/SKILL.md',
    {signal:AbortSignal.timeout(30000)});
  if (!response.ok) throw Error('T3 skill download failed: HTTP '+response.status);
  mkdirSync(join(scratch,t3));
  writeFileSync(join(scratch,t3,'SKILL.md'),await response.text());
  roots.set(t3,scratch);
  const targets = bundled.map(name => {
    const source = join(roots.get(name), name);
    validateSkill(source,name);
    return {name,source,target:join(skills,name)};
  });
  const entry = join(roots.get('sdlc-workflow'),'sdlc-workflow');
  for (const [folder,name] of [['scripts','sdlc-check.mjs'],['workflows','sdlc-workflow.ts']])
    targets.push({name,source:join(entry,folder,name),target:join(workflows,name)});
  if (project) {
    const {lock,...file}=projectLock(project,scratch,bundled.filter(n=>n!==t3));
    writeFileSync(file.source,JSON.stringify(lock,null,2)+'\n');
    targets.push(file);
  }
  return targets;
}

async function install() {
  if (!isAbsolute(workflows)) throw Error('T3CODE_WORKFLOWS must be an absolute directory.');
  if (flags.platform && !['web','ios','android','adaptive'].includes(flags.platform)) throw Error('Unknown platform.');
  cli('git',['--version'],home);
  console.log('Skill destination: '+skills);
  const targets = await collect();
  const changes = changesFor(targets);
  const current = version();
  const latest = cli('npm',['view','@fission-ai/openspec','version'],scratch);
  if (!supportsOpenSpec(latest)) throw Error('Unexpected OpenSpec registry version '+latest);
  console.log(bundled.length+' skills and T3 workflow checked. '+changes.length+' change'+(changes.length===1?'':'s')+'.');
  if (changes.length) console.log(changes.map(item => item.name).join(', '));
  console.log('OpenSpec '+(current || 'missing')+' → '+latest);
  if (flags.check) {
    if (changes.length || current !== latest) process.exitCode=2;
    return;
  }
  if (current !== latest) {
    cli('npm',['install','--global','@fission-ai/openspec@'+latest,'--no-fund','--no-audit'],home);
    if (version() !== latest) throw Error('Check npm global prefix and PATH. Another OpenSpec executable may take precedence.');
  }
  const backup = join(home,'.agents','sdlc-backups',new Date().toISOString().replace(/[:.]/g,'-'));
  if (changes.some(c=>existsSync(c.target))) console.log('Backups: '+backup);
  deploy(changes,backup);
  const engine = join(skills,'impeccable','scripts');
  const launcher = win ? '.\\impeccable.cmd' : './impeccable';
  executable(join(engine,launcher));
  const engineVersion=execFileSync(win ? process.env.ComSpec || 'cmd.exe' : launcher,
    win ? ['/d','/c',launcher,'--version'] : ['--version'],{cwd:engine,encoding:'utf8',timeout:150000});
  console.log('Impeccable '+engineVersion.trim());
  const run = (file,args) => execFileSync(process.execPath,[join(skills,'sdlc-workflow','scripts',file),...args],{stdio:'inherit'});
  run('init-skills.mjs',['--all']);
  if (!flags['no-project']) run('project.ts',process.argv.slice(2));
  console.log('Skills installed. Resolve any reported project choices with $sdlc-workflow.');
}
try { await install(); }
catch (error) { console.error(error.message); process.exitCode=1; }
finally { rmSync(scratch,{recursive:true,force:true}); }
