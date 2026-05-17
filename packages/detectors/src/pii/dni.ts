import type { Detector, Finding } from '../types';
import { spanishIdValid } from '../utils/spanish-id';

// DNI: 8 digits + letter; NIE: X|Y|Z + 7 digits + letter.
const CANDIDATE = /\b(?:[XYZ]\d{7}|\d{8})[\s-]?[A-Z]\b/g;

export const dniDetector: Detector = {
  id: 'pii.dni-es',
  category: 'pii',
  type: 'DNI / NIE (Spain)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!spanishIdValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.dni-es',
        category: 'pii',
        type: 'DNI / NIE (Spain)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:DNI]',
      });
    }
    return findings;
  },
};
