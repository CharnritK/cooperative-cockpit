const DEFAULT_OPTIONS = {
  reviewerSurface: 'Antigravity with Gemini 3.5 Flash High',
  target: 'OpenClaw/static MVP V1',
};

function normalizeOptions(options = {}) {
  return {
    reviewerSurface: options.reviewerSurface || DEFAULT_OPTIONS.reviewerSurface,
    target: options.target || DEFAULT_OPTIONS.target,
  };
}

function buildAiAdvisoryPacket(options = {}) {
  const { reviewerSurface, target } = normalizeOptions(options);

  return [
    `You are an optional advisory reviewer for ${target}.`,
    '',
    'Non-negotiable boundaries:',
    '- Your review is advisory only. Do not claim V1 acceptance or launch readiness.',
    '- The actual acceptance gate requires a real first-time human no-hints 2-minute evaluator pass.',
    '- Do not ask for secrets, .env files, private data, account pages, production settings, raw datasets, repo files, diffs, or local machine details.',
    '- Do not edit files, create commits, configure providers, install software, deploy, or change account/model settings.',
    '- Use only the summary in this prompt unless the human explicitly shares sanitized summary material approved for external review.',
    '',
    'Context summary:',
    '- The local static MVP has a repeatable machine-check path, but only the local orchestrator can verify current status before use.',
    '- The product is a local/static/mock-only Builder Enablement OS experience.',
    '- The intended first-time journey is Landing -> Demo Entry -> Project Hub -> Project Initialize -> Workbench.',
    '- Workbench should communicate Context, SpecGraph, and Handoff Gates as the core macro layers.',
    '- Handoff is intentionally unavailable until readiness items are cleared.',
    '- Blocked Handoff clicks should explain readiness, route to Preview, and write no files.',
    '- The app must not imply real login, real AI/model calls, real export, deployment, source upload, external connectors, or repository writes.',
    '',
    'Task:',
    'Review this MVP from a product evaluator perspective and answer:',
    '',
    '1. What is the core user outcome this MVP must prove in the first 2 minutes?',
    '2. What are the top 5 reasons a no-hints human evaluator might fail, hesitate, or misunderstand?',
    '3. What should the evaluator be asked to do, without hints?',
    '4. What observable behaviors count as pass/fail?',
    '5. What scope should be cut or ignored for this evaluation?',
    '6. Is a full MCP bridge warranted now, or is a local handoff packet enough until a real consuming workflow exists?',
    '7. Final advisory verdict: ready to schedule the human evaluator attempt, needs prep before the human evaluator attempt, or not ready to test.',
    '',
    'Output format:',
    '- Real problem',
    '- What matters most',
    '- Top risks',
    '- Recommended evaluator task',
    '- Pass/fail criteria',
    '- Scope cuts',
    '- Long-run integration recommendation',
    '- Advisory scheduling verdict',
    '',
    'Also return this evidence label exactly:',
    JSON.stringify(
      {
        evidence_type: 'ai_advisory_review',
        acceptance_gate_satisfied: false,
        label: 'Optional advisory evidence; does not satisfy V1 human evaluator gate',
        reviewer_surface: reviewerSurface,
        provider_capacity_state: 'unknown subscription/usage; not relied on for required-path verification',
      },
      null,
      2,
    ),
    '',
    'Keep it concise and practical.',
  ].join('\n');
}

function parseArgs(argv) {
  const options = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--surface') {
      if (!argv[index + 1] || argv[index + 1].startsWith('--')) {
        throw new Error('--surface requires a value');
      }
      options.reviewerSurface = argv[index + 1];
      index += 1;
      continue;
    }

    if (arg === '--target') {
      if (!argv[index + 1] || argv[index + 1].startsWith('--')) {
        throw new Error('--target requires a value');
      }
      options.target = argv[index + 1];
      index += 1;
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return normalizeOptions(options);
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  console.log(buildAiAdvisoryPacket(options));
}

if (require.main === module) {
  main();
}

module.exports = {
  DEFAULT_OPTIONS,
  buildAiAdvisoryPacket,
  normalizeOptions,
  parseArgs,
};
