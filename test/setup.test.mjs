import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {parallelStatus,recordReview} from '../skills/sdlc-workflow/scripts/parallel.mjs';
import {location,projectLock} from '../skills/sdlc-workflow/scripts/scope.mjs';

function checkout(t) {
  const root=mkdtempSync(join(tmpdir(),'sdlc project '));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  execFileSync('git',['init','-q',root]);
  return root;
}

test('project installs resolve to this checkout, and reject another checkout', t=>{
  const root=checkout(t), other=checkout(t), skills=join(root,'.agents','skills');
  const script=resolve('skills/sdlc-workflow/scripts/scope.mjs');
  const probe=cwd=>execFileSync(process.execPath,['--input-type=module','-e',
    "import {pathToFileURL} from 'node:url';const {location}=await import(pathToFileURL(process.argv[1]));console.log(JSON.stringify(location(process.argv[2])))",
    script,skills],{cwd,encoding:'utf8',stdio:'pipe'});
  assert.deepEqual(JSON.parse(probe(root)),{skills,project:root,agent:'.agents'});
  assert.throws(()=>probe(other),/checkout where it was installed/);
  assert.equal(location(skills,root).project,undefined);
});

test('only managed lock entries change and unsupported locks fail closed', t=>{
  const root=checkout(t), scratch=checkout(t);
  const save=(dir,data)=>writeFileSync(join(dir,'skills-lock.json'),JSON.stringify(data));
  const entry={computedHash:'new',source:'example/skills'};
  save(root,{version:2,skills:{other:entry,test:{computedHash:'old'}}});
  save(scratch,{version:2,skills:{test:entry}});
  assert.deepEqual(projectLock(root,scratch,['test']).lock.skills,{other:entry,test:entry});
  assert.throws(()=>projectLock(root,scratch,['absent']),/Missing staged/);
  save(root,{version:3,skills:{}});
  assert.throws(()=>projectLock(root,scratch,['test']),/Unsupported/);
});

test('parallel status needs review and expires when evidence changes', t=>{
  const root=checkout(t), book='docs/agents/parallel-development.md';
  mkdirSync(join(root,'docs/agents'),{recursive:true});
  const status=()=>parallelStatus(root).status;
  assert.equal(status(),'missing');
  writeFileSync(join(root,book),'# Setup');
  assert.equal(status(),'unverified');
  assert.ok(!existsSync(join(root,'.agents')));
  assert.throws(()=>recordReview(root,'configured',[]));
  assert.throws(()=>recordReview(root,'configured',['../outside']));
  assert.throws(()=>recordReview(root,'configured',['.env.local']));
  writeFileSync(join(root,'setup.js'),'start()\r\n');
  recordReview(root,'configured',[book,'setup.js']);
  assert.equal(status(),'configured');
  writeFileSync(join(root,'setup.js'),'start()\n');
  assert.equal(status(),'configured');
  writeFileSync(join(root,'setup.js'),'different()');
  assert.equal(status(),'stale');
  recordReview(root,'not-applicable',[book]);
  assert.equal(status(),'not-applicable');
  rmSync(join(root,book));
  assert.equal(status(),'stale');
  writeFileSync(join(root,'.agents/parallel-development.json'),'invalid');
  assert.equal(status(),'stale');
});
