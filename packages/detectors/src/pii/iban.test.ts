import { describe, expect, it } from 'vitest';
import { ibanDetector } from './iban';

describe('ibanDetector', () => {
  it('detects a GB IBAN with spaces', () => {
    expect(ibanDetector.scan('account: GB82 WEST 1234 5698 7654 32')).toHaveLength(1);
  });

  it('detects a DE IBAN without spaces', () => {
    expect(ibanDetector.scan('DE89370400440532013000')).toHaveLength(1);
  });

  it('detects a TR IBAN', () => {
    const findings = ibanDetector.scan('IBAN: TR320010009999901234567890');
    expect(findings).toHaveLength(1);
    expect(findings[0]!.type).toContain('TR');
  });

  it('rejects mutated IBANs', () => {
    expect(ibanDetector.scan('GB82 WEST 1234 5698 7654 33')).toHaveLength(0);
  });

  it('ignores prose mentioning IBAN', () => {
    expect(ibanDetector.scan('please send your IBAN')).toHaveLength(0);
  });
});
