import type { Detector, Finding } from '../types';
import { curpValid } from '../utils/mx-curp';

const CANDIDATE = /\b[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z\d]\d\b/g;

export const curpDetector: Detector = {
  id: 'pii.mx-curp',
  category: 'pii',
  type: 'CURP (Mexico)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!curpValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.mx-curp',
        category: 'pii',
        type: 'CURP (Mexico)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:CURP]',
      });
    }
    return findings;
  },
};
