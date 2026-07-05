const assert = require('node:assert/strict');

const {
  buildPreflightFailureEvidence,
  buildPreflightEvidence,
  CANONICAL_TARGET_URL,
  extractSessionSections,
  formatSessionPacket,
  formatStructuredPreflightEvidence,
  parseArgs,
  sha256,
  validateTargetUrl,
  verifyRenderedStartState,
  verifyTargetHtml,
} = require('../scripts/prepare_human_evaluator_session');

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

const validHtml = [
  '<!DOCTYPE html>',
  '<html>',
  '<head><title>OpenClaw Cooperative Cockpit</title></head>',
  '<body data-page="landing">',
  '<button data-action="handoff">Handoff</button>',
  '<main>',
  '<h1>OpenClaw Cooperative Cockpit</h1>',
  '<button>Continue to local demo</button>',
  '<span>COCKPIT-MVP-021</span>',
  '<span>Repo writes</span>',
  '<span>Unavailable in app</span>',
  '<p>local/static/mock-only</p>',
  '</main>',
  '</body>',
  '</html>',
].join('\n');

const evidenceText = [
  '# GOAL-025 First-Time Evaluator Review Evidence',
  '',
  '## Facilitator Script For Real Evaluator Pass',
  '',
  'Use this verbatim to avoid leading the evaluator.',
  '',
  '1. Open the canonical target from the packet above.',
  '2. Start on Landing.',
  '3. Say: "Please explore this for 2 minutes. I will not explain it yet. After 2 minutes, tell me what you think it does, what confused you, and what you would try next."',
  '4. Do not answer product questions during the first 2 minutes. If the evaluator asks, say: "Please keep going from what the interface itself tells you."',
  '',
  '## Copy-Paste Session Recording Worksheet',
  '',
  'Use this worksheet after the real evaluator session.',
  '',
  '```text',
  'Evaluator role category:',
  'Evaluator prior familiarity:',
  'Hints given before 2 minutes:',
  'Finding classification:',
  '```',
  '',
  '## Current Classification',
  '',
  '- Human evaluator result: pending.',
].join('\n');

const renderedLandingState = {
  title: 'OpenClaw Cooperative Cockpit',
  currentPage: 'landing',
  mainText: 'OpenClaw Cooperative Cockpit Continue to local demo governed builder-ready handoff packets',
  handoffCount: 1,
  handoffGateState: 'blocked',
  remoteRequests: [],
  consoleMessages: [],
};

test('validates only the canonical loopback target URL', () => {
  assert.equal(validateTargetUrl(CANONICAL_TARGET_URL).href, CANONICAL_TARGET_URL);
  assert.throws(() => validateTargetUrl('https://127.0.0.1:4174/?fresh=r1-human-evaluator'), /canonical target/);
  assert.throws(() => validateTargetUrl('http://example.com:4174/?fresh=r1-human-evaluator'), /canonical target/);
  assert.throws(() => validateTargetUrl('http://127.0.0.1:3000/?fresh=r1-human-evaluator'), /canonical target/);
});

test('parses only empty args or explicit canonical target override', () => {
  assert.equal(parseArgs([]).targetUrl, CANONICAL_TARGET_URL);
  assert.equal(parseArgs([]).output, 'text');
  assert.equal(parseArgs(['--target', CANONICAL_TARGET_URL]).targetUrl, CANONICAL_TARGET_URL);
  assert.equal(parseArgs(['--json']).output, 'json');
  assert.equal(parseArgs(['--json', '--target', CANONICAL_TARGET_URL]).targetUrl, CANONICAL_TARGET_URL);
  assert.equal(parseArgs(['--target', CANONICAL_TARGET_URL, '--json']).output, 'json');
  assert.throws(() => parseArgs(['--target', 'http://127.0.0.1:3000/']), /canonical target/);
  assert.throws(() => parseArgs(['--target']), /Usage:/);
  assert.throws(() => parseArgs(['--foo']), /Usage:/);
});

