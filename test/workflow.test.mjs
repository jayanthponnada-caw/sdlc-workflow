import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,realpathSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

// Exercise the shipped generator. Only the host primitives are replaced.
let run;
globalThis.Schema=new Proxy({},{get:()=>()=>{}});
globalThis.Effect={fn:fn=>fn, gen:fn=>fn(), try:fn=>fn};
globalThis.T3={
  workflow:(_,options,body)=>{ assert.equal(options.version,5); run=body; },
  within:(_key,_options,body)=>body,
  *title(){},
  *stop(reason){throw Error(reason);},
  *step(name,_options,read){return yield {name,read};},
  *agent(name,options){return yield {name,options};},
};
const scripts=resolve('skills/sdlc-workflow/scripts');
process.env.T3CODE_WORKFLOWS=scripts;
await import('../skills/sdlc-workflow/workflows/sdlc-workflow.ts');

function fixture(t) {
  const dir=realpathSync(mkdtempSync(join(tmpdir(),'sdlc-workflow-')));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const root=join(dir,'project');
  const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8'}).trim();
  git('init','-q','-b','main',root);
  git('-C',root,'-c','user.name=Test','-c','user.email=test@example.org','commit','--no-gpg-sign','--allow-empty','-qm','fixture');
  const base={root,branch:'main',commit:git('-C',root,'rev-parse','HEAD')};
  const launch=target=>run({session:'example',request:'example',...target},{id:'test'});
  const create=()=>{
    const path=join(dir,'isolated');
    git('-C',root,'worktree','add','-q','-b','isolated',path);
    return path;
  };
  return {base,launch,create};
}

function advance(iterator,answer) {
  let next=iterator.next(answer);
  while (!next.done && next.value.read) next=iterator.next(next.value.read());
  return next.value;
}

test('a native worktree probe creates no agent and rejects a changed base',t=>{
  const {base,launch}=fixture(t);
  assert.equal(advance(launch({newWorktree:base,checkOnly:true})).state,'new');
  assert.throws(()=>advance(launch({newWorktree:{...base,commit:'wrong'}})),/selected branch/);
  const first=advance(launch({project:base.root}));
  assert.equal(first.options.workspace.type,'root');
  assert.equal(first.name,'phase-0-orient-turn-1');
});

test('native isolation uses one original project and continues only in the new checkout',t=>{
  const {base,launch,create}=fixture(t);
  const start=()=>launch({newWorktree:base});
  const answer=root=>({thread:'bound',value:{root}});
  const workflow=start();
  const binding=advance(workflow);
  assert.equal(binding.options.project,base.root);
  assert.deepEqual(binding.options.workspace,{type:'worktree',baseRef:'main',startFromOrigin:false});
  const path=create();
  const first=advance(workflow,answer(path));
  assert.equal(first.options.thread,'bound');
  assert.ok(first.options.brief.includes(path));
  assert.ok(!first.options.project);
  for (const existing of [base.root,path]) {
    const stale=start();
    advance(stale);
    assert.throws(()=>advance(stale,answer(existing)),/New checkout/);
  }
});

test('the run journal names all six phases and keeps retries distinct',()=>{
  const root=process.cwd();
  const workflow=run({project:root,session:'test',request:'test'},{id:'test'});
  const checkout=workflow.next().value;
  let inspection=workflow.next(checkout.read());
  const phases=['orient','plan','review','deliver','verify','verify','consolidate'];
  for (const [i,label] of phases.entries()) {
    const phase=i>4 ? i-1 : i;
    assert.equal(inspection.value.name,'inspect-'+i);
    const turn=workflow.next({state:'running',branch:'main',gate:'main Phase '+phase}).value;
    assert.equal(turn.name,'phase-'+phase+'-'+label+'-turn-'+(i+1));
    inspection=workflow.next({thread:'bound',value:{action:'advance',evidence:String(i)}});
  }
});

