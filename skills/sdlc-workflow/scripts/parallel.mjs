import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { assertUnlinked } from './deploy.mjs';

const marker = '.agents/parallel-development.json';
const runbooks = ['docs/architecture/parallel-development.md','docs/agents/parallel-development.md'];

function fingerprint(root, files) {
  if (!Array.isArray(files) || !files.length) throw Error('List the runbook and relevant setup files.');
  const hash = createHash('sha256');
  for (const file of files) {
    if (typeof file !== 'string' || file.split('/').some(part =>
      !part || part === '.' || part === '..' || /[\\:\0]/.test(part) || /^\.env(?:\.|$)/i.test(part)))
      throw Error('Use relative, non-secret paths with forward slashes.');
    const path = join(root,file);
    assertUnlinked(path,root);
    if (!statSync(path).isFile()) throw Error('Expected a file: '+file);
    const content = readFileSync(path,'utf8').replaceAll('\r\n','\n');
    if (!content.trim()) throw Error('Empty evidence: '+file);
    hash.update(JSON.stringify([file,content]));
  }
  return hash.digest('hex');
}

// A review record attests to repository configuration, never live service health.
export function parallelStatus(root) {
  const runbook = runbooks.find(path=>existsSync(join(root,path)));
  const path = join(root,marker);
  if (!existsSync(path)) return {status:runbook?'unverified':'missing',runbook};
  try {
    assertUnlinked(path,root);
    const {version,status,files,digest}=JSON.parse(readFileSync(path,'utf8'));
    if (version===1 && ['configured','not-applicable'].includes(status) &&
        fingerprint(root,files)===digest) return {status,files};
    return {status:'stale',reason:'Review record or evidence changed.'};
  } catch (error) {
    return {status:'stale',reason:error.message};
  }
}

export function recordReview(root,status,files) {
  if (!['configured','not-applicable'].includes(status))
    throw Error('Use configured or not-applicable after reviewing the repository checklist.');
  const record = {version:1,status,files,digest:fingerprint(root,files)};
  const path = join(root,marker);
  assertUnlinked(path,root);
  mkdirSync(dirname(path),{recursive:true});
  const temp=path+'.'+randomUUID();
  writeFileSync(temp,JSON.stringify(record,null,2)+'\n',{flag:'wx'});
  renameSync(temp,path);
}

if (import.meta.main) {
  const root=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
  const [status,...files]=process.argv.slice(2);
  if (status) recordReview(root,status,files);
  console.log(JSON.stringify(parallelStatus(root)));
}
