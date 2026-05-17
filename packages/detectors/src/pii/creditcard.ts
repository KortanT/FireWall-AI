import type { Detector, Finding } from '../types';
import { luhnValid } from '../utils/luhn';

// 13–19 digits, optionally split by spaces or dashes. We reject anything
// failing Luhn so false positives stay near zero.
const CANDIDATE = /\b(?:\d[ -]?){12,18}\d\b/g;

function brandOf(pan: string): string {
  if (/^4\d{12}(\d{3})?(\d{3})?$/.test(pan)) return 'Visa';
  if (/^(5[1-5]\d{14}|2(?:2[2-9]\d|[3-6]\d{2}|7[01]\d|720)\d{12})$/.test(pan)) return 'Mastercard';
  if (/^3[47]\d{13}$/.test(pan)) return 'American Express';
  if (/^(6011|65\d{2}|64[4-9]\d|622\d)\d{12,15}$/.test(pan)) return 'Discover';
  if (/^35(2[89]|[3-8]\d)\d{12}$/.test(pan)) return 'JCB';
  if (/^3(?:0[0-5]|[68]\d)\d{11}$/.test(pan)) return 'Diners Club';
  return 'Card';
}

export const creditCardDetector: Detector = {
  id: 'pii.credit-card',
  category: 'pii',
  type: 'Credit Card Number',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      const digits = match.replace(/[ -]/g, '');
      if (digits.length < 13 || digits.length > 19) continue;
      if (!luhnValid(digits)) continue;
      const start = m.index ?? 0;
      const brand = brandOf(digits);
      findings.push({
        detectorId: 'pii.credit-card',
        category: 'pii',
        type: `${brand} (Credit Card)`,
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: `[REDACTED:CREDIT_CARD ${brand}]`,
      });
    }
    return findings;
  },
};
