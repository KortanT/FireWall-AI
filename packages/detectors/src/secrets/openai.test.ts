import { describe, expect, it } from 'vitest';
import { openaiKeyDetector } from './openai';

describe('openaiKeyDetector', () => {
  // ---- True positives ----
  it('detects a legacy sk- key inside a prompt', () => {
    const text = 'Here is my key: sk-abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKL please use it.';
    const findings = openaiKeyDetector.scan(text);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.match).toMatch(/^sk-/);
  });

  it('detects an sk-proj- project key', () => {
    const text =
      'token = "sk-proj-Abc123_Def456-Ghi789Jkl0Mn1Op2Qr3St4Uv5Wx6Yz"';
    const findings = openaiKeyDetector.scan(text);
    expect(findings).toHaveLength(1);
  });

  it('detects an sk-svcacct- service-account key', () => {
    const text = 'OPENAI=sk-svcacct-Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk1Ll2Mm3';
    const findings = openaiKeyDetector.scan(text);
    expect(findings).toHaveLength(1);
  });

  it('detects an sk-admin- key', () => {
    const text = 'admin=sk-admin-Zz9Yy8Xx7Ww6Vv5Uu4Tt3Ss2Rr1Qq0Pp1Oo2Nn3Mm4';
    const findings = openaiKeyDetector.scan(text);
    expect(findings).toHaveLength(1);
  });

  it('detects multiple keys in one prompt', () => {
    const text = `
      first sk-Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk1Ll2Mm3Nn4Oo5Pp6
      second sk-proj-Zz9Yy8Xx7Ww6Vv5Uu4Tt3Ss2Rr1Qq0Pp1Oo2Nn3Mm4
    `;
    expect(openaiKeyDetector.scan(text)).toHaveLength(2);
  });

  // ---- True negatives ----
  it('does not flag plain sentences', () => {
    expect(openaiKeyDetector.scan('I have a question about my account.')).toHaveLength(0);
  });

  it('does not flag the literal string "sk-..."', () => {
    expect(openaiKeyDetector.scan('Format your key like sk-...')).toHaveLength(0);
  });

  it('does not flag a too-short token', () => {
    expect(openaiKeyDetector.scan('sk-short')).toHaveLength(0);
  });

  it('does not flag stripe-style sk_live_ keys', () => {
    // underscores after sk, not a dash — should not match
    expect(openaiKeyDetector.scan('sk_live_1234567890abcdefghij')).toHaveLength(0);
  });

  it('does not flag prose containing "sk" and dashes', () => {
    expect(openaiKeyDetector.scan('Use the SDK — sk-helpers-do-not-exist')).toHaveLength(0);
  });

  // ---- Finding shape ----
  it('returns correct offsets and metadata', () => {
    const key = 'sk-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1234';
    const text = `prefix ${key} suffix`;
    const [finding] = openaiKeyDetector.scan(text);
    expect(finding).toBeDefined();
    expect(finding!.start).toBe(7);
    expect(finding!.end).toBe(7 + key.length);
    expect(text.slice(finding!.start, finding!.end)).toBe(key);
    expect(finding!.severity).toBe('critical');
    expect(finding!.redaction).toBe('[REDACTED:OPENAI_API_KEY]');
  });
});
