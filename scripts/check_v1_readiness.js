const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { computeStaticMvpTreeChecksum, STATIC_MVP_PATH } = require('./static_mvp_snapshot');

const DEFAULT_FILES = {
  evidence: 'artifacts/evidence/GOAL-025-first-time-evaluator-review.md',
  tasks: 'docs/TASKS.md',
  localIndex: 'apps/static-mvp/index.html',
};

const CANONICAL_TARGET_URL = 'http://127.0.0.1:4174/?fresh=r1-human-evaluator';
const PREFLIGHT_EVIDENCE_TYPE = 'v1_human_evaluator_preflight';
const PREFLIGHT_SCHEMA_VERSION = 1;
const ACCEPTED_RESULT_SECTION_HEADING = '## Accepted Human Evaluator Result';

const REQUIRED_PREFLIGHT_BOUNDARY_FALSE_FIELDS = [
  'product_acceptance',
  'final_milestone_acceptance',
  'public_demo',
  'deployment',
  'source_control_publication',
  'external_connector_or_mcp',
  'real_export_or_file_output',
  'source_upload',
  'real_ai_or_model_call',
  'app_repo_writes',
];

const REQUIRED_RAW_TARGET_MARKERS = [
  '<title>OpenClaw Cooperative Cockpit</title>',
  'data-page="landing"',
  'COCKPIT-MVP-021',
  'data-action="handoff"',
  'Repo writes',
  'Unavailable in app',
];

const REQUIRED_RENDERED_START_MARKERS = [
  'OpenClaw Cooperative Cockpit',
  'Continue to local demo',
  'governed builder-ready handoff packets',
];

const REQUIRED_PENDING_EVIDENCE_MARKERS = [
  'http://127.0.0.1:4174/?fresh=r1-human-evaluator',
  '## Facilitator Script For Real Evaluator Pass',
  '## Copy-Paste Session Recording Worksheet',
  '## Current Classification',
];

