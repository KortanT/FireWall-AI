import { describe, expect, it } from 'vitest';
import { codiceFiscaleDetector } from './codice-fiscale';

describe('codiceFiscaleDetector', () => {
  it('detects a valid codice fiscale', () => {
    expect(codiceFiscaleDetector.scan('CF: RSSMRA85T10A562S')).toHaveLength(1);
  });
  it('rejects a wrong-check codice', () => {
    expect(codiceFiscaleDetector.scan('RSSMRA85T10A562A')).toHaveLength(0);
  });
  it('rejects random 16 chars', () => {
    expect(codiceFiscaleDetector.scan('AAAAAA00A00A000A')).toHaveLength(0);
  });
});
