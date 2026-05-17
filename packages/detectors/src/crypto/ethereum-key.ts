import type { Detector, Finding } from '../types';

/**
 * Ethereum / EVM private keys are 0x + 64 hex chars (32 bytes). A pure regex
 * would catch many false positives (any 64-hex blob), so we additionally
 * require an "0x" prefix and that the key contains at least one digit AND
 * a mix of a-f letters — keeps prose like "0x" followed by 64 'a's out.
 */
const PATTERN = /\b0x[a-fA-F0-9]{64}\b/g;

function looksLikeKey(hex: string): boolean {
  // Reject trivially repeated patterns (e.g. all-a, all-0).
  const unique = new Set(hex).size;
  if (unique < 6) return false;
  // Require at least one digit and one letter.
  if (!/[a-fA-F]/.test(hex)) return false;
  if (!/[0-9]/.test(hex)) return false;
  return true;
}

export const ethereumPrivateKeyDetector: Detector = {
  id: 'crypto.ethereum-private-key',
  category: 'crypto',
  type: 'Ethereum Private Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const hex = match.slice(2);
      if (!looksLikeKey(hex)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'crypto.ethereum-private-key',
        category: 'crypto',
        type: 'Ethereum Private Key',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 0.85,
        redaction: '[REDACTED:ETH_PRIVATE_KEY]',
      });
    }
    return findings;
  },
};
