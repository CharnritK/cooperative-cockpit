const assert = require('node:assert/strict');

const {
  buildAiAdvisoryPacket,
  normalizeOptions,
  parseArgs,
} = require('../scripts/create_ai_advisory_packet');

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

test('builds a bounded advisory packet that cannot satisfy the human gate', () => {
  const packet = buildAiAdvisoryPacket();

  assert.match(packet, /advisory only/i);
  assert.match(packet, /real first-time human no-hints 2-minute evaluator pass/i);
  assert.match(packet, /ready to schedule the human evaluator attempt/);
  assert.match(packet, /"acceptance_gate_satisfied": false/);
  assert.match(packet, /does not satisfy V1 human evaluator gate/);
  assert.doesNotMatch(packet, /ready for human pass/i);
});

test('excludes risky transmission categories from the handoff request', () => {
  const packet = buildAiAdvisoryPacket();

  assert.match(packet, /Do not ask for secrets/);
  assert.match(packet, /Do not edit files/);
  assert.match(packet, /sanitized summary material approved for external review/);
  assert.doesNotMatch(packet, /C:\\\\Point/i);
  assert.doesNotMatch(packet, /\.env\.local/);
});

test('does not make stale machine-verification claims', () => {
  const packet = buildAiAdvisoryPacket();

  assert.match(packet, /only the local orchestrator can verify current status before use/);
  assert.doesNotMatch(packet, /machine checks are passing/i);
});

test('accepts a reviewer surface override', () => {
  const packet = buildAiAdvisoryPacket({
    reviewerSurface: 'Antigravity with Gemini 3.5 Flash High',
  });

  assert.match(packet, /Antigravity with Gemini 3\.5 Flash High/);
});

test('normalizes missing options to safe defaults', () => {
  const options = normalizeOptions({});

  assert.equal(options.reviewerSurface, 'Antigravity with Gemini 3.5 Flash High');
  assert.equal(options.target, 'OpenClaw/static MVP V1');
});

test('parses command-line overrides', () => {
  const options = parseArgs(['--surface', 'Claude advisory', '--target', 'Static MVP']);

  assert.equal(options.reviewerSurface, 'Claude advisory');
  assert.equal(options.target, 'Static MVP');
});

test('fails closed on invalid command-line arguments', () => {
  assert.throws(() => parseArgs(['--surface']), /requires a value/);
  assert.throws(() => parseArgs(['--target', '--surface']), /requires a value/);
  assert.throws(() => parseArgs(['--unknown']), /Unknown argument/);
});
