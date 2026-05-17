import type { Detector, Finding } from '../types';
import { verhoeffValid } from '../utils/verhoeff';

// 12 digits, optionally split into 4-4-4 groups; first digit must be 2-9.
const CANDIDATE = /\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/g;

function aadhaarValid(raw: string): boolean {
  const s = raw.replace(/[\s-]/g, '');
  if (!/^[2-9]\d{11}$/.test(s)) return false;
  return verhoeffValid(s);
}

export const aadhaarDetector: Detector = {
  id: 'pii.aadhaar-in',
  category: 'pii',
  type: 'Aadhaar (India)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!aadhaarValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.aadhaar-in',
        category: 'pii',
        type: 'Aadhaar (India)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:AADHAAR]',
      });
    }
    return findings;
  },
};
