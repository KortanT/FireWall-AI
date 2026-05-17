import { describe, expect, it } from 'vitest';
import { creditCardDetector } from './creditcard';

describe('creditCardDetector', () => {
  it('detects a Visa test PAN (Stripe)', () => {
    const findings = creditCardDetector.scan('card: 4242 4242 4242 4242');
    expect(findings).toHaveLength(1);
    expect(findings[0]!.type).toContain('Visa');
  });

  it('detects Mastercard, Amex, Discover, JCB, Diners', () => {
    expect(creditCardDetector.scan('5555 5555 5555 4444')[0]!.type).toContain('Mastercard');
    expect(creditCardDetector.scan('3782 822463 10005')[0]!.type).toContain('American Express');
    expect(creditCardDetector.scan('6011111111111117')[0]!.type).toContain('Discover');
    expect(creditCardDetector.scan('3530111333300000')[0]!.type).toContain('JCB');
    expect(creditCardDetector.scan('30569309025904')[0]!.type).toContain('Diners');
  });

  it('rejects numbers that fail Luhn', () => {
    expect(creditCardDetector.scan('4242 4242 4242 4243')).toHaveLength(0);
  });

  it('ignores ordinary numeric runs', () => {
    expect(creditCardDetector.scan('order 1234567890123 placed')).toHaveLength(0);
  });

  it('ignores SSN-shaped numbers', () => {
    expect(creditCardDetector.scan('123-45-6789')).toHaveLength(0);
  });
});
