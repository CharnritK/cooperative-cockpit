const fs = require('fs');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { computeStaticMvpTreeChecksum } = require('./static_mvp_snapshot');

const CANONICAL_TARGET_URL = 'http://127.0.0.1:4174/?fresh=r1-human-evaluator';
const EVIDENCE_PATH = 'artifacts/evidence/GOAL-025-first-time-evaluator-review.md';
const LOCAL_INDEX_PATH = 'apps/static-mvp/index.html';
const SERVER_COMMAND = 'python -m http.server 4174 --directory apps/static-mvp';
const REQUEST_TIMEOUT_MS = 2500;
const RENDERED_START_TIMEOUT_MS = 7000;
const PREFLIGHT_EVIDENCE_TYPE = 'v1_human_evaluator_preflight';
const PREFLIGHT_SCHEMA_VERSION = 1;

const REQUIRED_MARKERS = [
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

function validateTargetUrl(rawUrl = CANONICAL_TARGET_URL) {
  let parsed;

  try {
    parsed = new URL(rawUrl);
  } catch (error) {
    throw new Error(`Invalid target URL: ${rawUrl}`);
  }

  if (parsed.href !== CANONICAL_TARGET_URL) {
    throw new Error(`Only the canonical target is valid for R1 preflight: ${CANONICAL_TARGET_URL}`);
  }

  return parsed;
}

function verifyTargetHtml(html, localIndexHtml) {
  const text = html || '';
  const missingMarkers = REQUIRED_MARKERS.filter((marker) => !text.includes(marker));
  const repoMatches = typeof localIndexHtml === 'string' ? text === localIndexHtml : true;
  const markersOk = missingMarkers.length === 0;
  const ok = markersOk && repoMatches;

  let message;
  if (ok) {
    message = 'Target serves the expected static MVP markers and matches local apps/static-mvp/index.html.';
  } else if (!markersOk) {
    message = 'Target is missing expected markers. Port 4174 may be serving the wrong page.';
  } else {
    message = 'Target markers are present, but served HTML does not match local apps/static-mvp/index.html. Port 4174 may be serving a stale copy or wrong directory.';
  }

  return {
    ok,
    repoMatches,
    missingMarkers,
    checkedMarkers: REQUIRED_MARKERS,
    message,
  };
}

function verifyRenderedStartState(state = {}) {
  const mainText = state.mainText || '';
  const missingMarkers = REQUIRED_RENDERED_START_MARKERS.filter((marker) => !mainText.includes(marker));
  const problems = [];

  if (state.title !== 'OpenClaw Cooperative Cockpit') {
    problems.push('rendered title must be OpenClaw Cooperative Cockpit');
  }

  if (state.currentPage !== 'landing') {
    problems.push(`rendered route must be landing, got ${state.currentPage || 'unknown'}`);
  }

  if (state.handoffCount !== 1) {
    problems.push(`expected exactly one top-bar Handoff control, got ${state.handoffCount || 0}`);
  }

  if (state.handoffGateState !== 'blocked') {
    problems.push(`top-bar Handoff gate state must be blocked, got ${state.handoffGateState || 'missing'}`);
  }

  if ((state.remoteRequests || []).length > 0) {
    problems.push(`unexpected remote requests: ${(state.remoteRequests || []).join(', ')}`);
  }

  if ((state.consoleMessages || []).length > 0) {
    problems.push(`unexpected warning/error console logs: ${state.consoleMessages.map((entry) => entry.message).join('; ')}`);
  }

  const ok = missingMarkers.length === 0 && problems.length === 0;

  return {
    ok,
    currentPage: state.currentPage || 'unknown',
    missingMarkers,
    problems,
    checkedMarkers: REQUIRED_RENDERED_START_MARKERS,
    message: ok
      ? 'Rendered app starts on Landing with the expected evaluator entry copy and blocked Handoff control.'
      : 'Rendered app is not in a valid evaluator start state. Do not start the timer.',
  };
}

function sha256(text) {
  return crypto.createHash('sha256').update(text || '', 'utf8').digest('hex');
}

function extractBetween(text, startHeading, endHeading) {
  const startIndex = text.indexOf(startHeading);
  if (startIndex === -1) {
    throw new Error(`Missing governed evidence section: ${startHeading.replace(/^##\s*/, '')}`);
  }

  const contentStart = startIndex + startHeading.length;
  const endIndex = text.indexOf(endHeading, contentStart);
  if (endIndex === -1) {
    throw new Error(`Missing governed evidence section: ${endHeading.replace(/^##\s*/, '')}`);
  }

  return text.slice(contentStart, endIndex).trim();
}

function extractSessionSections(evidenceText) {
  const facilitatorScript = extractBetween(
    evidenceText || '',
    '## Facilitator Script For Real Evaluator Pass',
    '## Copy-Paste Session Recording Worksheet',
  );
  const worksheet = extractBetween(
    evidenceText || '',
    '## Copy-Paste Session Recording Worksheet',
    '## Current Classification',
  );

  const criticalLines = [
    /Please explore this for 2 minutes/i,
    /Please keep going from what the interface itself tells you/i,
    /Evaluator role category:/i,
    /Finding classification:/i,
  ];

  const combined = `${facilitatorScript}\n${worksheet}`;
  for (const pattern of criticalLines) {
    if (!pattern.test(combined)) {
      throw new Error(`Governed session packet is missing required line matching ${pattern}`);
    }
  }

  return {
    facilitatorScript,
    worksheet,
  };
}

function formatMarkerSummary(verification) {
  const lines = verification.checkedMarkers.map((marker) => {
    const status = verification.missingMarkers.includes(marker) ? 'missing' : 'present';
    return `- ${status}: ${marker}`;
  });

  return lines.join('\n');
}

function formatRenderedStartSummary(renderedVerification) {
  const lines = renderedVerification.checkedMarkers.map((marker) => {
    const status = renderedVerification.missingMarkers.includes(marker) ? 'missing' : 'present';
    return `- ${status}: ${marker}`;
  });

  for (const problem of renderedVerification.problems) {
    lines.push(`- problem: ${problem}`);
  }

  return lines.join('\n');
}

function buildPreflightEvidence({ targetUrl, verification, renderedVerification, sourceSnapshot = {} }) {
  const targetStatus = verification.missingMarkers.length === 0 ? 'pass' : 'fail';
  const repoMatch = verification.repoMatches ? 'pass' : 'fail';
  const renderedStartStatus = renderedVerification.ok ? 'pass' : 'fail';
  const setupOk = verification.ok && renderedVerification.ok;

  return {
    evidence_type: PREFLIGHT_EVIDENCE_TYPE,
    schema_version: PREFLIGHT_SCHEMA_VERSION,
    target_url: targetUrl,
    preflight_only: true,
    acceptance_gate_satisfied: false,
    human_evaluator_result: 'pending',
    target_status: targetStatus,
    repo_match: repoMatch,
    rendered_start_status: renderedStartStatus,
    rendered_start_route: renderedVerification.currentPage,
    setup_status: setupOk ? 'pass' : 'fail',
    can_start_timer: setupOk,
    timer_setup_precondition_met: setupOk,
    do_not_start_timer_if_failed: true,
    automation_satisfies_r1: false,
    required_next_action: 'run_real_no_hints_2_minute_human_evaluator_session',
    source_snapshot: {
      evidence_path: EVIDENCE_PATH,
      local_index_path: LOCAL_INDEX_PATH,
      local_index_sha256: sourceSnapshot.localIndexSha256 || null,
      static_app_tree_sha256: sourceSnapshot.staticAppTreeSha256 || null,
    },
    boundary: {
      product_acceptance: false,
      final_milestone_acceptance: false,
      public_demo: false,
      deployment: false,
      source_control_publication: false,
      external_connector_or_mcp: false,
      real_export_or_file_output: false,
      source_upload: false,
      real_ai_or_model_call: false,
      app_repo_writes: false,
    },
    raw_target_markers: {
      checked: verification.checkedMarkers,
      missing: verification.missingMarkers,
    },
    rendered_start_markers: {
      checked: renderedVerification.checkedMarkers,
      missing: renderedVerification.missingMarkers,
      problems: renderedVerification.problems,
    },
  };
}

function buildPreflightFailureEvidence({ targetUrl = CANONICAL_TARGET_URL, setupBlocker }) {
  const blocker = setupBlocker || 'Unknown local setup failure.';

  return {
    evidence_type: PREFLIGHT_EVIDENCE_TYPE,
    schema_version: PREFLIGHT_SCHEMA_VERSION,
    target_url: targetUrl,
    preflight_only: true,
    acceptance_gate_satisfied: false,
    human_evaluator_result: 'pending',
    target_status: 'fail',
    repo_match: 'fail',
    rendered_start_status: 'fail',
    rendered_start_route: 'unknown',
    setup_status: 'fail',
    can_start_timer: false,
    timer_setup_precondition_met: false,
    do_not_start_timer_if_failed: true,
    automation_satisfies_r1: false,
    required_next_action: 'fix_local_setup_then_run_real_no_hints_2_minute_human_evaluator_session',
    setup_blocker: blocker,
    restart_command: SERVER_COMMAND,
    source_snapshot: {
      evidence_path: EVIDENCE_PATH,
      local_index_path: LOCAL_INDEX_PATH,
      local_index_sha256: null,
      static_app_tree_sha256: null,
    },
    boundary: {
      product_acceptance: false,
      final_milestone_acceptance: false,
      public_demo: false,
      deployment: false,
      source_control_publication: false,
      external_connector_or_mcp: false,
      real_export_or_file_output: false,
      source_upload: false,
      real_ai_or_model_call: false,
      app_repo_writes: false,
    },
    raw_target_markers: {
      checked: REQUIRED_MARKERS,
      missing: REQUIRED_MARKERS,
    },
    rendered_start_markers: {
      checked: REQUIRED_RENDERED_START_MARKERS,
      missing: REQUIRED_RENDERED_START_MARKERS,
      problems: [blocker],
    },
  };
}

function formatStructuredPreflightEvidence(evidence) {
  return JSON.stringify(evidence, null, 2);
}

function formatSessionPacket({ targetUrl, verification, renderedVerification, sections, structuredEvidence }) {
  const targetStatus = verification.missingMarkers.length === 0 ? 'pass' : 'fail';
  const repoMatch = verification.repoMatches ? 'pass' : 'fail';
  const renderedStartStatus = renderedVerification.ok ? 'pass' : 'fail';
  const setupOk = verification.ok && renderedVerification.ok;
  const evidence = structuredEvidence || buildPreflightEvidence({ targetUrl, verification, renderedVerification });

  return [
    'V1 HUMAN EVALUATOR PREFLIGHT ONLY',
    `target_url: ${targetUrl}`,
    'preflight_only: true',
    'acceptance_gate_satisfied: false',
    'human_evaluator_result: pending',
    `target_status: ${targetStatus}`,
    `repo_match: ${repoMatch}`,
    `rendered_start_status: ${renderedStartStatus}`,
    `rendered_start_route: ${renderedVerification.currentPage}`,
    'do_not_start_timer_if_failed: true',
    '',
    'Boundary:',
    '- This command does not run the evaluator session.',
    '- This command does not prove human comprehension.',
    '- This command does not update evidence or classify findings.',
    '- Automation does not satisfy R1 human evaluator acceptance.',
    '- Do not show this terminal packet to the evaluator; if they see it, rerun with a different evaluator.',
    '',
    'Marker summary:',
    formatMarkerSummary(verification),
    '',
    verification.message,
    '',
    'Rendered start summary:',
    formatRenderedStartSummary(renderedVerification),
    '',
    renderedVerification.message,
    '',
    setupOk
      ? 'Setup result: canonical local target appears to be serving this repo.'
      : `Setup blocker: restart the static server from this repo before the session: ${SERVER_COMMAND}`,
    '',
    'Structured preflight evidence:',
    '```json',
    formatStructuredPreflightEvidence(evidence),
    '```',
    '',
    'Facilitator script:',
    sections.facilitatorScript,
    '',
    'Recording worksheet:',
    sections.worksheet,
    '',
    'Next action: run the real no-hints 2-minute evaluator session and record results manually.',
  ].join('\n');
}

function requestTargetHtml(targetUrl) {
  const parsed = validateTargetUrl(targetUrl);

  return new Promise((resolve, reject) => {
    const request = http.get(
      {
        hostname: parsed.hostname,
        path: `${parsed.pathname}${parsed.search}`,
        port: parsed.port,
        protocol: parsed.protocol,
        timeout: REQUEST_TIMEOUT_MS,
      },
      (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400) {
          response.resume();
          reject(new Error('Redirects are not allowed for R1 preflight.'));
          return;
        }

        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`Expected HTTP 200 from canonical target, got ${response.statusCode}.`));
          return;
        }

        response.setEncoding('utf8');
        let body = '';
        response.on('data', (chunk) => {
          body += chunk;
        });
        response.on('end', () => resolve(body));
      },
    );

    request.on('timeout', () => {
      request.destroy(new Error(`Timed out after ${REQUEST_TIMEOUT_MS}ms while checking canonical target.`));
    });
    request.on('error', reject);
  });
}