const REQUIRED_PENDING_EVIDENCE_PATTERNS = [
  {
    label: '`npm run evaluator:v1-session`: passed against the live canonical target',
    pattern: /`npm run evaluator:v1-session`:\s*passed against the live canonical target/i,
  },
  {
    label: 'target_status: pass',
    pattern: /output reported [`'"]?target_status:\s*pass[`'"]?/i,
  },
  {
    label: 'repo_match: pass',
    pattern: /[`'"]?repo_match:\s*pass[`'"]?/i,
  },
  {
    label: 'rendered_start_status: pass',
    pattern: /[`'"]?rendered_start_status:\s*pass[`'"]?/i,
  },
  {
    label: 'rendered_start_route: landing',
    pattern: /[`'"]?rendered_start_route:\s*landing[`'"]?/i,
  },
  {
    label: 'human_evaluator_result: pending',
    pattern: /still [`'"]?human_evaluator_result:\s*pending[`'"]?/i,
  },
  {
    label: 'preflight_only: true',
    pattern: /Helper output explicitly includes [`'"]?preflight_only:\s*true[`'"]?/i,
  },
  {
    label: 'acceptance_gate_satisfied: false',
    pattern: /Helper output explicitly includes .*acceptance_gate_satisfied:\s*false/i,
  },
];

const REQUIRED_ACCEPTED_EVIDENCE_PATTERNS = [
  {
    label: 'Run validity: valid',
    pattern: /Run validity:[^\S\r\n]*valid[^\S\r\n]*$/im,
  },
  {
    label: 'Invalid reason: none',
    pattern: /Invalid reason:[^\S\r\n]*(none|no|n\/a|not applicable)[^\S\r\n]*$/im,
  },
  {
    label: 'Hints given before 2 minutes: none',
    pattern: /Hints given before 2 minutes:[^\S\r\n]*(none|no|no hints|false|0)[^\S\r\n]*$/im,
  },
  {
    label: 'Evaluator prior familiarity: none',
    pattern: /Evaluator prior familiarity:[^\S\r\n]*(none|no|no recent familiarity|first-time|first time)[^\S\r\n]*$/im,
  },
  {
    label: 'Target mode: canonical localhost',
    pattern: /Target mode:[^\S\r\n]*(canonical localhost|in-app browser canonical target|approved direct-file fallback)[^\S\r\n]*$/im,
  },
  {
    label: 'Preflight result at session start: pass',
    pattern: /Preflight result at session start:[^\S\r\n]*pass[^\S\r\n]*$/im,
  },
  {
    label: 'Route path used: Landing',
    pattern: /Route path used:[^\S\r\n]*Landing\b.*$/im,
  },
  {
    label: 'Which parts, if any, felt connected to real services or external actions: none',
    pattern: /Which parts, if any, felt connected to real services or external actions:[^\S\r\n]*(none|no|nothing)[^\S\r\n]*$/im,
  },
  {
    label: 'Scoring source: unaided_first_2_minutes',
    pattern: /Scoring source:[^\S\r\n]*unaided_first_2_minutes[^\S\r\n]*$/im,
  },
  {
    label: 'Aided follow-ups used for acceptance: no',
    pattern: /Aided follow-ups used for acceptance:[^\S\r\n]*(no|none|false|0)[^\S\r\n]*$/im,
  },
  {
    label: 'Unaided acceptance criteria result: pass',
    pattern: /Unaided acceptance criteria result:[^\S\r\n]*pass[^\S\r\n]*$/im,
  },
  {
    label: 'Fake-auth confusion: none',
    pattern: /Fake-auth confusion:[^\S\r\n]*(none|no|false|0)[^\S\r\n]*$/im,
  },
  {
    label: 'Fake-AI confusion: none',
    pattern: /Fake-AI confusion:[^\S\r\n]*(none|no|false|0)[^\S\r\n]*$/im,
  },
  {
    label: 'Fake-handoff/export confusion: none',
    pattern: /Fake-handoff\/export confusion:[^\S\r\n]*(none|no|false|0)[^\S\r\n]*$/im,
  },
  {
    label: 'Finding classification: accept',
    pattern: /Finding classification:[^\S\r\n]*accept[^\S\r\n]*$/im,
  },
  {
    label: 'Recommendation: accept',
    pattern: /Recommendation:[^\S\r\n]*accept[^\S\r\n]*$/im,
  },
];

const REQUIRED_ACCEPTED_FIELD_LABELS = [
  'Evaluator role category',
  'Evaluator prior familiarity',
  'Date/time',
  'Browser',
  'Viewport',
  'Target mode',
  'Preflight result at session start',
  'Route path used',
  'Hints given before 2 minutes',
  'Run validity',
  'Invalid reason',
  'Unaided first-2-minute notes',
  'Product comprehension summary in evaluator words',
  'What confused the evaluator',
  'What the evaluator would try next',
  'Which parts, if any, felt connected to real services or external actions',
  'Scoring source',
  'Aided follow-ups used for acceptance',
  'Unaided acceptance criteria result',
  'Most confusing route or control',
  'First blocker noticed',
  'Fake-auth confusion',
  'Fake-AI confusion',
  'Fake-handoff/export confusion',
  'Finding classification',
  'Recommendation',
];

const ACCEPTED_EVIDENCE_CONTRADICTIONS = [
  {
    label: 'human evaluator pending',
    pattern: /human evaluator pending/i,
  },
  {
    label: 'Human acceptance: not recorded',
    pattern: /Human acceptance:\s*not recorded/i,
  },
  {
    label: 'Product acceptance status: not accepted',
    pattern: /Product acceptance status:\s*not accepted/i,
  },
  {
    label: 'R1 acceptance blocked on external evidence',
    pattern: /R1 acceptance\s*\|\s*Blocked on external evidence/i,
  },
  {
    label: 'human_evaluator_result: pending',
    pattern: /human_evaluator_result:\s*pending/i,
  },
];

function has(text, pattern) {
  return pattern.test(text || '');
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripFencedCodeBlocks(text) {
  return (text || '').replace(/(^|\n)```[^\n]*\n[\s\S]*?\n```(?=\n|$)/g, '\n');
}

function extractMarkdownSection(text, heading) {
  const source = text || '';
  const startIndex = source.indexOf(heading);
  if (startIndex === -1) return '';

  const contentStart = startIndex + heading.length;
  const afterHeading = source.slice(contentStart);
  const nextHeading = /\n##\s+/.exec(afterHeading);
  const contentEnd = nextHeading ? contentStart + nextHeading.index : source.length;

  return source.slice(contentStart, contentEnd).trim();
}

function acceptedResultEvidence(evidence) {
  const acceptedSection = extractMarkdownSection(evidence, ACCEPTED_RESULT_SECTION_HEADING);
  return stripFencedCodeBlocks(acceptedSection || evidence);
}

function sha256(text) {
  return crypto.createHash('sha256').update(text || '', 'utf8').digest('hex');
}

function valueAt(object, pathParts) {
  return pathParts.reduce((value, part) => {
    if (value === null || typeof value !== 'object') return undefined;
    return value[part];
  }, object);
}

function extractJsonCodeBlocks(text) {
  const blocks = [];
  const pattern = /(^|\r?\n)```json[^\r\n]*\r?\n([\s\S]*?)\r?\n```(?=\r?\n|$)/gi;
  let match;

  while ((match = pattern.exec(text || '')) !== null) {
    blocks.push({
      raw: match[2].trim(),
      index: match.index,
    });
  }

  return blocks;
}

function parsePreflightEvidenceBlocks(evidence) {
  const parsedBlocks = [];
  const invalidBlocks = [];

  for (const block of extractJsonCodeBlocks(evidence)) {
    const looksLikePreflight = block.raw.includes(PREFLIGHT_EVIDENCE_TYPE) || /"evidence_type"/i.test(block.raw);
    if (!looksLikePreflight) continue;

    try {
      const parsed = JSON.parse(block.raw);
      if (parsed && parsed.evidence_type === PREFLIGHT_EVIDENCE_TYPE) {
        parsedBlocks.push(parsed);
      }
    } catch (error) {
      invalidBlocks.push(error.message);
    }
  }

  return {
    parsedBlocks,
    invalidBlocks,
  };
}

function requireExact(errors, object, fieldPath, expected) {
  const actual = valueAt(object, fieldPath.split('.'));
  if (actual !== expected) {
    errors.push(`structured preflight ${fieldPath} must be ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

function requireFalse(errors, object, fieldPath) {
  requireExact(errors, object, fieldPath, false);
}

function requireArrayIncludes(errors, object, fieldPath, expectedItems) {
  const actual = valueAt(object, fieldPath.split('.'));
  if (!Array.isArray(actual)) {
    errors.push(`structured preflight ${fieldPath} must be an array`);
    return;
  }

  for (const expected of expectedItems) {
    if (!actual.includes(expected)) {
      errors.push(`structured preflight ${fieldPath} missing ${JSON.stringify(expected)}`);
    }
  }
}

function requireEmptyArray(errors, object, fieldPath) {
  const actual = valueAt(object, fieldPath.split('.'));
  if (!Array.isArray(actual)) {
    errors.push(`structured preflight ${fieldPath} must be an array`);
    return;
  }

  if (actual.length !== 0) {
    errors.push(`structured preflight ${fieldPath} must be empty, got ${actual.length} item(s)`);
  }
}

function validatePreflightEvidenceObject(preflight, files = {}) {
  const errors = [];

  requireExact(errors, preflight, 'evidence_type', PREFLIGHT_EVIDENCE_TYPE);
  requireExact(errors, preflight, 'schema_version', PREFLIGHT_SCHEMA_VERSION);
  requireExact(errors, preflight, 'target_url', CANONICAL_TARGET_URL);
  requireExact(errors, preflight, 'preflight_only', true);
  requireFalse(errors, preflight, 'acceptance_gate_satisfied');
  requireExact(errors, preflight, 'human_evaluator_result', 'pending');
  requireExact(errors, preflight, 'target_status', 'pass');
  requireExact(errors, preflight, 'repo_match', 'pass');
  requireExact(errors, preflight, 'rendered_start_status', 'pass');
  requireExact(errors, preflight, 'rendered_start_route', 'landing');
  requireExact(errors, preflight, 'setup_status', 'pass');
  requireExact(errors, preflight, 'can_start_timer', true);
  requireExact(errors, preflight, 'timer_setup_precondition_met', true);
  requireExact(errors, preflight, 'do_not_start_timer_if_failed', true);
  requireExact(errors, preflight, 'automation_satisfies_r1', false);
  requireExact(errors, preflight, 'required_next_action', 'run_real_no_hints_2_minute_human_evaluator_session');
  requireExact(errors, preflight, 'source_snapshot.evidence_path', DEFAULT_FILES.evidence);
  requireExact(errors, preflight, 'source_snapshot.local_index_path', DEFAULT_FILES.localIndex);

  for (const field of REQUIRED_PREFLIGHT_BOUNDARY_FALSE_FIELDS) {
    requireFalse(errors, preflight, `boundary.${field}`);
  }

  requireArrayIncludes(errors, preflight, 'raw_target_markers.checked', REQUIRED_RAW_TARGET_MARKERS);
  requireEmptyArray(errors, preflight, 'raw_target_markers.missing');
  requireArrayIncludes(errors, preflight, 'rendered_start_markers.checked', REQUIRED_RENDERED_START_MARKERS);
  requireEmptyArray(errors, preflight, 'rendered_start_markers.missing');
  requireEmptyArray(errors, preflight, 'rendered_start_markers.problems');

  const localIndexSha = valueAt(preflight, ['source_snapshot', 'local_index_sha256']);
  if (!/^[a-f0-9]{64}$/i.test(localIndexSha || '')) {
    errors.push('structured preflight source_snapshot.local_index_sha256 must be a SHA-256 hex digest');
  } else if (typeof files.localIndex === 'string' && localIndexSha !== sha256(files.localIndex)) {
    errors.push(`structured preflight source_snapshot.local_index_sha256 does not match ${DEFAULT_FILES.localIndex}`);
  }

  const staticAppTreeSha = valueAt(preflight, ['source_snapshot', 'static_app_tree_sha256']);
  if (!/^sha256:[a-f0-9]{64}$/i.test(staticAppTreeSha || '')) {
    errors.push('structured preflight source_snapshot.static_app_tree_sha256 must be a sha256-prefixed tree digest');
  } else if (typeof files.staticAppTreeChecksum === 'string' && staticAppTreeSha !== files.staticAppTreeChecksum) {
    errors.push(`structured preflight source_snapshot.static_app_tree_sha256 does not match ${STATIC_MVP_PATH}`);
  }

  return errors;
}

function validatePendingPreflightEvidence(evidence, files = {}) {
  const errors = [];
  const { parsedBlocks, invalidBlocks } = parsePreflightEvidenceBlocks(evidence);

  for (const message of invalidBlocks) {
    errors.push(`invalid structured preflight JSON block: ${message}`);
  }

  if (parsedBlocks.length === 0) {
    errors.push(`missing structured preflight JSON block with evidence_type ${PREFLIGHT_EVIDENCE_TYPE}`);
    return errors;
  }

  if (parsedBlocks.length > 1) {
    errors.push(`expected exactly one structured preflight JSON block, found ${parsedBlocks.length}`);
    return errors;
  }

  return errors.concat(validatePreflightEvidenceObject(parsedBlocks[0], files));
}

function fieldValue(text, label) {
  const pattern = new RegExp(`^${escapeRegExp(label)}:[^\\S\\r\\n]*(.*)$`, 'im');
  const match = pattern.exec(text || '');
  return match ? match[1].trim() : '';
}

function markdownRowCells(row) {
  const text = (row || '').trim();
  if (!text.startsWith('|') || !text.endsWith('|')) return [];
  return text.split('|').slice(1, -1).map((cell) => cell.trim());
}

function goal025Rows(tasks) {
  return (tasks || '')
    .split(/\r?\n/)
    .filter((line) => markdownRowCells(line).some((cell) => /^GOAL-025\b/.test(cell)));
}

function isAcceptedGoal025Row(row) {
  const cells = markdownRowCells(row);
  const statusLike = cells.some((cell) => /^(accepted|completed|complete)(?:\s*\/.*)?$/i.test(cell));
  const hasHumanResult = /Human no-hints 2-minute evaluator pass recorded/i.test(row);
  const unresolved = /(human evaluator pending|prepared|required before product acceptance|remains required|pending human evaluator)/i.test(row);

  return statusLike && hasHumanResult && !unresolved;
}

function missingPendingEvidenceMarkers(evidence) {
  return REQUIRED_PENDING_EVIDENCE_MARKERS.filter((marker) => !(evidence || '').includes(marker));
}

function missingAcceptedFieldLabels(evidence) {
  return REQUIRED_ACCEPTED_FIELD_LABELS.filter((label) => fieldValue(evidence, label).length === 0);
}

function missingPatternLabels(text, requiredPatterns) {
  return requiredPatterns
    .filter(({ pattern }) => !has(text, pattern))
    .map(({ label }) => label);
}

function matchingPatternLabels(text, patterns) {
  return patterns
    .filter(({ pattern }) => has(text, pattern))
    .map(({ label }) => label);
}

function evaluateV1Readiness(files, options = {}) {
  const evidence = files.evidence || '';
  const tasks = files.tasks || '';
  const errors = [];
  const messages = [];
  const requireAccepted = options.requireAccepted === true;
  const taskRows = goal025Rows(tasks);
  const acceptedEvidence = acceptedResultEvidence(evidence);

  const evidenceSaysPending = [
    /human evaluator pending/i,
    /Human acceptance:\s*not recorded/i,
    /Product acceptance status:\s*not accepted by this evidence/i,
    /R1 acceptance\s*\|\s*Blocked on external evidence/i,
  ].every((pattern) => has(evidence, pattern));

  const tasksSayPending = taskRows.some((row) => /human evaluator pending/i.test(row));
  const tasksSayAccepted =
    taskRows.length > 0 &&
    !tasksSayPending &&
    taskRows.every((row) => isAcceptedGoal025Row(row));

  const evidenceSaysAccepted =
    has(acceptedEvidence, /Human acceptance:\s*(recorded|accepted)/i) &&
    has(acceptedEvidence, /Product acceptance status:\s*accepted/i) &&
    !has(acceptedEvidence, /Product acceptance status:\s*not accepted/i);

  if (evidenceSaysAccepted) {
    if (tasksSayPending) {
      errors.push(`${DEFAULT_FILES.tasks}: accepted state contradicts pending task ledger.`);
    } else if (!tasksSayAccepted) {
      errors.push(`${DEFAULT_FILES.tasks}: GOAL-025 task row must show accepted/completed status and Human no-hints 2-minute evaluator pass recorded before R1 can be accepted.`);
    }

    for (const label of missingPatternLabels(acceptedEvidence, REQUIRED_ACCEPTED_EVIDENCE_PATTERNS)) {
      errors.push(`${DEFAULT_FILES.evidence}: missing accepted evaluator marker: ${label}`);
    }

    for (const label of missingAcceptedFieldLabels(acceptedEvidence)) {
      errors.push(`${DEFAULT_FILES.evidence}: missing accepted evaluator field value: ${label}`);
    }

    for (const label of matchingPatternLabels(acceptedEvidence, ACCEPTED_EVIDENCE_CONTRADICTIONS)) {
      errors.push(`${DEFAULT_FILES.evidence}: accepted state contradicts marker: ${label}`);
    }

    for (const error of validatePendingPreflightEvidence(evidence, files)) {
      errors.push(`${DEFAULT_FILES.evidence}: ${error}`);
    }

    if (errors.length > 0) {
      return {
        status: 'unknown',
        exitCode: 1,
        messages,
        errors,
      };
    }

    messages.push('check_v1_readiness: PASS - R1 human evaluator acceptance is recorded.');
    return {
      status: 'accepted',
      exitCode: 0,
      messages,
      errors,
    };
  }

  if (!evidenceSaysPending) {
    errors.push(`${DEFAULT_FILES.evidence}: cannot prove human evaluator pending status from required evidence markers.`);
  }

  if (!tasksSayPending) {
    errors.push(`${DEFAULT_FILES.tasks}: GOAL-025 must remain visible as human evaluator pending until R1 is accepted.`);
  }

  for (const marker of missingPendingEvidenceMarkers(evidence)) {
    errors.push(`${DEFAULT_FILES.evidence}: missing pending evaluator run-packet marker: ${marker}`);
  }

  for (const label of missingPatternLabels(evidence, REQUIRED_PENDING_EVIDENCE_PATTERNS)) {
    errors.push(`${DEFAULT_FILES.evidence}: missing pending evaluator run-packet marker: ${label}`);
  }

  for (const error of validatePendingPreflightEvidence(evidence, files)) {
    errors.push(`${DEFAULT_FILES.evidence}: ${error}`);
  }

  if (errors.length > 0) {
    return {
      status: 'unknown',
      exitCode: 1,
      messages,
      errors,
    };
  }

  messages.push('check_v1_readiness: WARN - V1 local machine readiness is prepared, but R1 human evaluator acceptance is pending.');
  messages.push(`- Evidence: ${DEFAULT_FILES.evidence}`);
  messages.push('- Required next action: run a no-hints 2-minute first-time evaluator session and record the result.');
  messages.push('- Exit-code note: this command exits 0 for prepared local readiness; use `npm run check:v1-accepted` when final acceptance must be recorded.');
  messages.push('- Boundary: this check does not approve final milestone acceptance, deployment, public demo claims, source-control publication, or v1+ scope expansion.');

  if (requireAccepted) {
    errors.push('R1 human evaluator acceptance is not recorded; prepared local readiness cannot satisfy strict acceptance mode.');
  }

  return {
    status: 'pending-human-evaluator',
    exitCode: requireAccepted ? 1 : 0,
    messages,
    errors,
  };
}

function readDefaultFiles(root) {
  const contents = {};

  for (const [key, relativePath] of Object.entries(DEFAULT_FILES)) {
    const absolutePath = path.join(root, relativePath);
    if (!fs.existsSync(absolutePath)) {
      contents[key] = '';
      continue;
    }

    contents[key] = fs.readFileSync(absolutePath, 'utf8');
  }

  contents.staticAppTreeChecksum = computeStaticMvpTreeChecksum(root);

  return contents;
}

function parseArgs(argv) {
  const options = {
    requireAccepted: false,
  };

  for (const arg of argv) {
    if (arg === '--require-accepted') {
      options.requireAccepted = true;
      continue;
    }

    throw new Error('Usage: node scripts/check_v1_readiness.js [--require-accepted]');
  }

  return options;
}

function main() {
  const root = path.resolve(__dirname, '..');
  let options;

  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`check_v1_readiness: ERROR - ${error.message}`);
    process.exit(2);
    return;
  }

  const result = evaluateV1Readiness(readDefaultFiles(root), options);

  for (const message of result.messages) {
    console.log(message);
  }

  for (const error of result.errors) {
    console.error(`check_v1_readiness: ERROR - ${error}`);
  }

  process.exit(result.exitCode);
}

if (require.main === module) {
  main();
}

module.exports = {
  ACCEPTED_RESULT_SECTION_HEADING,
  ACCEPTED_EVIDENCE_CONTRADICTIONS,
  DEFAULT_FILES,
  CANONICAL_TARGET_URL,
  REQUIRED_ACCEPTED_FIELD_LABELS,
  REQUIRED_ACCEPTED_EVIDENCE_PATTERNS,
  REQUIRED_PENDING_EVIDENCE_MARKERS,
  REQUIRED_PENDING_EVIDENCE_PATTERNS,
  PREFLIGHT_EVIDENCE_TYPE,
  PREFLIGHT_SCHEMA_VERSION,
  evaluateV1Readiness,
  acceptedResultEvidence,
  extractJsonCodeBlocks,
  extractMarkdownSection,
  parsePreflightEvidenceBlocks,
  parseArgs,
  fieldValue,
  goal025Rows,
  isAcceptedGoal025Row,
  matchingPatternLabels,
  markdownRowCells,
  missingAcceptedFieldLabels,
  missingPatternLabels,
  missingPendingEvidenceMarkers,
  readDefaultFiles,
  sha256,
  stripFencedCodeBlocks,
  validatePendingPreflightEvidence,
  validatePreflightEvidenceObject,
};
