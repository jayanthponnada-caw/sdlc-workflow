// Repository setup runs from the installed skill, outside the package manager's cache.
import { execFileSync, spawnSync } from 'node:child_process';
import { installedRoot } from './scope.mjs';
import { existsSync, lstatSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, isAbsolute } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { assertUnlinked } from './deploy.mjs';
import { guidance } from './guidance.ts';
import { wikiStatus } from './wiki.mjs';
import { parseArgs } from 'node:util';

const {values} = parseArgs({options:{
  'no-ui':{type:'boolean'}, 'no-input':{type:'boolean'}, 'ui-dir':{type:'string'},
  users:{type:'string'}, purpose:{type:'string'}, constraints:{type:'string'}, platform:{type:'string'},
}});
const canAsk = !values['no-input'] && process.stdin.isTTY && process.stdout.isTTY;
const windows = process.platform === 'win32';
function context(cwd:string) {
  const launcher=join(installedRoot,'impeccable/scripts',windows?'impeccable.cmd':'impeccable');
  return execFileSync(windows ? process.env.ComSpec || 'cmd.exe' : launcher,
    windows ? ['/d','/v:off','/s','/c','""%SDLC_CONTEXT%" context"'] : ['context'],
    {cwd, encoding:'utf8', timeout:30000, windowsVerbatimArguments:windows,
      env:{...process.env,SDLC_CONTEXT:launcher}});
}

async function product(root:string, selected=values['ui-dir']):Promise<void> {
  const target=realpathSync(resolve(root,selected || '.'));
  const rel=relative(root,target);
  if (rel.startsWith('..') || isAbsolute(rel)) throw Error('Choose a UI directory inside this project.');
  const result=context(target);
  if (result.includes('TARGET_SELECTION_REQUIRED:')) {
    if (canAsk && !selected) {
      const input=createInterface({input:process.stdin,output:process.stdout});
      console.log(result.split('\n').find(line=>line.startsWith('TARGET_SELECTION_REQUIRED:')));
      const folder=(await input.question('UI directory relative to the Git root [enter to defer] ')).trim();
      input.close();
      if (folder) return product(root,folder);
    }
    console.log('Multiple UI targets. Rerun with --ui-dir <app> or select the target with $impeccable init.');
    return;
  }
  const resolved=result.match(/^RESOLVED_CONTEXT: (.*)$/m);
  if (!resolved) throw Error('Cannot resolve the Impeccable context. Check $impeccable init.');
  const info=JSON.parse(resolved[1]);
  const file=join(target,'PRODUCT.md');
  if (info.productPath || existsSync(file) || existsSync(join(target,'.impeccable','PRODUCT.md'))) {
    console.log('Impeccable product context already exists. Preserved.');
    return;
  }
  if (realpathSync(info.projectRoot)!==target) {
    console.log('Inherited UI context. Confirm the project with $impeccable init.');
    return;
  }
  const supplied=values.users || values.purpose || values['ui-dir'] || values.platform || values.constraints;
  const prompt=canAsk && !(values.users && values.purpose) ? createInterface({input:process.stdin,output:process.stdout}) : null;
  try {
    if (!supplied && !info.hasVisualImplementation && prompt &&
        !/^y(es)?$/i.test((await prompt.question('Set up a user interface for this project? [y/N] ')).trim())) return;
    const users=values.users?.trim() || (await prompt?.question('Who uses this product, and in what situation? '))?.trim();
    const purpose=values.purpose?.trim() || (await prompt?.question('What should they accomplish? '))?.trim();
    if (!users || !purpose) {
      console.log('UI context missing. For a UI project, ask for users and purpose with $impeccable init. Skip this for backend-only work.');
      return;
    }
    const platform=values.platform || info.platform || 'web';
    if (!['web','ios','android','adaptive'].includes(platform)) throw Error('Use --platform web, ios, android or adaptive.');
    const constraints=values.constraints?.trim() ??
      (await prompt?.question('Any constraints or accessibility needs? [optional] '))?.trim();
    const body=['# Product','<!-- impeccable:product-schema 1 -->','## Platform',platform,
      '## Users',users,'## Product Purpose',purpose];
    if (constraints) body.push('## Capabilities and Constraints',constraints);
    writeFileSync(file,body.join('\n\n')+'\n',{flag:'wx'});
    const confirmed=context(target).match(/^RESOLVED_CONTEXT: (.*)$/m);
    if (!confirmed || !JSON.parse(confirmed[1]).productPath)
      throw Error('Created '+file+' but Impeccable did not resolve it. Review the selected UI target.');
    console.log('Impeccable verified '+file);
  } finally { prompt?.close(); }
}

const git=spawnSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'});
if (git.status!==0) {
  console.log('Global install only. Run in a Git checkout to initialize a project.');
} else {
  const root=realpathSync(git.stdout.trim());
  const spec=join(root,'openspec');
  assertUnlinked(spec,root);
  const specInfo=lstatSync(spec,{throwIfNoEntry:false});
  if (!specInfo || (specInfo.isDirectory() && !readdirSync(spec).length)) {
    const args=['init','--tools','none','--scope','global','--no-animation'];
    execFileSync(windows ? process.env.ComSpec || 'cmd.exe' : 'openspec',
      windows ? ['/d','/c','openspec',...args] : args,{cwd:root,stdio:['ignore','inherit','inherit']});
  }
  if (!['changes','specs'].every(dir=>lstatSync(join(spec,dir),{throwIfNoEntry:false})?.isDirectory())) {
    throw Error('Incomplete OpenSpec setup. Review openspec/ with $openspec before retrying. Existing files preserved.');
  }
  if (specInfo) console.log('OpenSpec project checked.');
  console.log('Chief of Staff wiki (.scratch/wiki/index.md): '+wikiStatus(root,{initialize:true}));
  if (!values['no-ui']) await product(root);
  if (canAsk) {
    const origin=spawnSync('git',['remote','get-url','origin'],{cwd:root,encoding:'utf8'}).stdout?.trim();
    const repo=origin?.match(/^(?:https:\/\/|git@|ssh:\/\/git@)github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/i)?.[1];
    if (repo) await guidance(root,repo);
  }
  const report=JSON.parse(execFileSync(process.execPath,[join(import.meta.dirname,'setup.ts'),'--parallel'],{cwd:root,encoding:'utf8'}));
  console.log('Parallel development: '+report.project.parallel.status);
  for (const item of [...report.actions,...report.warnings]) console.log(item);
}
