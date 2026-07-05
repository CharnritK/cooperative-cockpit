const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const STATIC_MVP_PATH = 'apps/static-mvp';
const STATIC_MVP_HANDOFF_MANIFEST_PATH = 'apps/static-mvp/handoff/manifest.json';

const REQUIRED_MANIFEST_SAFETY_PATTERNS = [
  { label: 'backend/API exclusion', pattern: /no backend (?:or|\/) API|no backend\/api/i },
  { label: 'authentication exclusion', pattern: /no authentication|no auth/i },
  { label: 'real AI exclusion', pattern: /no real ai|no ai\/model/i },
  { label: 'repository write exclusion', pattern: /no repository writes|repo writes are unavailable|writes no files/i },
  {
    label: 'external/runtime side-effect exclusion',
    pattern: /external\/runtime side effects .*blocked|no external\/runtime side effects/i,
  },
  { label: 'deployment exclusion', pattern: /no deployment|deployment.*blocked/i },
];

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function listFiles(dir) {
  const files = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(file));
    } else if (entry.isFile()) {
      files.push(file);
    }
  }

  return files;
}

function listRelativeFiles(dir) {
  return listFiles(dir)
    .map((file) => path.relative(dir, file).replace(/\\/g, '/'))
    .sort();
}

function computeTreeChecksum(dir) {
  const lines = listFiles(dir)
    .map((file) => {
      const relative = path.relative(dir, file).replace(/\\/g, '/');
      return `${sha256(fs.readFileSync(file))}  ${relative}`;
    })
    .sort();

  return `sha256:${sha256(Buffer.from(`${lines.join('\n')}\n`, 'utf8'))}`;
}

function computeStaticMvpTreeChecksum(root = path.resolve(__dirname, '..')) {
  return computeTreeChecksum(path.join(root, STATIC_MVP_PATH));
}

function normalizeInventoryPath(rawPath) {
  if (typeof rawPath !== 'string' || rawPath.trim() === '') {
    return { error: `invalid inventory path ${JSON.stringify(rawPath)}` };
  }

  if (rawPath.includes('\\')) {
    return { error: `inventory path must use POSIX separators: ${rawPath}` };
  }

  if (path.posix.isAbsolute(rawPath)) {
    return { error: `inventory path must be relative: ${rawPath}` };
  }

  const normalized = path.posix.normalize(rawPath);
  if (normalized === '.' || normalized.startsWith('../') || normalized === '..') {
    return { error: `inventory path must stay inside ${STATIC_MVP_PATH}: ${rawPath}` };
  }

  if (normalized !== rawPath) {
    return { error: `inventory path must already be normalized: ${rawPath}` };
  }

  return { normalized };
}

function validateStaticMvpManifestObject(manifest, actualFiles) {
  const errors = [];
  const files = manifest && manifest.files;

  if (!Array.isArray(files) || files.length === 0) {
    errors.push(`${STATIC_MVP_HANDOFF_MANIFEST_PATH} files must be a non-empty array`);
    return errors;
  }

  const normalizedFiles = [];
  const seen = new Set();

  for (const rawPath of files) {
    const result = normalizeInventoryPath(rawPath);
    if (result.error) {
      errors.push(`${STATIC_MVP_HANDOFF_MANIFEST_PATH}: ${result.error}`);
      continue;
    }

    if (seen.has(result.normalized)) {
      errors.push(`${STATIC_MVP_HANDOFF_MANIFEST_PATH}: duplicate inventory path ${result.normalized}`);
      continue;
    }

    seen.add(result.normalized);
    normalizedFiles.push(result.normalized);
  }

  if (!seen.has('handoff/manifest.json')) {
    errors.push(`${STATIC_MVP_HANDOFF_MANIFEST_PATH} must list itself as part of the static MVP handoff inventory`);
  }

  if (Array.isArray(actualFiles)) {
    const actualSet = new Set(actualFiles);
    for (const file of normalizedFiles) {
      if (!actualSet.has(file)) {
        errors.push(`${STATIC_MVP_HANDOFF_MANIFEST_PATH}: listed file is missing from ${STATIC_MVP_PATH}: ${file}`);
      }
    }

    for (const file of actualFiles) {
      if (!seen.has(file)) {
        errors.push(`${STATIC_MVP_HANDOFF_MANIFEST_PATH}: app file is missing from inventory: ${file}`);
      }
    }
  }

  const safetyText = [
    ...((manifest && manifest.non_goals) || []),
    ...((manifest && manifest.safety_constraints) || []),
  ].join('\n');

  for (const { label, pattern } of REQUIRED_MANIFEST_SAFETY_PATTERNS) {
    if (!pattern.test(safetyText)) {
      errors.push(`${STATIC_MVP_HANDOFF_MANIFEST_PATH}: missing safety constraint for ${label}`);
    }
  }

  return errors;
}

function validateStaticMvpHandoffManifest(root = path.resolve(__dirname, '..')) {
  const appRoot = path.join(root, STATIC_MVP_PATH);
  const manifestPath = path.join(root, STATIC_MVP_HANDOFF_MANIFEST_PATH);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const actualFiles = listRelativeFiles(appRoot);

  return validateStaticMvpManifestObject(manifest, actualFiles);
}

module.exports = {
  REQUIRED_MANIFEST_SAFETY_PATTERNS,
  STATIC_MVP_HANDOFF_MANIFEST_PATH,
  STATIC_MVP_PATH,
  computeStaticMvpTreeChecksum,
  computeTreeChecksum,
  listFiles,
  listRelativeFiles,
  normalizeInventoryPath,
  sha256,
  validateStaticMvpHandoffManifest,
  validateStaticMvpManifestObject,
};
