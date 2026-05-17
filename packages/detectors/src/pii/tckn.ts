import type { Detector, Finding } from '../types';
import { tcKimlikValid } from '../utils/tckn';

// 11 consecutive digits; the algorithm in tcKimlikValid filters out anything
// that isn't a real-shaped TC Kimlik No.
const CANDIDATE = /\b\d{11}\b/g;

export const tcKimlikDetector: Detector = {
  id: 'pii.tc-kimlik',
  category: 'pii',
  type: 'TC Kimlik No',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!tcKimlikValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.tc-kimlik',
        category: 'pii',
        type: 'TC Kimlik No',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:TC_KIMLIK]',
      });
    }
    return findings;
  },
};
