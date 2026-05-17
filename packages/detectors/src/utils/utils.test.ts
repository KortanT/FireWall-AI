import { describe, expect, it } from 'vitest';
import { ibanValid } from './iban';
import { luhnValid } from './luhn';
import { tcKimlikValid } from './tckn';

describe('luhnValid', () => {
  it('accepts known valid PANs', () => {
    expect(luhnValid('4242424242424242')).toBe(true); // Stripe Visa test
    expect(luhnValid('5555555555554444')).toBe(true); // Stripe Mastercard test
    expect(luhnValid('378282246310005')).toBe(true); // Amex test
    expect(luhnValid('6011111111111117')).toBe(true); // Discover test
  });

  it('rejects PAN with one altered digit', () => {
    expect(luhnValid('4242424242424243')).toBe(false);
  });

  it('rejects non-digit input', () => {
    expect(luhnValid('4242-4242-4242-4242')).toBe(false);
    expect(luhnValid('')).toBe(false);
  });
});

describe('ibanValid', () => {
  it('accepts published IBAN examples', () => {
    expect(ibanValid('GB82 WEST 1234 5698 7654 32')).toBe(true);
    expect(ibanValid('DE89370400440532013000')).toBe(true);
    expect(ibanValid('FR1420041010050500013M02606')).toBe(true);
    expect(ibanValid('TR320010009999901234567890')).toBe(true);
  });

  it('rejects mutated IBANs', () => {
    expect(ibanValid('GB82 WEST 1234 5698 7654 33')).toBe(false);
    expect(ibanValid('DE89370400440532013001')).toBe(false);
  });

  it('rejects malformed strings', () => {
    expect(ibanValid('hello world')).toBe(false);
    expect(ibanValid('TR12')).toBe(false);
    expect(ibanValid('')).toBe(false);
  });
});

describe('tcKimlikValid', () => {
  it('accepts synthetic-but-algorithmically-valid IDs', () => {
    // These pass the published algorithm; they are not real people's IDs.
    expect(tcKimlikValid('10000000146')).toBe(true);
    expect(tcKimlikValid('11111111110')).toBe(true);
    expect(tcKimlikValid('12345678950')).toBe(true);
  });

  it('rejects IDs starting with 0', () => {
    expect(tcKimlikValid('01234567890')).toBe(false);
  });

  it('rejects wrong length', () => {
    expect(tcKimlikValid('1234567890')).toBe(false); // 10
    expect(tcKimlikValid('123456789012')).toBe(false); // 12
  });

  it('rejects strings with non-digits', () => {
    expect(tcKimlikValid('1234567890A')).toBe(false);
  });

  it('rejects IDs that fail the checksum', () => {
    expect(tcKimlikValid('12345678900')).toBe(false);
    expect(tcKimlikValid('11111111111')).toBe(false);
  });
});
