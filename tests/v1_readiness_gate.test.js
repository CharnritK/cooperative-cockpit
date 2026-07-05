const assert = require('node:assert/strict');

const { evaluateV1Readiness } = require('../scripts/check_v1_readiness');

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

const VALID_PREFLIGHT_SHA = 'a'.repeat(64);
const VALID_STATIC_APP_TREE_SHA = `sha256:${'b'.repeat(64)}`;

function structuredPreflightBlock(overrides = {}) {
  const base = {
    evidence_type: 'v1_human_evaluator_preflight',
    schema_version: 1,
    target_url: 'http://127.0.0.1:4174/?fresh=r1-human-evaluator',
    preflight_only: true,
    acceptance_gate_satisfied: false,
    human_evaluator_result: 'pending',
    target_status: 'pass',
    repo_match: 'pass',
    rendered_start_status: 'pass',
    rendered_start_route: 'landing',
    setup_status: 'pass',
    can_start_timer: true,
    timer_setup_precondition_met: true,
    do_not_start_timer_if_failed: true,
    automation_satisfies_r1: false,
    required_next_action: 'run_real_no_hints_2_minute_human_evaluator_session',
    source_snapshot: {
      evidence_path: 'artifacts/evidence/GOAL-025-first-time-evaluator-review.md',
      local_index_path: 'apps/static-mvp/index.html',
      local_index_sha256: VALID_PREFLIGHT_SHA,
      static_app_tree_sha256: VALID_STATIC_APP_TREE_SHA,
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
      checked: [
        '<title>OpenClaw Cooperative Cockpit</title>',
        'data-page="landing"',
        'COCKPIT-MVP-021',
        'data-action="handoff"',
        'Repo writes',
        'Unavailable in app',
      ],
      missing: [],
    },
    rendered_start_markers: {
      checked: [
        'OpenClaw Cooperative Cockpit',
        'Continue to local demo',
        'governed builder-ready handoff packets',
      ],
      missing: [],
      problems: [],
    },
  };
  const object = {
    ...base,
    ...overrides,
    source_snapshot: {
      ...base.source_snapshot,
      ...(overrides.source_snapshot || {}),
    },
    boundary: {
      ...base.boundary,
      ...(overrides.boundary || {}),
    },
    raw_target_markers: {
      ...base.raw_target_markers,
      ...(overrides.raw_target_markers || {}),
    },
    rendered_start_markers: {
      ...base.rendered_start_markers,
      ...(overrides.rendered_start_markers || {}),
    },
  };

  return [
    'Structured preflight evidence:',
    '```json',
    JSON.stringify(object, null, 2),
    '```',
  ].join('\n');
}

test('classifies pending human evaluator evidence without treating not accepted as accepted', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      'Expected fields: `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, and `rendered_start_route: landing`.',
      structuredPreflightBlock(),
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'pending-human-evaluator');
  assert.equal(result.exitCode, 0);
  assert.equal(result.errors.length, 0);
  assert(result.messages.some((message) => message.includes('human evaluator acceptance is pending')));
});

test('parses structured preflight JSON with CRLF markdown fences', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      'Expected fields: `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, and `rendered_start_route: landing`.',
      structuredPreflightBlock().replace(/\n/g, '\r\n'),
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\r\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'pending-human-evaluator');
  assert.equal(result.exitCode, 0);
  assert.equal(result.errors.length, 0);
});

test('strict acceptance mode fails while human evaluator evidence is still pending', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      'Expected fields: `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, and `rendered_start_route: landing`.',
      structuredPreflightBlock(),
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  }, { requireAccepted: true });

  assert.equal(result.status, 'pending-human-evaluator');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('strict acceptance mode')));
});

test('fails closed when evaluator status cannot be proven from evidence', () => {
  const result = evaluateV1Readiness({
    evidence: '- Status: prepared.',
    tasks: '| GOAL-025 | Prepared |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('human evaluator pending')));
});

test('fails closed when pending evidence is missing the evaluator run packet', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Facilitator Script For Real Evaluator Pass')));
  assert(result.errors.some((error) => error.includes('preflight_only: true')));
});

test('fails closed when pending evidence lacks rendered Landing start proof', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, and still `human_evaluator_result: pending`.',
      structuredPreflightBlock(),
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('rendered_start_status: pass')));
  assert(result.errors.some((error) => error.includes('rendered_start_route: landing')));
});

