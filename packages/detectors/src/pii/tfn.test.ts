import { describe, expect, it } from 'vitest';
import { tfnDetector } from './tfn';

describe('tfnDetector', () => {
  // 123-456-782 satisfies the weighted mod-11 check.
  it('detects a hyphenated TFN', () => {
    expect(tfnDetector.scan('TFN: 123-456-782')).toHaveLength(1);
  });
  it('detects a plain 9-digit TFN', () => {
    expect(tfnDetector.scan('123456782')).toHaveLength(1);
  });
  it('rejects a wrong-checksum TFN', () => {
    expect(tfnDetector.scan('123456789')).toHaveLength(0);
  });
});
