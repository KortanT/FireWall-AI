import type { Detector, Finding } from '../types';

// Match the whole PEM block including header/footer.
// Captures: RSA, DSA, EC, OPENSSH, ENCRYPTED, PGP, or unlabelled.
const PATTERN =
  /-----BEGIN (?:(?:RSA|DSA|EC|OPENSSH|ENCRYPTED|PGP) )?PRIVATE KEY-----[\s\S]+?-----END (?:(?:RSA|DSA|EC|OPENSSH|ENCRYPTED|PGP) )?PRIVATE KEY-----/g;

function labelFor(match: string): string {
  if (match.includes('RSA PRIVATE KEY')) return 'RSA Private Key';
  if (match.includes('EC PRIVATE KEY')) return 'EC Private Key';
  if (match.includes('DSA PRIVATE KEY')) return 'DSA Private Key';
  if (match.includes('OPENSSH PRIVATE KEY')) return 'OpenSSH Private Key';
  if (match.includes('ENCRYPTED PRIVATE KEY')) return 'Encrypted PKCS#8 Key';
  if (match.includes('PGP PRIVATE KEY')) return 'PGP Private Key';
  return 'Private Key';
}

export const privateKeyDetector: Detector = {
  id: 'crypto.private-key',
  category: 'crypto',
  type: 'Private Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'crypto.private-key',
        category: 'crypto',
        type: labelFor(match),
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:PRIVATE_KEY]',
      });
    }
    return findings;
  },
};
