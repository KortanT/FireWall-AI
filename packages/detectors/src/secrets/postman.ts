import type { Detector, Finding } from '../types';

// Postman API key: PMAK- + 24 hex + - + 34 alphanumerics
const PATTERN = /\bPMAK-[a-f0-9]{24}-[A-Za-z0-9]{34}\b/g;

export const postmanKeyDetector: Detector = {
  id: 'secret.postman-key',
  category: 'secret',
  type: 'Postman API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.postman-key',
        category: 'secret',
        type: 'Postman API Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:POSTMAN_KEY]',
      });
    }
    return findings;
  },
};
