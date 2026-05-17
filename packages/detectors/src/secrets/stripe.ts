import type { Detector, Finding } from '../types';

// Stripe key prefixes — sk = secret, pk = publishable, rk = restricted,
// whsec = webhook signing secret. All followed by 24+ alphanumeric chars.
const PATTERN = /\b(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]{24,}\b|\bwhsec_[A-Za-z0-9]{24,}\b/g;

function labelFor(match: string): string {
  if (match.startsWith('whsec_')) return 'Stripe Webhook Secret';
  if (match.startsWith('sk_live_')) return 'Stripe Secret Key (live)';
  if (match.startsWith('sk_test_')) return 'Stripe Secret Key (test)';
  if (match.startsWith('pk_live_')) return 'Stripe Publishable Key (live)';
  if (match.startsWith('pk_test_')) return 'Stripe Publishable Key (test)';
  if (match.startsWith('rk_live_')) return 'Stripe Restricted Key (live)';
  if (match.startsWith('rk_test_')) return 'Stripe Restricted Key (test)';
  return 'Stripe Key';
}

function severityFor(match: string): 'critical' | 'high' | 'medium' {
  if (match.includes('_test_')) return 'medium';
  if (match.startsWith('pk_live_')) return 'high';
  return 'critical';
}

export const stripeKeyDetector: Detector = {
  id: 'secret.stripe-key',
  category: 'secret',
  type: 'Stripe Key',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.stripe-key',
        category: 'secret',
        type: labelFor(match),
        severity: severityFor(match),
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:STRIPE_KEY]',
      });
    }
    return findings;
  },
};
