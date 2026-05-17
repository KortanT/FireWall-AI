import type { Detector, Finding } from '../types';
import { hkidValid } from '../utils/hk-hkid';

// 1-2 letters + 6 digits + (digit or A), optional (X) parens around check
const CANDIDATE = /\b[A-Z]{1,2}\d{6}\(?[\dA]\)?\b/g;

export const hkidDetector: Detector = {
  id: 'pii.hk-hkid',
  category: 'pii',
  type: 'HKID (Hong Kong)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!hkidValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.hk-hkid',
        category: 'pii',
        type: 'HKID (Hong Kong)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 0.95,
        redaction: '[REDACTED:HKID]',
      });
    }
    return findings;
  },
};
