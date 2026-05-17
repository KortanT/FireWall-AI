import type { Detector, Finding } from '../types';

// Square access / OAuth secret tokens
const PATTERN = /\b(?:sq0atp|sq0csp|sq0ctp)-[A-Za-z0-9_-]{22,43}\b/g;

export const squareTokenDetector: Detector = {
  id: 'secret.square-token',
  category: 'secret',
  type: 'Square Access Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.square-token',
        category: 'secret',
        type: 'Square Access Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:SQUARE_TOKEN]',
      });
    }
    return findings;
  },
};
