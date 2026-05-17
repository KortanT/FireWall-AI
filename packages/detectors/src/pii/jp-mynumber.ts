import type { Detector, Finding } from '../types';
import { myNumberValid } from '../utils/jp-mynumber';

const CANDIDATE = /\b\d{12}\b/g;

export const myNumberDetector: Detector = {
  id: 'pii.jp-mynumber',
  category: 'pii',
  type: 'My Number (Japan)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!myNumberValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.jp-mynumber',
        category: 'pii',
        type: 'My Number (Japan)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:MY_NUMBER]',
      });
    }
    return findings;
  },
};
