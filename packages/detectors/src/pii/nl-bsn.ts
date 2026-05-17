import type { Detector, Finding } from '../types';
import { bsnValid } from '../utils/dutch-bsn';

// 8 or 9 digits with no separators (BSN is always written compact).
const CANDIDATE = /\b\d{8,9}\b/g;

export const bsnDetector: Detector = {
  id: 'pii.nl-bsn',
  category: 'pii',
  type: 'BSN (Netherlands)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!bsnValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.nl-bsn',
        category: 'pii',
        type: 'BSN (Netherlands)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:BSN]',
      });
    }
    return findings;
  },
};
