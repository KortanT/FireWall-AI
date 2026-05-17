import type { Detector, Finding } from '../types';
import { luhnValid } from '../utils/luhn';

// South African ID: YYMMDD + SSSS (sequence) + C (citizenship) + A (race, deprecated, 8 historically) + Z (Luhn check)
// 13 digits total. Last digit is Luhn over all 13.
const CANDIDATE = /\b\d{13}\b/g;

function zaIdValid(s: string): boolean {
  if (!luhnValid(s)) return false;
  // Validate date prefix is plausible (DD between 01-31, MM between 01-12).
  const mm = Number.parseInt(s.slice(2, 4), 10);
  const dd = Number.parseInt(s.slice(4, 6), 10);
  if (mm < 1 || mm > 12) return false;
  if (dd < 1 || dd > 31) return false;
  return true;
}

export const zaIdDetector: Detector = {
  id: 'pii.za-id',
  category: 'pii',
  type: 'National ID (South Africa)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!zaIdValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.za-id',
        category: 'pii',
        type: 'National ID (South Africa)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 0.95,
        redaction: '[REDACTED:ZA_ID]',
      });
    }
    return findings;
  },
};
