import { describe, expect, it } from 'vitest';
import { sinDetector } from './sin';

describe('sinDetector', () => {
  // 130-692-544 is Luhn-valid and starts with 1 (valid issuance prefix).
  it('detects a hyphenated SIN', () => {
    expect(sinDetector.scan('SIN: 130-692-544')).toHaveLength(1);
  });
  it('detects a plain 9-digit SIN', () => {
    expect(sinDetector.scan('130692544')).toHaveLength(1);
  });
  it('rejects an 8-prefixed SIN', () => {
    expect(sinDetector.scan('846454286')).toHaveLength(0);
  });
  it('rejects a 0-prefixed Luhn-bad SIN', () => {
    expect(sinDetector.scan('012345678')).toHaveLength(0);
  });
});
