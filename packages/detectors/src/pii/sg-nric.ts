import type { Detector, Finding } from '../types';
import { sgNricValid } from '../utils/sg-nric';

const CANDIDATE = /\b[STFGMstfgm]\d{7}[A-Za-z]\b/g;

export const sgNricDetector: Detector = {
  id: 'pii.sg-nric',
  category: 'pii',
  type: 'NRIC / FIN (Singapore)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!sgNricValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.sg-nric',
        category: 'pii',
        type: 'NRIC / FIN (Singapore)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:NRIC]',
      });
    }
    return findings;
  },
};
