import type { Detector, Finding } from '../types';
import { peselValid } from '../utils/pl-pesel';

const CANDIDATE = /\b\d{11}\b/g;

export const peselDetector: Detector = {
  id: 'pii.pl-pesel',
  category: 'pii',
  type: 'PESEL (Poland)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!peselValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.pl-pesel',
        category: 'pii',
        type: 'PESEL (Poland)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:PESEL]',
      });
    }
    return findings;
  },
};
