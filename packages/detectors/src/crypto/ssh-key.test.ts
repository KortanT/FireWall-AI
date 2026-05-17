import { describe, expect, it } from 'vitest';
import { sshKeyDetector } from './ssh-key';

const PPK = `PuTTY-User-Key-File-3: ssh-ed25519
Encryption: none
Comment: ed25519-key-20240101
Public-Lines: 2
AAAAC3NzaC1lZDI1NTE5AAAAIH8jJ2x8aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789AbCd
Private-Lines: 1
AAAAIH8jJ2x8aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789AbCdEfGhIjKl
Private-MAC: 0123456789abcdef0123456789abcdef01234567`;

const OPENSSH_BODY =
  'b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZWQ';

describe('sshKeyDetector', () => {
  it('detects a PuTTY v3 PPK', () => {
    const findings = sshKeyDetector.scan(PPK);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.type).toContain('PuTTY');
  });

  it('detects a headerless OpenSSH body', () => {
    const findings = sshKeyDetector.scan(`paste: ${OPENSSH_BODY}`);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.type).toContain('OpenSSH');
  });

  it('does not flag prose mentioning ssh keys', () => {
    expect(sshKeyDetector.scan('add your ssh key to the agent')).toHaveLength(0);
  });

  it('does not flag a PEM PRIVATE KEY block (handled elsewhere)', () => {
    const pem = `-----BEGIN OPENSSH PRIVATE KEY-----\nzzz\n-----END OPENSSH PRIVATE KEY-----`;
    expect(sshKeyDetector.scan(pem)).toHaveLength(0);
  });
});
