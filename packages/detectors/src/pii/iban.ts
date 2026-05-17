import type { Detector, Finding } from '../types';
import { ibanValid } from '../utils/iban';

// IBAN candidates: 2 letters + 2 digits + 11–30 alphanumerics, allowing spaces.
const CANDIDATE = /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]){11,30}\b/g;

export const ibanDetector: Detector = {
  id: 'pii.iban',
  category: 'pii',
  type: 'IBAN',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      const normalised = match.replace(/\s+/g, '');
      if (!ibanValid(normalised)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.iban',
        category: 'pii',
        type: `IBAN (${normalised.slice(0, 2)})`,
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:IBAN]',
      });
    }
    return findings;
  },
};