async function renderTargetStartState(targetUrl) {
  let chromium;

  try {
    ({ chromium } = require('@playwright/test'));
  } catch (error) {
    throw new Error('Playwright is required for rendered evaluator-start preflight. Run npm install before the session.');
  }

  const parsed = validateTargetUrl(targetUrl);
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    const consoleMessages = [];
    const remoteRequests = [];
    const allowedOrigin = parsed.origin;

    page.on('console', (message) => {
      if (['warning', 'warn', 'error'].includes(message.type())) {
        consoleMessages.push({
          level: message.type(),
          message: message.text(),
        });
      }
    });

    page.on('request', (request) => {
      const requestUrl = request.url();
      if (/^https?:\/\//i.test(requestUrl) && !requestUrl.startsWith(allowedOrigin)) {
        remoteRequests.push(requestUrl);
      }
    });

    await page.goto(parsed.href, { waitUntil: 'domcontentloaded', timeout: RENDERED_START_TIMEOUT_MS });
    await page.waitForFunction(() => typeof window.navigate === 'function' && Boolean(window.appState), {
      timeout: RENDERED_START_TIMEOUT_MS,
    });

    const state = await page.evaluate(() => {
      const handoff = document.querySelector('.top-right [data-action="handoff"]');

      return {
        title: document.title,
        currentPage: window.appState && window.appState.currentPage,
        mainText: document.querySelector('#main-content') ? document.querySelector('#main-content').innerText : '',
        handoffCount: document.querySelectorAll('.top-right [data-action="handoff"]').length,
        handoffGateState: handoff ? handoff.getAttribute('data-gate-state') : null,
      };
    });

    return verifyRenderedStartState({
      ...state,
      remoteRequests,
      consoleMessages,
    });
  } finally {
    await browser.close();
  }
}

