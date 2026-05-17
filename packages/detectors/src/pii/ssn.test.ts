import { describe, expect, it } from 'vitest';
import { ssnDetector } from './ssn';

describe('ssnDetector', () => {
  it('detects a dashed SSN', () => {
    expect(ssnDetector.scan('SSN: 123-45-6789')).toHaveLength(1);
  });

  it('detects an unspaced SSN', () => {
    expect(ssnDetector.scan('id 123456789 please')).toHaveLength(1);
  });

  it('rejects 000-XX-XXXX', () => {
    expect(ssnDetector.scan('000-12-3456')).toHaveLength(0);
  });

  it('rejects 666-XX-XXXX', () => {
    expect(ssnDetector.scan('666-12-3456')).toHaveLength(0);
  });

  it('rejects XXX-00-XXXX', () => {
    expect(ssnDetector.scan('123-00-4567')).toHaveLength(0);
  });

  it('rejects XXX-XX-0000', () => {
    expect(ssnDetector.scan('123-45-0000')).toHaveLength(0);
  });

  it('rejects 9XX area numbers (reserved)', () => {
    expect(ssnDetector.scan('923-45-6789')).toHaveLength(0);
  });
});
