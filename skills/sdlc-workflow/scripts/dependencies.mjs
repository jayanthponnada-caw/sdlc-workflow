// Direct routes plus the setup and compatibility skills used by those routes.
export const groups = {
  core: [
    'chief-of-staff', 'engineering-principles', 'ponytail', 'ponytail-review', 'thermos',
    'thermo-nuclear-review', 'thermo-nuclear-code-quality-review',
    'code-review', 'codebase-design', 'setup-ts-deep-modules', 'grilling', 'improve-codebase-architecture',
    'openspec-ff-change', 'openspec-continue-change', 'openspec-apply-change',
    'openspec-verify-change', 'openspec-sync-specs', 'openspec-archive-change',
  ],
  parallel: ['parallel-development'],
  map: ['wayfinder', 'research', 'domain-modeling'],
  frontend: ['impeccable', 'emil-design-eng', 'choreograph', 'prototype'],
  companion: [
    'sdlc-workflow', 't3-workflows', 'setup-matt-pocock-skills', 'triage',
    'diagnosing-bugs', 'grill-with-docs', 'handoff', 'retro', 'tdd', 'writing-for-agents',
    'openspec', 'openspec-propose', 'openspec-bulk-archive-change', 'openspec-explore',
    'openspec-new-change', 'openspec-onboard', 'openspec-update-change',
  ],
};
export const bundled = Object.values(groups).flat();
export const owned = ['sdlc-workflow', 'engineering-principles', 'parallel-development'];
export const sources = {
  'Fission-AI/OpenSpec': bundled.filter(name => name.startsWith('openspec')),
  'poteto/plugins/thermos': ['thermos','thermo-nuclear-review','thermo-nuclear-code-quality-review'],
  'DietrichGebert/ponytail': ['ponytail','ponytail-review'],
  'emilkowalski/skills': ['emil-design-eng','choreograph'],
  'pbakaus/impeccable': ['impeccable'],
  'mattpocock/skills': [
    'chief-of-staff',
    'code-review', 'codebase-design', 'setup-ts-deep-modules', 'grilling', 'improve-codebase-architecture',
    'wayfinder', 'research', 'domain-modeling', 'prototype', 'setup-matt-pocock-skills', 'triage',
    'diagnosing-bugs', 'grill-with-docs', 'handoff', 'retro', 'tdd', 'writing-for-agents',
  ],
};
export const repository = 'jayanthponnada-caw/sdlc-workflow';
export const supportsOpenSpec = version => /^\d+\.\d+\.\d+$/.test(version) &&
  version.localeCompare('2.4.1', 'en', {numeric: true}) >= 0;


export function skillName(text) {
  const header = text.split(/^---\s*$/m)[1];
  const value = header?.match(/^name:[ \t]*(.*)$/m)?.[1].trim();
  return value?.replace(/^(["'])(.*)\1$/, '$2');
}
