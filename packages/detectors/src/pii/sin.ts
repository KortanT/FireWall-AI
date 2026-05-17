import type { Detector, Finding } from '../types';
import { luhnValid } from '../utils/luhn';

/**
 * Canadian Social Insurance Number — 9 digits, Luhn-checked. Optional
 * NNN-NNN-NNN grouping. First digit can't be 0 or 8.
 */
const CANDIDATE = /\b\d{3}[\s-]?\d{3}[\s-]?\d{3}\b/g;

function sinValid(raw: string): boolean {
  const digits = raw.replace(/[\s-]/g, '');
  if (digits.length !== 9) return false;
  if (digits[0] === '0' || digits[0] === '8') return false;
  return luhnValid(digits);
}

export const sinDetector: Detector = {
  id: 'pii.sin-ca',
  category: 'pii',
  type: 'Social Insurance Number (Canada)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!sinValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.sin-ca',
        category: 'pii',
        type: 'Social Insurance Number (Canada)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 0.9,
        redaction: '[REDACTED:SIN]',
      });
    }
    return findings;
  },
};
