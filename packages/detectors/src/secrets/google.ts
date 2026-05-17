import type { Detector, Finding } from '../types';

// Google API key format: AIza + 35 chars from [A-Za-z0-9_-].
const PATTERN = /\bAIza[0-9A-Za-z_-]{35}\b/g;

export const googleApiKeyDetector: Detector = {
  id: 'secret.google-api-key',
  category: 'secret',
  type: 'Google API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.google-api-key',
        category: 'secret',
        type: 'Google API Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:GOOGLE_API_KEY]',
      });
    }
    return findings;
  },
};
