import type { Detector, Finding } from '../types';

/**
 * Datadog API and APP keys are 32-char hex (API) or 40-char hex (APP).
 * Raw hex is too generic to flag on its own — we only catch when the
 * hex is preceded by an obvious identifier like DATADOG_API_KEY=.
 */
const PATTERN =
  /\b(?:DATADOG|DD)[_-]?(?:API|APP|APPLICATION)[_-]?KEY\s*[:=]\s*['"]?([a-f0-9]{32,40})\b/gi;

export const datadogDetector: Detector = {
  id: 'secret.datadog',
  category: 'secret',
  type: 'Datadog API Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const key = m[1];
      if (!key) continue;
      const start = (m.index ?? 0) + m[0].indexOf(key);
      findings.push({
        detectorId: 'secret.datadog',
        category: 'secret',
        type: 'Datadog API Key',
        severity: 'critical',
        match: key,
        start,
        end: start + key.length,
        confidence: 0.9,
        redaction: '[REDACTED:DATADOG_KEY]',
      });
    }
    return findings;
  },
};