test('verifies deterministic target markers and fails closed on stale content', () => {
  const pass = verifyTargetHtml(validHtml, validHtml);

  assert.equal(pass.ok, true);
  assert.equal(pass.missingMarkers.length, 0);
  assert.equal(pass.repoMatches, true);

  const fail = verifyTargetHtml('<title>Wrong app</title><body>Continue to local demo</body>', validHtml);

  assert.equal(fail.ok, false);
  assert.equal(fail.repoMatches, false);
  assert(fail.missingMarkers.some((marker) => marker.includes('OpenClaw Cooperative Cockpit')));
  assert.match(fail.message, /Port 4174 may be serving the wrong page/);
});

test('fails closed when markers are present but served HTML does not match local index', () => {
  const staleHtml = `${validHtml}\n<!-- stale copy -->`;
  const result = verifyTargetHtml(staleHtml, validHtml);

  assert.equal(result.ok, false);
  assert.equal(result.missingMarkers.length, 0);
  assert.equal(result.repoMatches, false);
  assert.match(result.message, /does not match local apps\/static-mvp\/index\.html/);
});

test('extracts facilitator script and worksheet from governed evidence text', () => {
  const sections = extractSessionSections(evidenceText);

  assert.match(sections.facilitatorScript, /Please explore this for 2 minutes/);
  assert.match(sections.facilitatorScript, /Please keep going from what the interface itself tells you/);
  assert.match(sections.worksheet, /Evaluator role category:/);
  assert.match(sections.worksheet, /Finding classification:/);
});

test('fails when governed evidence sections are missing', () => {
  assert.throws(() => extractSessionSections('## Facilitator Script For Real Evaluator Pass\nmissing worksheet'), /Copy-Paste Session Recording Worksheet/);
});

test('formats a preflight-only packet without acceptance language', () => {
  const sections = extractSessionSections(evidenceText);
  const packet = formatSessionPacket({
    targetUrl: CANONICAL_TARGET_URL,
    verification: verifyTargetHtml(validHtml, validHtml),
    renderedVerification: verifyRenderedStartState(renderedLandingState),
    sections,
  });

  assert.match(packet, /V1 HUMAN EVALUATOR PREFLIGHT ONLY/);
  assert.match(packet, /acceptance_gate_satisfied: false/);
  assert.match(packet, /human_evaluator_result: pending/);
  assert.match(packet, /rendered_start_status: pass/);
  assert.match(packet, /rendered_start_route: landing/);
  assert.match(packet, /Structured preflight evidence:/);
  assert.match(packet, /"evidence_type": "v1_human_evaluator_preflight"/);
  assert.match(packet, /"acceptance_gate_satisfied": false/);
  assert.match(packet, /"automation_satisfies_r1": false/);
  assert.match(packet, /do_not_start_timer_if_failed: true/);
  assert.match(packet, /Do not show this terminal packet to the evaluator/);
  assert.match(packet, /Next action: run the real no-hints 2-minute evaluator session and record results manually/);
  assert.match(packet, /Please explore this for 2 minutes/);
  assert.match(packet, /Evaluator role category:/);
  assert.doesNotMatch(packet, /ready for launch/i);
  assert.doesNotMatch(packet, /gate cleared/i);
});

test('formats marker status separately from repo match status', () => {
  const sections = extractSessionSections(evidenceText);
  const packet = formatSessionPacket({
    targetUrl: CANONICAL_TARGET_URL,
    verification: verifyTargetHtml(`${validHtml}\n<!-- stale copy -->`, validHtml),
    renderedVerification: verifyRenderedStartState(renderedLandingState),
    sections,
  });

  assert.match(packet, /target_status: pass/);
  assert.match(packet, /repo_match: fail/);
  assert.match(packet, /rendered_start_status: pass/);
  assert.match(packet, /do_not_start_timer_if_failed: true/);
});

