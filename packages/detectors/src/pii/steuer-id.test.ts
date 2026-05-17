import { describe, expect, it } from 'vitest';
import { steuerIdDetector } from './steuer-id';

describe('steuerIdDetector', () => {
  // Published valid example from BZSt documentation.
  it('detects a known valid Steuer-ID', () => {
    expect(steuerIdDetector.scan('Steuer-ID: 47036892816')).toHaveLength(1);
  });
  it('detects a Steuer-ID with spaces', () => {
    expect(steuerIdDetector.scan('47 036 892 816')).toHaveLength(1);
  });
  it('rejects an ID starting with 0', () => {
    expect(steuerIdDetector.scan('07036892816')).toHaveLength(0);
  });
  it('rejects an ID with no repeated digits', () => {
    expect(steuerIdDetector.scan('12345678901')).toHaveLength(0);
  });
});
