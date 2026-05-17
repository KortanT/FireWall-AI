import type { Detector, Finding } from '../types';

/**
 * Twilio credentials:
 *   - Account SID: AC + 32 hex
 *   - API Key SID: SK + 32 hex
 *   - Auth tokens are 32-char hex — too generic to flag without context, so
 *     we only catch the SID prefixes here.
 */
const PATTERN = /\b(?:AC|SK)[a-f0-9]{32}\b/g;

export const twilioDetector: Detector = {
  id: 'secret.twilio',
  category: 'secret',
  type: 'Twilio Credential',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.twilio',
        category: 'secret',
        type: match.startsWith('SK') ? 'Twilio API Key' : 'Twilio Account SID',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:TWILIO]',
      });
    }
    return findings;
  },
};