test('fails closed when pending evidence lacks structured preflight evidence', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('missing structured preflight JSON block')));
});

test('fails closed when pending evidence only quotes structured preflight markers in prose', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      'Prose only: "evidence_type": "v1_human_evaluator_preflight", "schema_version": 1, "automation_satisfies_r1": false.',
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('missing structured preflight JSON block')));
});

test('fails closed when pending structured preflight JSON is invalid', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      '```json',
      '{ "evidence_type": "v1_human_evaluator_preflight",',
      '```',
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('invalid structured preflight JSON block')));
});

test('fails closed when pending structured preflight JSON is duplicated', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      structuredPreflightBlock(),
      structuredPreflightBlock(),
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('expected exactly one structured preflight JSON block')));
});

test('fails closed when pending structured preflight JSON contradicts setup pass', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      structuredPreflightBlock({
        setup_status: 'fail',
        can_start_timer: false,
        timer_setup_precondition_met: false,
      }),
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('structured preflight setup_status must be "pass"')));
  assert(result.errors.some((error) => error.includes('structured preflight can_start_timer must be true')));
});

test('fails closed when pending structured preflight JSON has stale static app tree proof', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      structuredPreflightBlock({
        source_snapshot: {
          static_app_tree_sha256: `sha256:${'c'.repeat(64)}`,
        },
      }),
      '## Facilitator Script For Real Evaluator Pass',
      '## Copy-Paste Session Recording Worksheet',
      '## Current Classification',
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
    staticAppTreeChecksum: VALID_STATIC_APP_TREE_SHA,
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('structured preflight source_snapshot.static_app_tree_sha256 does not match')));
});

test('fails closed when accepted evidence contradicts a pending task ledger', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Recommendation: accept',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Prepared / human evaluator pending |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('accepted state contradicts pending task ledger')));
});

test('fails closed when GOAL-025 row is not accepted even if other task rows are complete', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: [
      '| Goal | Status | Summary |',
      '| --- | --- | --- |',
      '| GOAL-024 | Completed | accepted closeout |',
      '| GOAL-025 | Prepared / external review done | Human no-hints evaluator pass recorded. |',
    ].join('\n'),
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('GOAL-025 task row must show accepted/completed')));
});

test('fails closed when accepted evidence lacks real-session acceptance fields', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: accepted.',
      '- Product acceptance status: accepted.',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Run validity: valid')));
  assert(result.errors.some((error) => error.includes('Recommendation: accept')));
});

test('fails closed when accepted evidence has invalid setup or prior familiarity', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: facilitator explained terms before scoring',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: familiar with repo',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: screenshot only',
      'Preflight result at session start: fail - wrong repo served',
      'Route path used: Workbench -> Preview',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints 2-minute evaluator pass recorded. |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Invalid reason: none')));
  assert(result.errors.some((error) => error.includes('Evaluator prior familiarity')));
  assert(result.errors.some((error) => error.includes('Target mode')));
  assert(result.errors.some((error) => error.includes('Preflight result at session start: pass')));
  assert(result.errors.some((error) => error.includes('Route path used: Landing')));
});

test('fails closed when accepted evidence records hints before 2 minutes', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: yes',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints evaluator pass recorded. |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Hints given before 2 minutes')));
});

test('fails closed when accepted evidence is missing unaided evaluator answers', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes:',
      'Product comprehension summary in evaluator words:',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints evaluator pass recorded. |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Unaided first-2-minute notes')));
  assert(result.errors.some((error) => error.includes('Product comprehension summary in evaluator words')));
});

test('fails closed when accepted evidence records service or handoff confusion', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: real login and repo write',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: yes',
      'Fake-AI confusion: yes',
      'Fake-handoff/export confusion: yes',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints 2-minute evaluator pass recorded. |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Which parts, if any, felt connected to real services or external actions')));
  assert(result.errors.some((error) => error.includes('Fake-auth confusion')));
  assert(result.errors.some((error) => error.includes('Fake-AI confusion')));
  assert(result.errors.some((error) => error.includes('Fake-handoff/export confusion')));
});

