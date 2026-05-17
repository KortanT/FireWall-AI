import type { Detector, Finding } from '../types';

// Pragmatic email regex: covers RFC 5322 in practice without being absurd.
const PATTERN =
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,24}\b/g;

function obfuscate(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '[REDACTED:EMAIL]';
  const shown = local.length <= 2 ? local[0] : `${local[0]}${local[local.length - 1]}`;
  return `${shown}***@${domain}`;
}

export const emailDetector: Detector = {
  id: 'pii.email',
  category: 'pii',
  type: 'Email Address',
  severity: 'medium',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.email',
        category: 'pii',
        type: 'Email Address',
        severity: 'medium',
        match,
        start,
        end: start + match.length,
        confidence: 0.95,
        redaction: obfuscate(match),
      });
    }
    return findings;
  },
};
