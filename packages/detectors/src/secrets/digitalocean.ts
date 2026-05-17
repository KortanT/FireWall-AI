import type { Detector, Finding } from '../types';

// DigitalOcean personal access tokens: dop_v1_ + 64 hex.
// Refresh tokens: doo_v1_ + 64 hex. OAuth: doi_v1_ + 64 hex.
const PATTERN = /\bdo[opi]_v1_[a-f0-9]{64}\b/g;

export const digitalOceanDetector: Detector = {
  id: 'secret.digitalocean',
  category: 'secret',
  type: 'DigitalOcean Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.digitalocean',
        category: 'secret',
        type: 'DigitalOcean Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:DIGITALOCEAN_TOKEN]',
      });
    }
    return findings;
  },
};
