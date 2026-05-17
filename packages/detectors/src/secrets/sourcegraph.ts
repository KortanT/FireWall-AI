import type { Detector, Finding } from '../types';

// Sourcegraph PAT: sgp_ + 40 hex
const PATTERN = /\bsgp_[a-f0-9]{40,64}\b/g;

export const sourcegraphTokenDetector: Detector = {
  id: 'secret.sourcegraph-token',
  category: 'secret',
  type: 'Sourcegraph Access Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.sourcegraph-token',
        category: 'secret',
        type: 'Sourcegraph Access Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:SOURCEGRAPH_TOKEN]',
      });
    }
    return findings;
  },
};