test('fails closed when accepted evidence lacks accept classification', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: polish',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints evaluator pass recorded. |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Finding classification: accept')));
});

test('fails closed when acceptance depends on aided follow-up', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: could not explain product unaided; understood only after follow-up',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: aided_follow_up',
      'Aided follow-ups used for acceptance: yes',
      'Unaided acceptance criteria result: fail',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints 2-minute evaluator pass recorded. |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Scoring source: unaided_first_2_minutes')));
  assert(result.errors.some((error) => error.includes('Aided follow-ups used for acceptance: no')));
  assert(result.errors.some((error) => error.includes('Unaided acceptance criteria result: pass')));
});

test('fails closed when accepted field values appear only inside an instruction code fence', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      '## Instructions With Example Values',
      '```text',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      '```',
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints 2-minute evaluator pass recorded. |',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('Run validity: valid')));
});

test('accepts only structured, non-pending human evaluator acceptance evidence', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints 2-minute evaluator pass recorded. |',
  });

  assert.equal(result.status, 'accepted');
  assert.equal(result.exitCode, 0);
  assert(result.messages.some((message) => message.includes('acceptance is recorded')));
});

test('accepted result section can pass while historical pending notes remain elsewhere', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Status: prepared / human evaluator pending / run packet ready.',
      '- Human acceptance: not recorded.',
      '- Product acceptance status: not accepted by this evidence.',
      '| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |',
      'Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`',
      'Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.',
      '`npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.',
      structuredPreflightBlock(),
      '## Accepted Human Evaluator Result',
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints 2-minute evaluator pass recorded. |',
  }, { requireAccepted: true });

  assert.equal(result.status, 'accepted');
  assert.equal(result.exitCode, 0);
  assert.equal(result.errors.length, 0);
});

test('strict acceptance mode passes when structured human evaluator acceptance is recorded', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock(),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints 2-minute evaluator pass recorded. |',
  }, { requireAccepted: true });

  assert.equal(result.status, 'accepted');
  assert.equal(result.exitCode, 0);
  assert.equal(result.errors.length, 0);
});

test('fails closed when accepted evidence has stale structured preflight proof', () => {
  const result = evaluateV1Readiness({
    evidence: [
      '- Human acceptance: recorded.',
      '- Product acceptance status: accepted.',
      'Run validity: valid',
      'Invalid reason: none',
      'Hints given before 2 minutes: none',
      'Finding classification: accept',
      'Recommendation: accept',
      'Evaluator role category: product operator',
      'Evaluator prior familiarity: none',
      'Date/time: 2026-06-20 10:00',
      'Browser: In-app Browser',
      'Viewport: 1280x720',
      'Target mode: canonical localhost',
      'Preflight result at session start: pass',
      'Route path used: Landing -> Demo Entry -> Workbench',
      'Unaided first-2-minute notes: understood governed spec handoff',
      'Product comprehension summary in evaluator words: turns rough context into a governed handoff preview',
      'What confused the evaluator: none',
      'What the evaluator would try next: clear readiness items',
      'Which parts, if any, felt connected to real services or external actions: none',
      'Scoring source: unaided_first_2_minutes',
      'Aided follow-ups used for acceptance: no',
      'Unaided acceptance criteria result: pass',
      'Most confusing route or control: none',
      'First blocker noticed: Handoff readiness',
      'Fake-auth confusion: none',
      'Fake-AI confusion: none',
      'Fake-handoff/export confusion: none',
      structuredPreflightBlock({
        source_snapshot: {
          static_app_tree_sha256: `sha256:${'d'.repeat(64)}`,
        },
      }),
    ].join('\n'),
    tasks: '| GOAL-025 | Accepted | Human no-hints 2-minute evaluator pass recorded. |',
    staticAppTreeChecksum: VALID_STATIC_APP_TREE_SHA,
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.exitCode, 1);
  assert(result.errors.some((error) => error.includes('structured preflight source_snapshot.static_app_tree_sha256 does not match')));
});
