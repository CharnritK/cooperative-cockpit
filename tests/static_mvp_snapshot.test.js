const assert = require('node:assert/strict');

const {
  normalizeInventoryPath,
  validateStaticMvpManifestObject,
} = require('../scripts/static_mvp_snapshot');

function test(name, fn) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    console.error(error);
    process.exitCode = 1;
  }
}

const actualFiles = [
  'BUILD_SPEC.md',
  'QA_CHECKLIST.md',
  'README.md',
  'handoff/handoff-placeholder.json',
  'handoff/manifest.json',
  'index.html',
  'src/app.js',
];

const safeManifest = {
  files: actualFiles,
  non_goals: [
    'No backend or API integration',
    'No authentication',
    'No real AI execution',
    'No repository writes',
    'No external/runtime side effects; browser-local non-persistent UI state only',
    'No deployment',
  ],
  safety_constraints: [
    'External/runtime side effects are blocked; browser-local non-persistent UI state is allowed for selection, validation feedback, and preview controls only.',
    'Repo writes are unavailable in app; handoff remains preview-only and writes no files.',
  ],
};

test('normalizes only safe static MVP manifest paths', () => {
  assert.equal(normalizeInventoryPath('src/app.js').normalized, 'src/app.js');
  assert.match(normalizeInventoryPath('../secrets.env').error, /stay inside/);
  assert.match(normalizeInventoryPath('/absolute/path').error, /relative/);
  assert.match(normalizeInventoryPath('src\\app.js').error, /POSIX/);
  assert.match(normalizeInventoryPath('src/../app.js').error, /normalized/);
});

test('accepts a complete bounded static MVP manifest', () => {
  assert.deepEqual(validateStaticMvpManifestObject(safeManifest, actualFiles), []);
});

test('rejects missing, extra, unsafe, and under-scoped static MVP manifest evidence', () => {
  const badManifest = {
    files: [
      'index.html',
      '../outside.txt',
      'src/app.js',
      'src/app.js',
      'missing.js',
    ],
    non_goals: [
      'No backend or API integration',
    ],
    safety_constraints: [],
  };
  const errors = validateStaticMvpManifestObject(badManifest, actualFiles);

  assert(errors.some((error) => error.includes('stay inside')));
  assert(errors.some((error) => error.includes('duplicate inventory path src/app.js')));
  assert(errors.some((error) => error.includes('listed file is missing')));
  assert(errors.some((error) => error.includes('app file is missing from inventory: BUILD_SPEC.md')));
  assert(errors.some((error) => error.includes('must list itself')));
  assert(errors.some((error) => error.includes('authentication exclusion')));
  assert(errors.some((error) => error.includes('real AI exclusion')));
  assert(errors.some((error) => error.includes('repository write exclusion')));
});