function readEvidence(root) {
  return fs.readFileSync(path.join(root, EVIDENCE_PATH), 'utf8');
}

function readLocalIndex(root) {
  return fs.readFileSync(path.join(root, LOCAL_INDEX_PATH), 'utf8');
}

async function buildSessionPacket({ root = path.resolve(__dirname, '..'), targetUrl = CANONICAL_TARGET_URL } = {}) {
  const html = await requestTargetHtml(targetUrl);
  const localIndexHtml = readLocalIndex(root);
  const verification = verifyTargetHtml(html, localIndexHtml);
  const renderedVerification = await renderTargetStartState(targetUrl);
  const sections = extractSessionSections(readEvidence(root));
  const structuredEvidence = buildPreflightEvidence({
    targetUrl,
    verification,
    renderedVerification,
    sourceSnapshot: {
      localIndexSha256: sha256(localIndexHtml),
      staticAppTreeSha256: computeStaticMvpTreeChecksum(root),
    },
  });

  return {
    exitCode: verification.ok && renderedVerification.ok ? 0 : 1,
    structuredEvidence,
    packet: formatSessionPacket({
      targetUrl,
      verification,
      renderedVerification,
      sections,
      structuredEvidence,
    }),
  };
}

function parseArgs(argv) {
  const options = {
    targetUrl: CANONICAL_TARGET_URL,
    output: 'text',
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--json') {
      options.output = 'json';
      continue;
    }

    if (arg === '--target') {
      if (!argv[index + 1] || argv[index + 1].startsWith('--')) {
        throw new Error('Usage: npm run evaluator:v1-session [-- --target http://127.0.0.1:4174/?fresh=r1-human-evaluator] [-- --json]');
      }
      options.targetUrl = validateTargetUrl(argv[index + 1]).href;
      index += 1;
      continue;
    }

    throw new Error('Usage: npm run evaluator:v1-session [-- --target http://127.0.0.1:4174/?fresh=r1-human-evaluator] [-- --json]');
  }

  return options;
}

