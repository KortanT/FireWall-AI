import type { Detector, Finding } from '../types';
import { weightedMod11Valid } from '../utils/mod11';

// Australian TFN — 9 digits; weighted mod 11 with weights below.
const WEIGHTS = [1, 4, 3, 7, 5, 8, 6, 9, 10];
const CANDIDATE = /\b\d{3}[\s-]?\d{3}[\s-]?\d{3}\b/g;

export const tfnDetector: Detector = {
  id: 'pii.tfn-au',
  category: 'pii',
  type: 'Tax File Number (Australia)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      const digits = match.replace(/[\s-]/g, '');
      if (!weightedMod11Valid(digits, WEIGHTS)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.tfn-au',
        category: 'pii',
        type: 'Tax File Number (Australia)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 0.9,
        redaction: '[REDACTED:TFN]',
      });
    }
    return findings;
  },
};
