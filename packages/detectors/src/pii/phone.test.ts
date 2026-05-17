import { describe, expect, it } from 'vitest';
import { phoneDetector } from './phone';

describe('phoneDetector', () => {
  it('detects a TR mobile number', () => {
    expect(phoneDetector.scan('beni ara: 0532 123 45 67 lütfen')).toHaveLength(1);
  });

  it('detects TR mobile with no spaces', () => {
    expect(phoneDetector.scan('05321234567')).toHaveLength(1);
  });

  it('detects an E.164 international number', () => {
    expect(phoneDetector.scan('call +1 415 555 2671')).toHaveLength(1);
  });

  it('detects a US (NNN) NNN-NNNN format', () => {
    expect(phoneDetector.scan('Phone: (415) 555-2671')).toHaveLength(1);
  });

  it('detects a US NNN-NNN-NNNN format', () => {
    expect(phoneDetector.scan('415-555-2671')).toHaveLength(1);
  });

  it('does not double-count when patterns overlap', () => {
    // E.164 with US-style grouping
    const findings = phoneDetector.scan('+1 415 555 2671');
    expect(findings).toHaveLength(1);
  });

  it('ignores short numeric runs', () => {
    expect(phoneDetector.scan('order #1234567')).toHaveLength(0);
  });

  it('ignores plain prose', () => {
    expect(phoneDetector.scan('I need help with my account.')).toHaveLength(0);
  });
});
