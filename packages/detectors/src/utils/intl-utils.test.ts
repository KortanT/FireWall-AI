import { describe, expect, it } from 'vitest';
import { codiceFiscaleValid } from './codice-fiscale';
import { cpfValid } from './cpf';
import { weightedMod11Valid } from './mod11';
import { spanishIdValid } from './spanish-id';
import { verhoeffValid } from './verhoeff';

describe('verhoeffValid', () => {
  // Published Verhoeff-valid examples
  it('accepts valid examples', () => {
    expect(verhoeffValid('2363')).toBe(true);
    expect(verhoeffValid('758722')).toBe(true);
    expect(verhoeffValid('234123412346')).toBe(true); // Aadhaar shape
  });
  it('rejects mutated digits', () => {
    expect(verhoeffValid('2362')).toBe(false);
    expect(verhoeffValid('234123412345')).toBe(false);
  });
  it('rejects non-digit input', () => {
    expect(verhoeffValid('abc')).toBe(false);
  });
});

describe('weightedMod11Valid', () => {
  // Australian TFN weights
  const TFN_WEIGHTS = [1, 4, 3, 7, 5, 8, 6, 9, 10];
  it('accepts a published Australian TFN sample', () => {
    expect(weightedMod11Valid('123456782', TFN_WEIGHTS)).toBe(true);
  });
  it('rejects bad length', () => {
    expect(weightedMod11Valid('12345', TFN_WEIGHTS)).toBe(false);
  });
  it('rejects bad checksum', () => {
    expect(weightedMod11Valid('123456789', TFN_WEIGHTS)).toBe(false);
  });
});

describe('spanishIdValid', () => {
  it('accepts a known valid DNI', () => {
    expect(spanishIdValid('12345678Z')).toBe(true);
  });
  it('accepts a known valid NIE', () => {
    expect(spanishIdValid('X1234567L')).toBe(true);
  });
  it('rejects wrong check letter', () => {
    expect(spanishIdValid('12345678A')).toBe(false);
  });
  it('rejects bad format', () => {
    expect(spanishIdValid('1234567')).toBe(false);
    expect(spanishIdValid('ABCDEFGHI')).toBe(false);
  });
});

describe('codiceFiscaleValid', () => {
  it('accepts a known valid codice fiscale', () => {
    // Published valid example.
    expect(codiceFiscaleValid('RSSMRA85T10A562S')).toBe(true);
  });
  it('rejects a mutated last character', () => {
    expect(codiceFiscaleValid('RSSMRA85T10A562A')).toBe(false);
  });
  it('rejects wrong length', () => {
    expect(codiceFiscaleValid('RSSMRA85T10A562')).toBe(false);
  });
  it('rejects wrong shape', () => {
    expect(codiceFiscaleValid('RSSMR485T10A562S')).toBe(false);
  });
});

describe('cpfValid', () => {
  it('accepts a known valid CPF', () => {
    expect(cpfValid('123.456.789-09')).toBe(true);
    expect(cpfValid('12345678909')).toBe(true);
  });
  it('rejects an all-same-digit CPF', () => {
    expect(cpfValid('11111111111')).toBe(false);
    expect(cpfValid('000.000.000-00')).toBe(false);
  });
  it('rejects mutated CPF', () => {
    expect(cpfValid('12345678901')).toBe(false);
  });
  it('rejects wrong length', () => {
    expect(cpfValid('1234567890')).toBe(false);
  });
});
