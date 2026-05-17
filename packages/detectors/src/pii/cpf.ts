import type { Detector, Finding } from '../types';
import { cpfValid } from '../utils/cpf';

// Either dotted (123.456.789-09) or plain (12345678909).
const CANDIDATE = /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{11}\b/g;

export const cpfDetector: Detector = {
  id: 'pii.cpf-br',
  category: 'pii',
  type: 'CPF (Brazil)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!cpfValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.cpf-br',
        category: 'pii',
        type: 'CPF (Brazil)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:CPF]',
      });
    }
    return findings;
  },
};
