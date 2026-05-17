import type { Detector, Finding } from '../types';

// US SSN: AAA-GG-SSSS or AAAGGSSSS. Exclude reserved/invalid ranges so we
// don't flag obvious test values.
const PATTERN = /\b(?!000|666|9\d{2})\d{3}[- ]?(?!00)\d{2}[- ]?(?!0000)\d{4}\b/g;

export const ssnDetector: Detector = {
  id: 'pii.ssn',
  category: 'pii',
  type: 'US Social Security Number',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.ssn',
        category: 'pii',
        type: 'US Social Security Number',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 0.9,
        redaction: '[REDACTED:SSN]',
      });
    }
    return findings;
  },
};