async function main() {
  let options;
  const wantsJson = process.argv.slice(2).includes('--json');

  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    if (wantsJson) {
      console.error(formatStructuredPreflightEvidence(buildPreflightFailureEvidence({ setupBlocker: error.message })));
    } else {
      console.error(`evaluator:v1-session: ERROR - ${error.message}`);
    }
    process.exit(2);
    return;
  }

  try {
    const result = await buildSessionPacket(options);
    if (options.output === 'json') {
      console.log(formatStructuredPreflightEvidence(result.structuredEvidence));
    } else {
      console.log(result.packet);
    }
    process.exit(result.exitCode);
  } catch (error) {
    if (options.output === 'json') {
      console.error(formatStructuredPreflightEvidence(buildPreflightFailureEvidence({
        targetUrl: options.targetUrl,
        setupBlocker: error.message,
      })));
      process.exit(1);
      return;
    }

    console.error('V1 HUMAN EVALUATOR PREFLIGHT ONLY');
    console.error('acceptance_gate_satisfied: false');
    console.error('human_evaluator_result: pending');
    console.error('target_status: fail');
    console.error('repo_match: fail');
    console.error('rendered_start_status: fail');
    console.error('do_not_start_timer_if_failed: true');
    console.error(`setup_blocker: ${error.message}`);
    console.error(`restart_command: ${SERVER_COMMAND}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  CANONICAL_TARGET_URL,
  EVIDENCE_PATH,
  LOCAL_INDEX_PATH,
  PREFLIGHT_EVIDENCE_TYPE,
  PREFLIGHT_SCHEMA_VERSION,
  REQUIRED_MARKERS,
  REQUIRED_RENDERED_START_MARKERS,
  RENDERED_START_TIMEOUT_MS,
  SERVER_COMMAND,
  buildPreflightFailureEvidence,
  buildPreflightEvidence,
  buildSessionPacket,
  extractSessionSections,
  formatSessionPacket,
  formatRenderedStartSummary,
  formatStructuredPreflightEvidence,
  parseArgs,
  requestTargetHtml,
  readLocalIndex,
  renderTargetStartState,
  sha256,
  validateTargetUrl,
  verifyRenderedStartState,
  verifyTargetHtml,
};
