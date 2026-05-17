import { describe, expect, it } from 'vitest';
import { tcKimlikDetector } from './tckn';

describe('tcKimlikDetector', () => {
  it('detects an algorithmically-valid synthetic ID', () => {
    expect(tcKimlikDetector.scan('TC kimlik: 10000000146 - mağaza üyeliği')).toHaveLength(1);
  });

  it('does not flag random 11-digit numbers', () => {
    expect(tcKimlikDetector.scan('order 12345678901')).toHaveLength(0);
  });

  it('does not flag valid IDs starting with 0', () => {
    expect(tcKimlikDetector.scan('01234567890')).toHaveLength(0);
  });

  it('does not flag 10 or 12 digit numbers', () => {
    expect(tcKimlikDetector.scan('1234567890')).toHaveLength(0);
    expect(tcKimlikDetector.scan('123456789012')).toHaveLength(0);
  });
});
