import type { Detector, Finding } from '../types';

// Linear API key: lin_api_ + 40 chars (alphanumeric)
const PATTERN = /\blin_api_[A-Za-z0-9]{40,48}\b/g;

export const linearKeyDetector: Detector = {
  id: 'secret.linear-key',
  category: 'secret',
  type: 'Linear API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.linear-key',
        category: 'secret',
        type: 'Linear API Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:LINEAR_KEY]',
      });
    }
    return findings;
  },
};