const objective='Finish the scoped change and confirm its checks.';
const digest=createHash('sha256').update(objective).digest('hex');
const entry=text=>`- 2026-12-14 ${text}`;
const gate=n=>entry(`Gate: main Phase ${n} passed; evidence reviewed\n  - Report: launched /temp/phase-${n}.html`);

function session(t) {
  const {base:{root,commit},launch}=fixture(t);
  writeFileSync(join(root,'.git','info','exclude'),'/.scratch/\n');
  const dir=join(root,'.scratch','example'),record=join(dir,'execution','SESSION.md');
  const write=(file,body)=>{mkdirSync(join(dir,file,'..'),{recursive:true});writeFileSync(join(dir,file),body);};
  const save=(name,body)=>write('execution/'+name+'.md',body);
  save('VISION','Prevent unsupported completion.');
  save('DELEGATION','## Live helpers\n');
  save('SESSION-PREFERENCES',`Verification policy: SP-01
### SP-01 · 2026-12-14 · preference · Applies: always
- Words: Full
- Effect: Full: npm test
- Scope: session · Expires: session end · Origin: human · Status: active
`);
  const start=`## Current state

- Tracker: https://github.com/example/repo/issues/1
- Driver: goal
- repoRoot: ${root}
- branch: main
- sessionRoot: ${dir}
- milestoneId: M01
- issuePath: ${record}
- changeId: none
- fixedPoint: ${commit}
- mainPhase: 2
- activeGate: main Phase 2
- Mode: Autonomous · State: running

## Log

${gate(0)}
${gate(1)}
`;
  save('PLAN','Current main phase: Phase 2\nCurrent milestone: M01\n');
  const check=(mode='snapshot')=>spawnSync(process.execPath,[join(scripts,'sdlc-check.mjs'),mode,dir],{cwd:root,encoding:'utf8'});
  const snapshot=body=>{
    save('SESSION',body);
    const result=check();
    assert.equal(result.status,0,result.stderr);
    return JSON.parse(result.stdout);
  };
  const preferences=readFileSync(join(dir,'execution','SESSION-PREFERENCES.md'),'utf8');
  return {root,launch,start,preferences,save,write,check,snapshot};
}

test('autonomous handoff requires the saved objective and matching host confirmation',t=>{
  const {start,save,check,snapshot,root}=session(t);
  assert.equal(snapshot(start).ready,false);
  assert.match(check('session').stdout,/GOAL.md/);
  save('GOAL',objective+'\r\n');
  assert.equal(snapshot(start+entry('Process: goal saved')).ready,false);
  const active=start+entry('Goal: native active '+digest);
  assert.equal(snapshot(active).goalHash,digest);
  assert.equal(snapshot(active).ready,true);
  for(const [prompt,expected] of [['Complete <initiative objective>.',false],['Require latency < 100 ms and throughput > 50/s.',true]]) {
    save('GOAL',prompt);
    assert.equal(snapshot(start+entry('Goal: native active '+createHash('sha256').update(prompt).digest('hex'))).ready,expected);
  }
  save('GOAL','Changed objective');
  assert.equal(snapshot(active).ready,false);
  assert.equal(snapshot(start.replace('Autonomous','Guided')).ready,true);
  save('VISION','');
  assert.match(snapshot(start.replace('Autonomous','Guided')).findings.join(' '),/VISION/);
  save('VISION','Scoped work.');
  rmSync(join(root,'.scratch','example','execution','PLAN.md'));
  assert.match(snapshot(start.replace('Autonomous','Guided')).findings.join(' '),/PLAN/);
  save('PLAN','Current main phase: Phase 1\nCurrent milestone: M01\n');
  assert.equal(snapshot(start.replace('mainPhase: 2','mainPhase: 1').replace(gate(1),'')).ready,false);
});

