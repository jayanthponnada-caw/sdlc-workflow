// Offer a narrow, confirmed GitHub setup. Leave custom and partial configurations to the agent.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { assertUnlinked } from './deploy.mjs';
import { homedir } from 'node:os';
import { createInterface } from 'node:readline/promises';

export async function guidance(root:string, repo:string) {
  const at=(name:string)=>join(root,name);
  const has=(name:string)=>existsSync(at(name));
  const docs=['docs/agents/domain.md','docs/agents/issue-tracker.md','docs/agents/triage-labels.md'];
  if (['CONTEXT.md','GLOSSARY-MAP.md','CONTEXT-MAP.md','docs/architecture/adr'].some(has)) return;
  const existing=['CLAUDE.md','AGENTS.md'].find(has);
  for (const file of [...docs,existing || 'AGENTS.md','GLOSSARY.md']) assertUnlinked(at(file),root);
  const guideText=existing ? readFileSync(at(existing),'utf8') : '';
  const managed=guideText.includes('Use GitHub Issues on '+repo+'. See docs/agents/issue-tracker.md.');
  if (!managed && (docs.some(has) || guideText.includes('## Agent skills'))) return;
  if (managed && has(docs[1]) && !readFileSync(at(docs[1]),'utf8').includes(repo)) return;
  const gh=(...args:string[])=>execFileSync('gh',args,{cwd:root,encoding:'utf8',env:{...process.env,GH_PROMPT_DISABLED:'1'}});
  let missing:string[];
  try {
    const info=JSON.parse(gh('repo','view',repo,'--json','nameWithOwner,hasIssuesEnabled'));
    if (!info.hasIssuesEnabled || info.nameWithOwner.toLowerCase()!==repo.toLowerCase()) return;
    const labels=JSON.parse(gh('label','list','--repo',repo,'--limit','500','--json','name')).map((l:{name:string})=>l.name);
    missing=['needs-triage','needs-info','ready-for-agent','ready-for-human','wontfix',
      'wayfinder:map','wayfinder:research','wayfinder:grilling','wayfinder:prototype','wayfinder:task'].filter(l=>!labels.includes(l));
  } catch { return; }
  const complete=managed && docs.every(has) && has('GLOSSARY.md');
  if (complete && !missing.length) return;
  const prompt=createInterface({input:process.stdin,output:process.stdout});
  const yes=async (message:string)=>/^y(es)?$/i.test((await prompt.question(message+' [y/N] ')).trim());
  try {
    const labels=async ()=>{
      if (missing.length && await yes('Create these labels on '+repo+'? '+missing.join(', '))) {
        for(const label of missing) gh('label','create',label,'--repo',repo);
      }
    };
    if (complete) return await labels();
    if (managed) console.log('Incomplete setup. Only missing files will be offered.');
    if (!managed && !await yes('Use GitHub Issues on '+repo+' for new work, one glossary and docs/adr for decisions?')) return;
    if (!managed && !await yes('Use the five standard triage states and separate Wayfinder labels?')) return;
    const guide=existing || (await prompt.question('Create AGENTS.md or CLAUDE.md? ')).trim();
    if (!['AGENTS.md','CLAUDE.md'].includes(guide)) return;
    const template=(name:string)=>readFileSync(join(homedir(),'.agents/skills/setup-matt-pocock-skills',name+'.md'),'utf8');
    const tracker='Use GitHub Issues for new work and Wayfinder maps in '+repo+'. Keep executable specs in openspec/ and private records under .scratch/.';
    const drafts=new Map([
      [docs[0],template('domain')],
      [docs[1],'# Issue tracker\n\n'+tracker+'\n\n'+template('issue-tracker-github').split('## Conventions').slice(1).map(s=>'## Conventions'+s).join('')],
      [docs[2],template('triage-labels')],
      [guide,'\n## Agent skills\n\n### Issue tracker\n\nUse GitHub Issues on '+repo+'. See docs/agents/issue-tracker.md.\n\n### Triage labels\n\nUse the canonical states in docs/agents/triage-labels.md.\n\n### Domain docs\n\nUse GLOSSARY.md and docs/adr/ per docs/agents/domain.md.\n'],
    ]);
    if (!has('GLOSSARY.md')) drafts.set('GLOSSARY.md','# Glossary\n');
    if (managed) for (const path of drafts.keys()) if (has(path)) drafts.delete(path);
    for(const [path,body] of drafts) console.log(path+'\n'+body);
    if (!await yes('Write this draft? Decline to customize with $setup-matt-pocock-skills.')) return;
    for (const path of drafts.keys()) assertUnlinked(at(path),root);
    // Record the selected target first, so a rerun can resume after a failed write.
    if (!managed) {
      const block=drafts.get(guide);
      if (!block) throw Error('Missing guidance draft');
      if (existing) appendFileSync(at(guide),'\n'+block);
      else writeFileSync(at(guide),block,{flag:'wx'});
      drafts.delete(guide);
    }
    mkdirSync(at('docs/agents'),{recursive:true});
    for(const [path,body] of drafts) writeFileSync(at(path),body,{flag:'wx'});
    await labels();
  } finally {prompt.close();}
}
