import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

// Exercise the shipped generator. Only the host primitives are replaced.
let run;
globalThis.Schema=new Proxy({},{get:()=>()=>{}});
globalThis.Effect={fn:fn=>fn, gen:fn=>fn(), try:fn=>fn};
globalThis.T3={
  workflow:(_,options,body)=>{ assert.equal(options.version,5); run=body; },
  within:(_key,_options,body)=>body,
  *title(){},
  *step(name,_options,read){return yield {name,read};},
  *agent(name,options){return yield {name,options};},
};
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
