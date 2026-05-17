import { describe, expect, it } from 'vitest';
import { aadhaarDetector } from './aadhaar';

describe('aadhaarDetector', () => {
  // Published Verhoeff-valid Aadhaar example.
  it('detects a plain 12-digit Aadhaar', () => {
    expect(aadhaarDetector.scan('Aadhaar: 234123412346')).toHaveLength(1);
  });
  it('detects a 4-4-4 spaced Aadhaar', () => {
    expect(aadhaarDetector.scan('2341 2341 2346')).toHaveLength(1);
  });
  it('rejects an Aadhaar starting with 0 or 1', () => {
    expect(aadhaarDetector.scan('012345678901')).toHaveLength(0);
    expect(aadhaarDetector.scan('123412341234')).toHaveLength(0);
  });
  it('rejects a wrong-checksum Aadhaar', () => {
    expect(aadhaarDetector.scan('234123412345')).toHaveLength(0);
  });
});
