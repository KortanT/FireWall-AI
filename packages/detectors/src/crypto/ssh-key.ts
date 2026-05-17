import type { Detector, Finding } from '../types';

/**
 * SSH-specific private-key formats not covered by the generic PEM detector.
 *
 *  1. PuTTY private key file (.ppk) — version 2 or 3.
 *     Header line is exactly:  `PuTTY-User-Key-File-<N>: <algorithm>`
 *     and the body is followed by `Private-MAC: ...`.
 *
 *  2. Headerless OpenSSH key body — starts with the base64 of
 *     "openssh-key-v1\0" which is `b3BlbnNzaC1rZXktdjEA`. Catches the
 *     case where someone pastes the body of an id_rsa file without the
 *     surrounding `-----BEGIN/END-----` markers.
 */
const PPK_PATTERN =
  /PuTTY-User-Key-File-\d+:\s*\S+[\s\S]+?Private-MAC:\s*[a-f0-9]+/g;
const OPENSSH_BODY_PATTERN = /\bb3BlbnNzaC1rZXktdjEA[A-Za-z0-9+/=]{40,}\b/g;

export const sshKeyDetector: Detector = {
  id: 'crypto.ssh-private-key',
  category: 'crypto',
  type: 'SSH Private Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];

    for (const m of text.matchAll(PPK_PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'crypto.ssh-private-key',
        category: 'crypto',
        type: 'PuTTY Private Key (.ppk)',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:SSH_PRIVATE_KEY]',
      });
    }

    for (const m of text.matchAll(OPENSSH_BODY_PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'crypto.ssh-private-key',
        category: 'crypto',
        type: 'OpenSSH Private Key (headerless body)',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 0.95,
        redaction: '[REDACTED:SSH_PRIVATE_KEY]',
      });
    }

    return findings;
  },
};