test('handoff distinguishes a bound T3 workflow from a host lacking native goals',t=>{
  const {start,save,snapshot}=session(t);
  save('GOAL',objective);
  const workflow=start.replace('Driver: goal','Driver: test');
  const receipt=entry('Goal: workflow test '+digest);
  assert.equal(snapshot(workflow+receipt).ready,true);
  assert.equal(snapshot(workflow+receipt.replace('test','other')).ready,false);
  assert.equal(snapshot(workflow+entry('Goal: native active '+digest)).ready,false);
  assert.equal(snapshot(start+entry('Goal: file only '+digest+'; no goal requested')).ready,false);
  const unavailable=entry('Goal: file only '+digest+'; host lacks native goal tools');
  assert.equal(snapshot(start+unavailable).ready,true);
  assert.equal(snapshot(start.replace('Autonomous','')+unavailable).ready,false);
  assert.equal(snapshot(workflow+'<!-- '+receipt+' -->').ready,false);
});

test('tuple and report paths accept either platform without changing session identity',t=>{
  const {start,root,snapshot}=session(t);
  const record=start.replace('Autonomous','Guided');
  const repo=path=>record.replace('repoRoot: '+root,'repoRoot: '+path);
  const report=(body,path)=>body.replace('Report: launched /temp/','Report: launched '+path+'/');
  for(const path of ['/tmp','C:/temp','C:\\temp','\\\\server\\share']) {
    assert.deepEqual(snapshot(report(repo(path),path)).findings,[],path);
  }
  for(const path of ['temp','C:temp']) {
    assert.match(snapshot(repo(path)).findings.join(' '),/repoRoot must be absolute/);
    assert.match(snapshot(report(record,path)).findings.join(' '),/report launch receipt/);
  }
  assert.match(snapshot(record.replace('issuePath: '+root,'issuePath: /other')).findings.join(' '),/another session/);
});

test('advance checks main receipts and a real report outcome in order',t=>{
  const {start,save,snapshot}=session(t);
  save('GOAL',objective);
  const ready=start+entry('Goal: native active '+digest);
  for(const invalid of [
    ready.replace(gate(0),''),
    ready.replace('Report: launched','Report: failed'),
    ready.replace('Report: launched','Report: launched but failed'),
    ready.replace('phase-0.html','phase-0.html\n  - Report: failed'),
    ready.replace('/temp/phase-0.html','<missing>.html'),
    ready.replace('Phase 1 passed','Phase 1 passed for local delivery only'),
    ready.replace('Phase 1 passed','Phase 1 unmet')+'\n'+entry('Process: waive findings'),
    ready.replace(gate(1),'\x60\x60\x60\n'+gate(1)+'\n\x60\x60\x60'),
    ready+'\n'+entry('Gate: main Phase 0 unmet'),
    ready+'\n'+gate(0),
  ]) assert.equal(snapshot(invalid).ready,false,invalid);
  assert.equal(snapshot(ready+'\n'+entry('Gate: M01 Phase 1 unmet')).ready,true);
});

const proof='  - Verification: Full SP-01; targets met; proof session:3';
const ledger=`| Time | Validated state | Phase/correction | Command | Scope and purpose | Summary | Exit | Artifacts | Validity |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10:30 | candidate | 4 | npm test | navigation | 3% dropped frames | 0 | result | Valid |`;

function verified(t) {
  const s=session(t);
  s.save('GOAL',objective);
  s.save('PLAN','Current main phase: Phase 5\nCurrent milestone: session\n');
  const body=s.start.replace('milestoneId: M01','milestoneId: session')
    .replace('mainPhase: 2','mainPhase: 5').replace('main Phase 2','main Phase 5')+
    [entry('Goal: native active '+digest),gate(2),gate(3),gate(4),proof].join('\n');
  return {...s,body};
}

