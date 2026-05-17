import type { Detector, Finding } from '../types';

/**
 * French NIR (numéro de sécurité sociale) — 15 digits.
 * First 13 = personal info, last 2 = check.
 * Check = 97 - ((first 13 as integer) mod 97).
 *
 * Corsica edge case (1A/1B/2A/2B in positions 6-7) is omitted from V1.
 */
const CANDIDATE = /\b[12][\s.]?\d{2}[\s.]?\d{2}[\s.]?\d{2,3}[\s.]?\d{3}[\s.]?\d{3}[\s.]?\d{2}\b/g;

function nirValid(s: string): boolean {
  const compact = s.replace(/[\s.]/g, '');
  if (!/^[12]\d{14}$/.test(compact)) return false;
  const body = compact.slice(0, 13);
  const check = Number.parseInt(compact.slice(13), 10);
  // Big-number-safe mod via piecewise reduction.
  let remainder = 0;
  for (const ch of body) {
    remainder = (remainder * 10 + (ch.charCodeAt(0) - 48)) % 97;
  }
  return 97 - remainder === check;
}

export const nirDetector: Detector = {
  id: 'pii.nir-fr',
  category: 'pii',
  type: 'NIR (France)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!nirValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.nir-fr',
        category: 'pii',
        type: 'NIR (France)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:NIR]',
      });
    }
    return findings;
  },
};
