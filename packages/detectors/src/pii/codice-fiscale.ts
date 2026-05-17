import type { Detector, Finding } from '../types';
import { codiceFiscaleValid } from '../utils/codice-fiscale';

// 16 alphanumeric chars in a specific letter/digit pattern.
const CANDIDATE = /\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b/g;

export const codiceFiscaleDetector: Detector = {
  id: 'pii.codice-fiscale-it',
  category: 'pii',
  type: 'Codice Fiscale (Italy)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!codiceFiscaleValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.codice-fiscale-it',
        category: 'pii',
        type: 'Codice Fiscale (Italy)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:CODICE_FISCALE]',
      });
    }
    return findings;
  },
};
