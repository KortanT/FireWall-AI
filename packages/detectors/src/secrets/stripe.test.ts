import { describe, expect, it } from 'vitest';
import { stripeKeyDetector } from './stripe';

describe('stripeKeyDetector', () => {
  it('detects a live secret key', () => {
    const k = 'sk_live_aBcDeFgHiJkLmNoPqRsTuVwX';
    const findings = stripeKeyDetector.scan(`STRIPE_KEY=${k}`);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.severity).toBe('critical');
    expect(findings[0]!.type).toContain('live');
  });

  it('detects a test secret key with lower severity', () => {
    const k = 'sk_test_aBcDeFgHiJkLmNoPqRsTuVwX';
    const [f] = stripeKeyDetector.scan(k);
    expect(f).toBeDefined();
    expect(f!.severity).toBe('medium');
  });

  it('detects publishable, restricted, and webhook secrets', () => {
    expect(stripeKeyDetector.scan('pk_live_aBcDeFgHiJkLmNoPqRsTuVwX')).toHaveLength(1);
    expect(stripeKeyDetector.scan('rk_live_aBcDeFgHiJkLmNoPqRsTuVwX')).toHaveLength(1);
    expect(stripeKeyDetector.scan('whsec_aBcDeFgHiJkLmNoPqRsTuVwX')).toHaveLength(1);
  });

  it('ignores prose mentioning Stripe', () => {
    expect(stripeKeyDetector.scan('we use Stripe for payments')).toHaveLength(0);
  });

  it('ignores wrong-length tokens', () => {
    expect(stripeKeyDetector.scan('sk_live_short')).toHaveLength(0);
  });
});
