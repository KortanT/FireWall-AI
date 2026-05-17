import type { Detector, Finding } from '../types';

const PREFIX_TO_LABEL: Record<string, string> = {
  ghp_: 'Personal Access Token',
  gho_: 'OAuth Token',
  ghs_: 'Server-to-Server Token',
  ghr_: 'Refresh Token',
  ghu_: 'User-to-Server Token',
};

// Classic GitHub tokens: gh[porsu]_ + 36 chars
const CLASSIC = /\bgh[porsu]_[A-Za-z0-9]{36}\b/g;
// Fine-grained PATs: github_pat_ + 22 + _ + 59 chars (82 chars total after prefix)
const FINE_GRAINED = /\bgithub_pat_[A-Za-z0-9]{22}_[A-Za-z0-9]{59}\b/g;

export const githubTokenDetector: Detector = {
  id: 'secret.github-token',
  category: 'secret',
  type: 'GitHub Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];

    for (const m of text.matchAll(CLASSIC)) {
      const match = m[0];
      const prefix = match.slice(0, 4);
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.github-token',
        category: 'secret',
        type: `GitHub ${PREFIX_TO_LABEL[prefix] ?? 'Token'}`,
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:GITHUB_TOKEN]',
      });
    }

    for (const m of text.matchAll(FINE_GRAINED)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.github-token',
        category: 'secret',
        type: 'GitHub Fine-Grained Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:GITHUB_TOKEN]',
      });
    }

    return findings;
  },
};