test('verification checks the selected policy, cited ledger rows and outcomes independently of exit zero',t=>{
  const {body,write,snapshot,save,preferences}=verified(t);
  const set=value=>write('evidence/session/verification.md',value);
  assert.equal(snapshot(body).ready,false);
  set(ledger);
  assert.equal(snapshot(body).ready,true);
  const transfer=body.replace('Driver: goal','Driver: test')+'\n'+entry('Goal: workflow test '+digest);
  assert.equal(snapshot(transfer).ready,true);
  assert.equal(snapshot(transfer.replace(entry('Goal: native active '+digest),'')).ready,false);
  for(const invalid of [
    body.replace('Full SP-01','Lite SP-01'),body.replace('SP-01','SP-02'),
    body+'\n  - Verification: targets unmet',
    body.replace('targets met','targets unmet'),body.replace('session:3','session:2'),
    body.replace(proof,''),body.replace('session:3','../other:3'),
    body+'\n'+entry('Gate: main Phase 4 unmet'),
    body.replace(entry('Goal: native active '+digest),'')+'\n'+entry('Goal: native active '+digest),
  ]) assert.equal(snapshot(invalid).ready,false,invalid);
  for(const invalid of [
    ledger.replace('Valid |','Historical |'),ledger.replace('| 0 |','| 1 |'),
    ledger.replace('| 4 |','| 3 |'),
    ledger.replace('3%','8%').replace('Valid |','Unmet |'),
    ledger+'\n| 10:31 | candidate | 4 | measure | latency | missed | 0 | log | Unmet |',
  ]) {
    set(invalid);
    assert.equal(snapshot(body).ready,false,invalid);
  }
  set(ledger);
  const milestone='evidence/M01/verification.md';
  save('PLAN','Current main phase: Phase 5\nCurrent milestone: session\n## Milestones\n- **M01 — change**\n');
  write(milestone,ledger.replace('Valid |','Unmet |'));
  assert.match(snapshot(body).findings.join(' '),/M01 has unmet/);
  write(milestone,ledger.replace('| 4 |','| 3 |'));
  assert.equal(snapshot(body).ready,true);
  const reuse=body.replace('session:3','M01:3');
  assert.equal(snapshot(reuse).ready,false);
  save('SESSION-PREFERENCES',preferences.replaceAll('Full','Lite'));
  assert.equal(snapshot(reuse.replace('Full SP-01','Lite SP-01')).ready,true);
});

test('a failed preflight never exposes complete or stops T3 as already closed',t=>{
  const {root,launch,body,snapshot,save,check}=verified(t);
  save('PLAN','Current main phase: complete\nCurrent milestone: session\n');
  const claim=body.replace('Driver: goal','Driver: test').replace('native active','workflow test')
    .replace('State: running','State: complete').replace('https://github.com/example/repo/issues/1','private')+
    '\n'+gate(5).replace('passed;','passed for local delivery only;')+'\n'+entry('Process: accept finding');
  const result=snapshot(claim);
  assert.equal(result.ready,false);
  assert.equal(result.state,'blocked');
  assert.equal(result.declaredState,'complete');
  assert.match(result.findings.join(' '),/GitHub issue/);
  assert.equal(check('session').status,1);
  const workflow=launch({project:root});
  assert.match(advance(workflow).options.brief,/inspect checker findings/);
  assert.throws(()=>advance(workflow,{thread:'bound',value:{action:'complete',evidence:'local only'}}),/disagrees/);
});

