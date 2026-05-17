import { describe, expect, it } from 'vitest';
import { awsAccessKeyDetector } from './aws';

describe('awsAccessKeyDetector', () => {
  it('detects an AKIA access key', () => {
    const findings = awsAccessKeyDetector.scan('export AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE');
    expect(findings).toHaveLength(1);
    expect(findings[0]!.match).toBe('AKIAIOSFODNN7EXAMPLE');
  });

  it('detects ASIA temporary credentials', () => {
    expect(awsAccessKeyDetector.scan('ASIAIOSFODNN7EXAMPLE')).toHaveLength(1);
  });

  it('detects AROA and AIDA prefixes', () => {
    expect(awsAccessKeyDetector.scan('AROAIOSFODNN7EXAMPLE')).toHaveLength(1);
    expect(awsAccessKeyDetector.scan('AIDAIOSFODNN7EXAMPLE')).toHaveLength(1);
  });

  it('ignores prose containing AKIA word', () => {
    expect(awsAccessKeyDetector.scan('the AKIA prefix means access key id')).toHaveLength(0);
  });

  it('ignores wrong length', () => {
    expect(awsAccessKeyDetector.scan('AKIA1234')).toHaveLength(0);
    expect(awsAccessKeyDetector.scan('AKIAIOSFODNN7EXAMPLE12345')).toHaveLength(0);
  });

  it('ignores lowercase variants', () => {
    expect(awsAccessKeyDetector.scan('akiaiosfodnn7example')).toHaveLength(0);
  });
});
