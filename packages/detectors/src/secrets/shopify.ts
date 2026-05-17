import type { Detector, Finding } from '../types';

// Shopify access tokens — four prefixes:
//   shpat_  admin access token
//   shpca_  custom-app access token
//   shppa_  private-app password
//   shpss_  shared-secret
const PATTERN = /\bshp(?:at|ca|pa|ss)_[a-fA-F0-9]{32}\b/g;

function labelFor(match: string): string {
  if (match.startsWith('shpat_')) return 'Shopify Admin Token';
  if (match.startsWith('shpca_')) return 'Shopify Custom-App Token';
  if (match.startsWith('shppa_')) return 'Shopify Private-App Password';
  if (match.startsWith('shpss_')) return 'Shopify Shared Secret';
  return 'Shopify Token';
}

export const shopifyTokenDetector: Detector = {
  id: 'secret.shopify-token',
  category: 'secret',
  type: 'Shopify Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.shopify-token',
        category: 'secret',
        type: labelFor(match),
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:SHOPIFY_TOKEN]',
      });
    }
    return findings;
  },
};
