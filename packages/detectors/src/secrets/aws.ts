import type { Detector, Finding } from '../types';

// AWS Access Key IDs are deterministic: 20-char uppercase + digits with one
// of these prefixes: AKIA (user), ASIA (temp), AROA (role), AIDA (IAM user).
const PATTERN = /\b(?:AKIA|ASIA|AROA|AIDA)[0-9A-Z]{16}\b/g;

export const awsAccessKeyDetector: Detector = {
  id: 'secret.aws-access-key',
  category: 'secret',
  type: 'AWS Access Key ID',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.aws-access-key',
        category: 'secret',
        type: 'AWS Access Key ID',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:AWS_ACCESS_KEY]',
      });
    }
    return findings;
  },
};
