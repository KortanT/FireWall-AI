import { describe, expect, it } from 'vitest';
import { dniDetector } from './dni';

describe('dniDetector', () => {
  it('detects a Spanish DNI', () => {
    expect(dniDetector.scan('mi DNI es 12345678Z gracias')).toHaveLength(1);
  });
  it('detects a NIE', () => {
    expect(dniDetector.scan('NIE: X1234567L')).toHaveLength(1);
  });
  it('rejects a DNI with wrong letter', () => {
    expect(dniDetector.scan('12345678A')).toHaveLength(0);
  });
  it('ignores prose mentioning DNI', () => {
    expect(dniDetector.scan('¿cuál es tu DNI?')).toHaveLength(0);
  });
});