test('closure needs fresh verification, a clean approved checkpoint and matching tracking ref',t=>{
  const {root,body,write,save,snapshot,check,launch}=verified(t);
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
  const commit=()=>{
    git('-c','user.name=Test','-c','user.email=test@example.org','commit','--no-gpg-sign','--allow-empty','-qm','candidate');
    return git('rev-parse','HEAD');
  };
  const sha=commit(),push=()=>git('update-ref','refs/remotes/origin/main','HEAD');
  write('evidence/session/verification.md',ledger);
  const progress=Array.from({length:6},(_,n)=>'- [x] Phase '+n).join('\n');
  const plan='Current main phase: complete\nCurrent milestone: session\n## Session progress\n'+progress;
  const approve=entry('Human: approve commit on main; user in chat')+'\n'+entry(`Human: approve push ${sha} to origin/main; user in chat`);
  const close=gate(5)+'\n  - Checkpoint: '+sha;
  const complete=body.replace('Driver: goal','Driver: test').replace('native active','workflow test')
    .replace('State: running','State: complete\n- Open blockers and dispositions: none\n- Checkpoint policy: ask → origin/main; selected by user')+'\n'+approve+'\n'+close;
  save('PLAN',plan);
  const blocked=claim=>{
    const result=snapshot(claim);
    assert.equal(result.state,'blocked',JSON.stringify(result));
    assert.equal(result.ready,false);
  };
  blocked(complete);
  push();
  const ok=snapshot(complete);
  assert.equal(ok.state,'complete',JSON.stringify(ok.findings));
  assert.equal(ok.ready,true);
  assert.equal(check('session').status,0);
  for(const invalid of [
    complete.replace(approve,''),complete.replace('approve push','decline push'),
    complete.replace(approve,'')+'\n'+approve,
    complete.replace(approve,approve.split('\n').reverse().join('\n')),
    complete+'\n  - Checkpoint: pending',
    complete.replace('approve commit','decline commit'),complete.replace('origin/main','other/main'),
    complete.replace(approve,approve.replace(sha,'f'.repeat(40))+'\n'+approve.split('\n')[1]),
    complete.replace('main Phase 5\n- Mode','main Phase 4 recheck\n- Mode'),
    complete.replace('Driver: test','Driver: released').replace('Autonomous','Guided'),
    complete.replace('Checkpoint: '+sha,'Checkpoint: pending'),
    complete.replace('Phase 5 passed','Phase 5 passed for local delivery only'),
    complete.replace('changeId: none','changeId: active'),
    complete.replace('dispositions: none','dispositions: waiting'),
  ]) blocked(invalid);
  assert.equal(snapshot(complete.replace(approve,approve.replace('approve push','decline push')+'\n'+approve.split('\n')[1])).ready,true);
  const unchanged=complete.replace(/fixedPoint: .+/, 'fixedPoint: '+sha).replace(approve,'');
  assert.equal(snapshot(unchanged).ready,true);
  save('PLAN',plan+'\nCurrent OpenSpec change: still-open\n');
  blocked(complete);
  save('PLAN',plan);
  const repaired=complete+'\n'+entry('Gate: main Phase 4 unmet')+'\n'+gate(4)+'\n'+proof;
  blocked(repaired);
  assert.equal(snapshot(repaired+'\n'+close).ready,true);
  save('PLAN',plan.replace('complete','incomplete'));
  blocked(complete);
  save('PLAN',plan.replace('[x] Phase 5','[ ] Phase 5'));
  blocked(complete);
  save('PLAN',plan);
  const milestone=complete+'\n'+entry('Route: M01 Architecture and Simplicity; report evidence/M01/verification.md')+
    '\n'+entry('Gate: M01 Phase 5 passed; no change reason: existing spec');
  save('PLAN',plan+'\n## Milestones\n- **M01 — change** · `complete`\n  - OpenSpec ID: none');
  assert.equal(snapshot(milestone).ready,true);
  const reopened=milestone+'\n'+entry('Gate: M01 Phase 4 unmet');
  blocked(reopened);
  blocked(reopened+'\n'+entry('Process: adopted the revised instructions'));
  blocked(reopened+'\n'+entry('Process: previous Gate: M01 Phase 5 passed before regression'));
  blocked(milestone.replace('Gate: M01 Phase 5 passed;','Process: M01'));
  blocked(milestone.replace('Phase 5 passed; no change','Phase 5 passed locally; no change'));
  save('PLAN',plan);
  const workflow=launch({project:root});
  snapshot(complete.replace('State: complete','State: running'));
  advance(workflow);
  snapshot(complete);
  assert.equal(advance(workflow,{thread:'bound',value:{action:'complete',evidence:'confirmed'}}).state,'complete');
  writeFileSync(join(root,'unpublished.txt'),'new work');
  blocked(complete);
  git('add','unpublished.txt');
  blocked(complete);
  const revision=commit();
  push();
  blocked(complete);
  const latest=complete.replaceAll(sha,revision);
  blocked(latest);
  assert.equal(snapshot(latest.replace(approve.split('\n')[0],approve.split('\n')[0]+'\n'+entry('Human: approve commit on main; user approved the second correction'))).ready,true);
});
