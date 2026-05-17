import type { Detector, Finding } from '../types';
import { personnummerValid } from '../utils/se-personnummer';

// YYMMDD-XXXX, YYYYMMDD-XXXX, or compact 10/12 digits.
const CANDIDATE = /\b\d{6}[-+]?\d{4}\b|\b\d{8}[-+]?\d{4}\b/g;

export const personnummerDetector: Detector = {
  id: 'pii.se-personnummer',
  category: 'pii',
  type: 'Personnummer (Sweden)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!personnummerValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.se-personnummer',
        category: 'pii',
        type: 'Personnummer (Sweden)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 0.9,
        redaction: '[REDACTED:PERSONNUMMER]',
      });
    }
    return findings;
  },
};
