import type { Detector, Finding } from '../types';
import { cnIdValid } from '../utils/cn-id';

const CANDIDATE = /\b\d{17}[\dXx]\b/g;

export const cnIdDetector: Detector = {
  id: 'pii.cn-id',
  category: 'pii',
  type: 'Resident ID (China)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!cnIdValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.cn-id',
        category: 'pii',
        type: 'Resident ID (China)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:CN_ID]',
      });
    }
    return findings;
  },
};
