import type { Detector, Finding } from '../types';

// GitLab Personal Access Token: glpat- + 20 chars
const PATTERN = /\bglpat-[A-Za-z0-9_-]{20}\b/g;

export const gitlabTokenDetector: Detector = {
  id: 'secret.gitlab-token',
  category: 'secret',
  type: 'GitLab Personal Access Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.gitlab-token',
        category: 'secret',
        type: 'GitLab Personal Access Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:GITLAB_TOKEN]',
      });
    }
    return findings;
  },
};
