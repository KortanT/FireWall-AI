import type { Detector, Finding } from '../types';

// Sentry DSN: https://<32 hex>@<host>.ingest(.<region>)?.sentry.io/<project-id>
const PATTERN =
  /\bhttps?:\/\/[a-f0-9]{32}@[a-z0-9.-]+\.ingest(?:\.[a-z0-9-]+)?\.sentry\.io\/\d+\b/g;

export const sentryDsnDetector: Detector = {
  id: 'secret.sentry-dsn',
  category: 'secret',
  type: 'Sentry DSN',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.sentry-dsn',
        category: 'secret',
        type: 'Sentry DSN',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:SENTRY_DSN]',
      });
    }
    return findings;
  },
};
