import { describe, expect, it } from 'vitest';
import { cpfDetector } from './cpf';

describe('cpfDetector', () => {
  it('detects a dotted CPF', () => {
    expect(cpfDetector.scan('CPF: 123.456.789-09 atualizado')).toHaveLength(1);
  });
  it('detects a plain 11-digit CPF', () => {
    expect(cpfDetector.scan('12345678909')).toHaveLength(1);
  });
  it('rejects an all-zeros CPF', () => {
    expect(cpfDetector.scan('00000000000')).toHaveLength(0);
  });
  it('rejects a wrong-checksum CPF', () => {
    expect(cpfDetector.scan('12345678901')).toHaveLength(0);
  });
});
