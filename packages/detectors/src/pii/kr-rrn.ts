import type { Detector, Finding } from '../types';
import { rrnValid } from '../utils/kr-rrn';

// YYMMDD-SXXXXXX or 13 raw digits
const CANDIDATE = /\b\d{6}-?\d{7}\b/g;

export const rrnDetector: Detector = {
  id: 'pii.kr-rrn',
  category: 'pii',
  type: 'Resident Registration No. (Korea)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!rrnValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.kr-rrn',
        category: 'pii',
        type: 'Resident Registration No. (Korea)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:KR_RRN]',
      });
    }
    return findings;
  },
};
