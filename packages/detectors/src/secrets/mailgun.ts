import type { Detector, Finding } from '../types';

// Mailgun API key: key-<32 hex>
const PATTERN = /\bkey-[a-f0-9]{32}\b/g;

export const mailgunKeyDetector: Detector = {
  id: 'secret.mailgun-key',
  category: 'secret',
  type: 'Mailgun API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.mailgun-key',
        category: 'secret',
        type: 'Mailgun API Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:MAILGUN_KEY]',
      });
    }
    return findings;
  },
};
