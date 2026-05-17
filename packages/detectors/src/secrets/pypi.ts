import type { Detector, Finding } from '../types';

// PyPI API tokens: pypi-AgEI + base64url payload.
const PATTERN = /\bpypi-AgEI[A-Za-z0-9_-]{50,}\b/g;

export const pypiTokenDetector: Detector = {
  id: 'secret.pypi-token',
  category: 'secret',
  type: 'PyPI API Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.pypi-token',
        category: 'secret',
        type: 'PyPI API Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:PYPI_TOKEN]',
      });
    }
    return findings;
  },
};
