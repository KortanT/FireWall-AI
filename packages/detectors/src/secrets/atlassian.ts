import type { Detector, Finding } from '../types';

// Atlassian API tokens: ATATT3... followed by 184 base64-ish chars
const PATTERN = /\bATATT3[A-Za-z0-9_=+-]{180,200}\b/g;

export const atlassianTokenDetector: Detector = {
  id: 'secret.atlassian-token',
  category: 'secret',
  type: 'Atlassian API Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.atlassian-token',
        category: 'secret',
        type: 'Atlassian API Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:ATLASSIAN_TOKEN]',
      });
    }
    return findings;
  },
};
