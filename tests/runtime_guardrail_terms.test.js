const assert = require('node:assert/strict');

const { findForbiddenRuntimeMatches } = require('../scripts/runtime_guardrail_terms');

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

test('detects static MVP runtime persistence and shared-browser channels', () => {
  const matches = findForbiddenRuntimeMatches([
    'localStorage.setItem("x", "y")',
    'caches.open("v1")',
    'navigator.serviceWorker.register("/sw.js")',
    'document.cookie = "session=1"',
    'new BroadcastChannel("handoff")',
    'new SharedWorker("/worker.js")',
  ].join('\n'));

  assert(matches.includes('browser persistence or shared-worker API'));
});

test('detects static MVP network and provider runtime channels', () => {
  const matches = findForbiddenRuntimeMatches([
    'fetch("/api/handoff")',
    'new WebSocket("wss://example.invalid")',
    'const client = new OpenAI({ apiKey })',
  ].join('\n'));

  assert(matches.includes('network API'));
  assert(matches.includes('provider SDK or model runtime'));
});

test('detects remote asset, css, worker, and import URL sinks', () => {
  const matches = findForbiddenRuntimeMatches([
    '<img src="https://cdn.example.invalid/pixel.png">',
    '@import url("https://cdn.example.invalid/theme.css");',
    '.hero { background-image: url(https://cdn.example.invalid/hero.png); }',
    'const worker = new Worker("https://cdn.example.invalid/worker.js");',
    'const module = import("https://cdn.example.invalid/module.js");',
  ].join('\n'));

  assert(matches.includes('external runtime URL sink'));
});

test('allows SVG namespace URLs that are not runtime fetch sinks', () => {
  const matches = findForbiddenRuntimeMatches([
    'document.createElementNS("http://www.w3.org/2000/svg", "svg");',
    'node.setAttribute("xmlns", "http://www.w3.org/2000/svg");',
  ].join('\n'));

  assert.deepEqual(matches, []);
});

test('allows ordinary static local UI code', () => {
  const matches = findForbiddenRuntimeMatches([
    'const state = { currentPage: "preview" };',
    'button.addEventListener("click", () => showToast("No files are written."));',
    'element.classList.toggle("is-active", true);',
  ].join('\n'));

  assert.deepEqual(matches, []);
});
