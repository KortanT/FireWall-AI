import type { Detector, Finding } from '../types';

// Slack tokens: xox[abprs] + numeric segments + 24+ char secret.
const PATTERN =
  /\bxox[abprs]-[0-9]{10,}-[0-9]{10,}(?:-[0-9]{10,})?-[A-Za-z0-9]{24,}\b/g;

export const slackTokenDetector: Detector = {
  id: 'secret.slack-token',
  category: 'secret',
  type: 'Slack Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.slack-token',
        category: 'secret',
        type: 'Slack Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:SLACK_TOKEN]',
      });
    }
    return findings;
  },
};
