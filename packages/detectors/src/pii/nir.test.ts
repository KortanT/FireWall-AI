import { describe, expect, it } from 'vitest';
import { nirDetector } from './nir';

describe('nirDetector', () => {
  // Published valid example: 1 84 12 76 451 089 46
  it('detects a NIR with spaces', () => {
    expect(nirDetector.scan('NIR: 1 84 12 76 451 089 46 ')).toHaveLength(1);
  });
  it('detects a plain 15-digit NIR', () => {
    expect(nirDetector.scan('184127645108946')).toHaveLength(1);
  });
  it('rejects a wrong checksum NIR', () => {
    expect(nirDetector.scan('184127645108900')).toHaveLength(0);
  });
  it('rejects random 15-digit numbers', () => {
    expect(nirDetector.scan('123456789012345')).toHaveLength(0);
  });
});
