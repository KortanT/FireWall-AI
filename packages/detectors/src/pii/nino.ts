import type { Detector, Finding } from '../types';

/**
 * UK National Insurance Number — 2 letters + 6 digits + 1 letter (A-D).
 * NINOs don't have a checksum; we reject the documented invalid prefixes.
 *
 * Invalid prefixes: D, F, I, Q, U, V as first letter; O as second.
 * Invalid pairs: BG, GB, KN, NK, NT, TN, ZZ.
 */
const CANDIDATE = /\b[A-Z]{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?[A-D]\b/g;

const INVALID_PAIRS = new Set(['BG', 'GB', 'KN', 'NK', 'NT', 'TN', 'ZZ']);

function ninoValid(raw: string): boolean {
  const s = raw.replace(/[\s-]/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{6}[A-D]$/.test(s)) return false;
  const prefix = s.slice(0, 2);
  if (INVALID_PAIRS.has(prefix)) return false;
  if ('DFIQUV'.includes(prefix[0]!)) return false;
  if ('DFIQUVO'.includes(prefix[1]!)) return false;
  return true;
}

export const ninoDetector: Detector = {
  id: 'pii.nino-uk',
  category: 'pii',
  type: 'National Insurance Number (UK)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!ninoValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.nino-uk',
        category: 'pii',
        type: 'National Insurance Number (UK)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 0.95,
        redaction: '[REDACTED:NINO]',
      });
    }
    return findings;
  },
};
