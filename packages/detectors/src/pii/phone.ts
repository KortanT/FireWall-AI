import type { Detector, Finding } from '../types';

/**
 * Phone detection is intrinsically lossy. We err on the side of false
 * negatives over false positives because random numeric runs are everywhere.
 *
 * Accepted shapes:
 *  - E.164: +CC NNNNNNN... (7–14 national digits, leading non-zero CC)
 *  - Turkey: 0 5XX XXX XX XX  (with optional spaces, dots, dashes, parentheses)
 *  - US:     (NNN) NNN-NNNN   or NNN-NNN-NNNN   or NNN.NNN.NNNN
 */
const PATTERNS: Array<{ re: RegExp; type: string }> = [
  // International E.164 with explicit '+' and 7–14 digits after country code.
  { re: /\+[1-9]\d{1,3}[\s.-]?\d{2,4}([\s.-]?\d{2,4}){1,4}/g, type: 'Phone Number (international)' },
  // Turkey: 05xx with separators.
  { re: /\b0[\s.-]?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b/g, type: 'Phone Number (TR)' },
  // US: (NNN) NNN-NNNN style.
  { re: /\(\d{3}\)[\s.-]?\d{3}[\s.-]?\d{4}/g, type: 'Phone Number (US)' },
  // US: NNN-NNN-NNNN style.
  { re: /\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b/g, type: 'Phone Number (US)' },
];

function normaliseDigits(match: string): string {
  return match.replace(/[^\d+]/g, '');
}

export const phoneDetector: Detector = {
  id: 'pii.phone',
  category: 'pii',
  type: 'Phone Number',
  severity: 'medium',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    const taken: Array<[number, number]> = [];
    for (const { re, type } of PATTERNS) {
      for (const m of text.matchAll(re)) {
        const match = m[0];
        const start = m.index ?? 0;
        const end = start + match.length;
        // Require at least 8 actual digits so we don't flag "12-34-5678" style codes.
        if (normaliseDigits(match).replace(/^\+/, '').length < 8) continue;
        // Skip overlaps with already-found ranges (multiple patterns can match).
        if (taken.some(([s, e]) => start < e && end > s)) continue;
        taken.push([start, end]);
        findings.push({
          detectorId: 'pii.phone',
          category: 'pii',
          type,
          severity: 'medium',
          match,
          start,
          end,
          confidence: 0.8,
          redaction: '[REDACTED:PHONE]',
        });
      }
    }
    findings.sort((a, b) => a.start - b.start);
    return findings;
  },
};
