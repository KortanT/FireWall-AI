import { describe, expect, it } from 'vitest';
import { anthropicKeyDetector } from './anthropic';

describe('anthropicKeyDetector', () => {
  it('detects a synthetic api03 key', () => {
    const key =
      'sk-ant-api03-aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789aBcDeFgHiJkLmNo';
    const findings = anthropicKeyDetector.scan(`use ${key} now`);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.match).toBe(key);
    expect(findings[0]!.severity).toBe('critical');
  });

  it('detects an admin variant', () => {
    const key =
      'sk-ant-admin01-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIjKlMnOp';
    expect(anthropicKeyDetector.scan(key)).toHaveLength(1);
  });

  it('ignores benign prose', () => {
    expect(anthropicKeyDetector.scan('Anthropic announced Claude.')).toHaveLength(0);
  });

  it('ignores OpenAI keys', () => {
    expect(
      anthropicKeyDetector.scan('sk-Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk1Ll2Mm3Nn4Oo5Pp6'),
    ).toHaveLength(0);
  });
});
