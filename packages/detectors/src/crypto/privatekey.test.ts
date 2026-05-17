import { describe, expect, it } from 'vitest';
import { privateKeyDetector } from './privatekey';

const RSA = `-----BEGIN RSA PRIVATE KEY-----
MIIEogIBAAKCAQEAfakefake1234567890aBcDeFgHiJkLmNoPqRsTuVwXyZ
abcdefghijklmnopqrstuvwxyz0123456789+/abcdefghijklmnopqrstuv
-----END RSA PRIVATE KEY-----`;

const OPENSSH = `-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZWQ
-----END OPENSSH PRIVATE KEY-----`;

const PKCS8 = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDfakefakefake==
-----END PRIVATE KEY-----`;

describe('privateKeyDetector', () => {
  it('detects an RSA private key block', () => {
    const findings = privateKeyDetector.scan(`here is the key:\n${RSA}\nend`);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.type).toBe('RSA Private Key');
  });

  it('detects an OPENSSH private key block', () => {
    const [f] = privateKeyDetector.scan(OPENSSH);
    expect(f).toBeDefined();
    expect(f!.type).toBe('OpenSSH Private Key');
  });

  it('detects an unlabelled PKCS#8 private key', () => {
    expect(privateKeyDetector.scan(PKCS8)).toHaveLength(1);
  });

  it('does not flag a public key block', () => {
    const pub = `-----BEGIN PUBLIC KEY-----\nfoo\n-----END PUBLIC KEY-----`;
    expect(privateKeyDetector.scan(pub)).toHaveLength(0);
  });

  it('does not flag prose mentioning private key', () => {
    expect(privateKeyDetector.scan('keep your private key secret')).toHaveLength(0);
  });
});