test('builds structured preflight evidence without satisfying the human gate', () => {
  const verification = verifyTargetHtml(validHtml, validHtml);
  const renderedVerification = verifyRenderedStartState(renderedLandingState);
  const evidence = buildPreflightEvidence({
    targetUrl: CANONICAL_TARGET_URL,
    verification,
    renderedVerification,
    sourceSnapshot: {
      localIndexSha256: sha256(validHtml),
      staticAppTreeSha256: `sha256:${'b'.repeat(64)}`,
    },
  });

  assert.equal(evidence.evidence_type, 'v1_human_evaluator_preflight');
  assert.equal(evidence.schema_version, 1);
  assert.equal(evidence.preflight_only, true);
  assert.equal(evidence.acceptance_gate_satisfied, false);
  assert.equal(evidence.human_evaluator_result, 'pending');
  assert.equal(evidence.automation_satisfies_r1, false);
  assert.equal(evidence.can_start_timer, true);
  assert.equal(evidence.timer_setup_precondition_met, true);
  assert.equal(evidence.boundary.product_acceptance, false);
  assert.equal(evidence.boundary.external_connector_or_mcp, false);
  assert.equal(evidence.source_snapshot.local_index_sha256, sha256(validHtml));
  assert.equal(evidence.source_snapshot.static_app_tree_sha256, `sha256:${'b'.repeat(64)}`);
  assert.doesNotMatch(formatStructuredPreflightEvidence(evidence), /accepted/i);
});

test('builds structured failure evidence for json setup blockers', () => {
  const evidence = buildPreflightFailureEvidence({
    targetUrl: CANONICAL_TARGET_URL,
    setupBlocker: 'Expected HTTP 200 from canonical target, got 404.',
  });
  const parsed = JSON.parse(formatStructuredPreflightEvidence(evidence));

  assert.equal(parsed.evidence_type, 'v1_human_evaluator_preflight');
  assert.equal(parsed.schema_version, 1);
  assert.equal(parsed.preflight_only, true);
  assert.equal(parsed.acceptance_gate_satisfied, false);
  assert.equal(parsed.human_evaluator_result, 'pending');
  assert.equal(parsed.setup_status, 'fail');
  assert.equal(parsed.can_start_timer, false);
  assert.equal(parsed.timer_setup_precondition_met, false);
  assert.equal(parsed.source_snapshot.static_app_tree_sha256, null);
  assert.equal(parsed.automation_satisfies_r1, false);
  assert.match(parsed.setup_blocker, /Expected HTTP 200/);
  assert.equal(parsed.boundary.product_acceptance, false);
  assert.equal(parsed.boundary.external_connector_or_mcp, false);
  assert.equal(parsed.rendered_start_markers.problems.length, 1);
});

test('verifies rendered Landing start state before the evaluator timer can start', () => {
  const result = verifyRenderedStartState(renderedLandingState);

  assert.equal(result.ok, true);
  assert.equal(result.currentPage, 'landing');
  assert.equal(result.missingMarkers.length, 0);
});

test('fails rendered start verification when the app opens on a stale route', () => {
  const result = verifyRenderedStartState({
    ...renderedLandingState,
    currentPage: 'preview',
    mainText: 'UI / HTML Viewer Open readiness items',
  });

  assert.equal(result.ok, false);
  assert.equal(result.currentPage, 'preview');
  assert(result.problems.some((problem) => problem.includes('rendered route must be landing')));
  assert(result.missingMarkers.some((marker) => marker.includes('Continue to local demo')));
});

test('fails rendered start verification on remote requests or console warnings', () => {
  const result = verifyRenderedStartState({
    ...renderedLandingState,
    remoteRequests: ['https://example.com/pixel.gif'],
    consoleMessages: [{ level: 'warning', message: 'unexpected warning' }],
  });

  assert.equal(result.ok, false);
  assert(result.problems.some((problem) => problem.includes('unexpected remote requests')));
  assert(result.problems.some((problem) => problem.includes('unexpected warning/error console logs')));
});

test('fails rendered start verification when Handoff is missing, duplicated, or not blocked', () => {
  const missing = verifyRenderedStartState({
    ...renderedLandingState,
    handoffCount: 0,
    handoffGateState: null,
  });
  const duplicated = verifyRenderedStartState({
    ...renderedLandingState,
    handoffCount: 2,
  });
  const ready = verifyRenderedStartState({
    ...renderedLandingState,
    handoffGateState: 'ready',
  });

  assert.equal(missing.ok, false);
  assert.equal(duplicated.ok, false);
  assert.equal(ready.ok, false);
  assert(missing.problems.some((problem) => problem.includes('exactly one top-bar Handoff')));
  assert(duplicated.problems.some((problem) => problem.includes('exactly one top-bar Handoff')));
  assert(ready.problems.some((problem) => problem.includes('gate state must be blocked')));
});
