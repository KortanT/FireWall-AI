import { describe, expect, it } from 'vitest';
import { ninoDetector } from './nino';

describe('ninoDetector', () => {
  it('detects a spaced NINO', () => {
    expect(ninoDetector.scan('NI: JM 12 34 56 C')).toHaveLength(1);
  });
  it('detects a hyphenated NINO', () => {
    expect(ninoDetector.scan('AB-12-34-56-D')).toHaveLength(1);
  });
  it('detects a compact NINO', () => {
    expect(ninoDetector.scan('AB123456D')).toHaveLength(1);
  });
  it('rejects forbidden prefix BG', () => {
    expect(ninoDetector.scan('BG123456C')).toHaveLength(0);
  });
  it('rejects D-prefix', () => {
    expect(ninoDetector.scan('DA123456C')).toHaveLength(0);
  });
  it('rejects suffix not in A-D', () => {
    expect(ninoDetector.scan('AB123456E')).toHaveLength(0);
  });
});
