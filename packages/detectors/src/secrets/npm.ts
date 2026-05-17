import type { Detector, Finding } from '../types';

// npm access tokens: npm_ + 36 chars from [A-Za-z0-9].
const PATTERN = /\bnpm_[A-Za-z0-9]{36}\b/g;

export const npmTokenDetector: Detector = {
  id: 'secret.npm-token',
  category: 'secret',
  type: 'npm Access Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.npm-token',
        category: 'secret',
        type: 'npm Access Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:NPM_TOKEN]',
      });
    }
    return findings;
  },
};
