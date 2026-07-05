const FORBIDDEN_RUNTIME_CHECKS = [
  { name: 'network API', pattern: /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/ },
  {
    name: 'external runtime URL sink',
    pattern: /<(?:img|iframe|embed|object|source|video|audio|track|form|input|script|link)\b[^>]+(?:src|srcset|href|action|poster|data)\s*=\s*["']https?:\/\/|@import\s+(?:url\()?["']?https?:\/\/|url\(\s*["']?https?:\/\/|\b(?:Worker|SharedWorker)\s*\(\s*["']https?:\/\/|\bimport\s*\(\s*["']https?:\/\//i,
  },
  {
    name: 'browser persistence or shared-worker API',
    pattern: /\b(?:localStorage|sessionStorage|indexedDB|IndexedDB|caches|CacheStorage|BroadcastChannel|SharedWorker)\b|\bnavigator\.serviceWorker\b|\bserviceWorker\.register\s*\(|\bdocument\.cookie\b/,
  },
  { name: 'external script or stylesheet URL', pattern: /<(?:script|link)[^>]+https?:\/\//i },
  { name: 'parser or LSP runtime dependency', pattern: /\b(?:tree-sitter|LanguageServer|scip|kythe|codeql|joern)\b/i },
  { name: 'source upload affordance', pattern: /\b(?:source-code upload|source upload|repo ingestion|whole-repo graph)\b/i },
  {
    name: 'provider SDK or model runtime',
    pattern: /\b(?:OpenAI|Anthropic|GoogleGenerativeAI|Gemini|VertexAI|AzureOpenAI)\b|@(?:openai|anthropic|google\/generative-ai)\b/i,
  },
];

function findForbiddenRuntimeMatches(text, checks = FORBIDDEN_RUNTIME_CHECKS) {
  return checks
    .filter((check) => check.pattern.test(text || ''))
    .map((check) => check.name);
}

module.exports = {
  FORBIDDEN_RUNTIME_CHECKS,
  findForbiddenRuntimeMatches,
};
