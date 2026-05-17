import type { Detector, Finding } from '../types';

// OpenAI keys:
//   - Legacy:  sk-[A-Za-z0-9]{48}
//   - Project: sk-proj-[A-Za-z0-9_-]{40,}
//   - Service: sk-svcacct-[A-Za-z0-9_-]{40,}
//   - Admin:   sk-admin-[A-Za-z0-9_-]{40,}
// We use a single permissive pattern and disambiguate by prefix.
const PATTERN =
  /\bsk-(?:proj|svcacct|admin)?-?[A-Za-z0-9_-]{20,}\b/g;

export const openaiKeyDetector: Detector = {
  id: 'secret.openai-api-key',
  category: 'secret',
  type: 'OpenAI API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      // Heuristic guard: reject obviously short matches that survived \b.
      if (match.length < 20) continue;
      // Real OpenAI keys always contain digits and uppercase letters in the suffix.
      // This filters out prose tokens like "sk-helpers-do-not-exist".
      const suffix = match.replace(/^sk-(?:proj|svcacct|admin)?-?/, '');
      if (!/\d/.test(suffix)) continue;
      if (!/[A-Z]/.test(suffix)) continue;
      findings.push({
        detectorId: openaiKeyDetector.id,
        category: 'secret',
        type: 'OpenAI API Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:OPENAI_API_KEY]',
      });
    }
    return findings;
  },
};
