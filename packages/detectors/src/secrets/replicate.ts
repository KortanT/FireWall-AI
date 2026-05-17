import type { Detector, Finding } from '../types';

// Replicate API token: r8_ + 40 base62 chars
const PATTERN = /\br8_[A-Za-z0-9]{37,40}\b/g;

export const replicateTokenDetector: Detector = {
  id: 'secret.replicate-token',
  category: 'secret',
  type: 'Replicate API Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      // Require digit + uppercase to avoid prose like "r8_aaaaaaaa..."
      const suffix = match.slice(3);
      if (!/\d/.test(suffix)) continue;
      if (!/[A-Z]/.test(suffix)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.replicate-token',
        category: 'secret',
        type: 'Replicate API Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:REPLICATE_TOKEN]',
      });
    }
    return findings;
  },
};
