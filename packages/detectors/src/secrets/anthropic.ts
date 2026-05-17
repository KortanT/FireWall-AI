import type { Detector, Finding } from '../types';

// Anthropic keys look like: sk-ant-api03-<92-char-base64url>
const PATTERN = /\bsk-ant-(?:api\d{2}|admin\d{2})-[A-Za-z0-9_-]{50,}\b/g;

export const anthropicKeyDetector: Detector = {
  id: 'secret.anthropic-api-key',
  category: 'secret',
  type: 'Anthropic API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.anthropic-api-key',
        category: 'secret',
        type: 'Anthropic API Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:ANTHROPIC_API_KEY]',
      });
    }
    return findings;
  },
};
