import type { Detector, Finding } from '../types';

// Mailchimp API key: <32 hex>-us<digits>  (datacenter suffix)
const PATTERN = /\b[a-f0-9]{32}-us\d{1,2}\b/g;

export const mailchimpKeyDetector: Detector = {
  id: 'secret.mailchimp-key',
  category: 'secret',
  type: 'Mailchimp API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.mailchimp-key',
        category: 'secret',
        type: 'Mailchimp API Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:MAILCHIMP_KEY]',
      });
    }
    return findings;
  },
};
