import { describe, expect, it } from 'vitest';
import { googleApiKeyDetector } from './google';

// AIza + exactly 35 chars from [A-Za-z0-9_-]
const K1 = 'AIzaSyA-aBcDeFgHiJkLmNoPqRsTuVwXyZ01234';
const K2 = 'AIza__-_aBcDeFgHiJkLmNoPqRsTuVwXyZ01234';

describe('googleApiKeyDetector', () => {
  it('detects a Google API key', () => {
    expect(googleApiKeyDetector.scan(`key=${K1}`)).toHaveLength(1);
  });

  it('detects keys with underscores and dashes', () => {
    expect(googleApiKeyDetector.scan(K2)).toHaveLength(1);
  });

  it('ignores prose mentioning AIza', () => {
    expect(googleApiKeyDetector.scan('the AIza prefix marks Google keys')).toHaveLength(0);
  });

  it('ignores keys with wrong length', () => {
    expect(googleApiKeyDetector.scan('AIza1234')).toHaveLength(0);
  });
});
