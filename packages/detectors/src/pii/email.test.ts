import { describe, expect, it } from 'vitest';
import { emailDetector } from './email';

describe('emailDetector', () => {
  it('detects a basic email', () => {
    const findings = emailDetector.scan('reach me at john.doe@example.com please');
    expect(findings).toHaveLength(1);
    expect(findings[0]!.match).toBe('john.doe@example.com');
  });

  it('detects plus-addressed emails', () => {
    expect(emailDetector.scan('alice+work@acme.co.uk')).toHaveLength(1);
  });

  it('detects multiple emails', () => {
    const t = 'send to a@b.com and also c@d.io for review';
    expect(emailDetector.scan(t)).toHaveLength(2);
  });

  it('produces a partially-obfuscated redaction', () => {
    const [f] = emailDetector.scan('john.doe@example.com');
    expect(f!.redaction).toMatch(/^j.*?@example\.com$/);
  });

  it('does not flag plain words with @ inside code', () => {
    expect(emailDetector.scan('use the @ symbol')).toHaveLength(0);
  });

  it('does not flag emails missing a TLD', () => {
    expect(emailDetector.scan('user@localhost')).toHaveLength(0);
  });
});
