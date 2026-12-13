import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bundled, groups, owned, repository, sources, supportsOpenSpec, skillName } from '../skills/sdlc-workflow/scripts/dependencies.mjs';
import { assertUnlinked, changesFor, deploy, validateSkill } from '../skills/sdlc-workflow/scripts/deploy.mjs';

test('every managed name has one provider', () => {
  assert.ok(groups.core.includes('chief-of-staff'));
  assert.ok(sources['mattpocock/skills'].includes('chief-of-staff'));
  const names = [...owned, ...Object.values(sources).flat(), 't3-workflows'];
  assert.deepEqual(names.sort(), [...bundled].sort());
  assert.equal(new Set(names).size, names.length);
  for (const name of owned) validateSkill(join('skills',name),name);
  assert.throws(()=>validateSkill(join('skills',owned[0]),'wrong'));
});

test('reject unsupported or malformed CLI versions', () => {
  for (const v of ['1.14.1','2.4.0','2.4.1-rc','2.5.0x']) assert.equal(supportsOpenSpec(v),false);
  for (const v of ['2.4.1','2.11.0','3.0.0']) assert.equal(supportsOpenSpec(v),true);
});

test('deploy once, skip equal trees and retain the previous local version', t => {
  const root=mkdtempSync(join(tmpdir(),'sdlc-test-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const source=join(root,'source'), target=join(root,'user','skill'), backup=join(root,'backup');
  const targets=[{source,target,name:'skill'}];
  mkdirSync(source);
  writeFileSync(join(source,'SKILL.md'),'initial');
  deploy(changesFor(targets),backup);
  assert.deepEqual(changesFor(targets),[]);
  writeFileSync(join(target,'notes'),'local');
  writeFileSync(join(source,'SKILL.md'),'new');
  deploy(changesFor(targets),backup);
  assert.deepEqual(changesFor(targets),[]);
  assert.equal(readFileSync(join(target,'SKILL.md'),'utf8'),'new');
  assert.equal(readFileSync(join(backup,'skill','notes'),'utf8'),'local');
  assert.equal(readFileSync(join(backup,'skill','SKILL.md'),'utf8'),'initial');
});

test('the Skills CLI command and follow-up prompt agree across all entry points', () => {
  const command='npx skills@latest add '+repository+' --skill sdlc-workflow';
  const prompt='$sdlc-workflow Set up this repository. Install missing workflow dependencies and update any that are out of date. Reuse existing settings and ask me about any missing choices. Verify setup, report what changed, and stop before starting a task.';
  for (const file of ['README.md','docs/index.html','skills/sdlc-workflow/references/init.md']) {
    const text=readFileSync(file,'utf8');
    assert.ok(text.includes(command),file);
    assert.ok(!text.includes(command+" -g -y"),file);
    assert.ok(text.indexOf(prompt)>text.indexOf(command),file);
  }
});

test('frontmatter uses the full skill name', () => {
  for (const name of ['prototype','"prototype"',"'prototype'"])
    assert.equal(skillName('---\nname: '+name+'\n---\n'),'prototype');
  assert.notEqual(skillName('---\nname: prototype.other\n---\n'),'prototype');
});

test('a linked directory cannot redirect project setup or installation', t => {
  const root=mkdtempSync(join(tmpdir(),'sdlc-links-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const linked=join(root,'docs'), outside=join(root,'elsewhere');
  mkdirSync(outside);
  symlinkSync(outside,linked,process.platform==='win32'?'junction':'dir');
  assert.throws(()=>assertUnlinked(join(linked,'agents','domain.md'),root),/linked destination/);
});
