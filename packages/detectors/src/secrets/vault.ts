import type { Detector, Finding } from '../types';

// HashiCorp Vault tokens: hvs. (service) or hvb. (batch) followed by
// base64url payload (typically 90-100 chars).
const PATTERN = /\bhv[bs]\.[A-Za-z0-9_-]{90,150}\b/g;

export const vaultTokenDetector: Detector = {
  id: 'secret.vault-token',
  category: 'secret',
  type: 'HashiCorp Vault Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.vault-token',
        category: 'secret',
        type: 'HashiCorp Vault Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:VAULT_TOKEN]',
      });
    }
    return findings;
  },
};
