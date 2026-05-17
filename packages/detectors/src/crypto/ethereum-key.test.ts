import { describe, expect, it } from 'vitest';
import { ethereumPrivateKeyDetector } from './ethereum-key';

describe('ethereumPrivateKeyDetector', () => {
  it('detects a realistic ETH private key', () => {
    const k = '0x4c0883a69102937d6231471b5dbb6204fe5129617082792ae468d01a3f362318';
    expect(ethereumPrivateKeyDetector.scan(`PRIV=${k}`)).toHaveLength(1);
  });
  it('rejects all-zero / all-same hex', () => {
    expect(
      ethereumPrivateKeyDetector.scan(`0x${'0'.repeat(64)}`),
    ).toHaveLength(0);
    expect(
      ethereumPrivateKeyDetector.scan(`0x${'a'.repeat(64)}`),
    ).toHaveLength(0);
  });
  it('rejects shorter or longer hex', () => {
    expect(ethereumPrivateKeyDetector.scan('0xabcdef')).toHaveLength(0);
  });
  it('rejects prose mentioning 0x', () => {
    expect(ethereumPrivateKeyDetector.scan('the 0x prefix is for hex')).toHaveLength(0);
  });
});
