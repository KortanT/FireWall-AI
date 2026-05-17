import type { Detector, Finding } from '../types';

// SendGrid: SG. + 22 chars + . + 43 chars
const PATTERN = /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}\b/g;

export const sendgridDetector: Detector = {
  id: 'secret.sendgrid',
  category: 'secret',
  type: 'SendGrid API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.sendgrid',
        category: 'secret',
        type: 'SendGrid API Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:SENDGRID_API_KEY]',
      });
    }
    return findings;
  },
};
