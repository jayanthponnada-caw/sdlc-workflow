import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { assertUnlinked } from './deploy.mjs';

export function wikiStatus(root, { initialize = false } = {}) {
  const index = join(root, '.scratch', 'wiki', 'index.md');
  try {
    assertUnlinked(index, root);
  } catch (error) {
    if (initialize) throw error;
    return 'needs review';
  }
  const file = lstatSync(index, { throwIfNoEntry: false });
  if (file) return file.isFile() && readFileSync(index, 'utf8').trim() ? 'ready' : 'incomplete';
  if (!initialize) return 'missing';
  mkdirSync(dirname(index), { recursive: true });
  writeFileSync(index, '# Project wiki\n\nLink dated project lessons here with a one-line summary and source. Keep private session notes out of the wiki.\n', { flag: 'wx' });
  return 'ready';
}
