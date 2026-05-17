import type { Detector, Finding } from '../types';

/**
 * Discord webhook URL:
 *   https://discord(app)?.com/api/webhooks/<snowflake-id>/<68+ char token>
 * Supports ptb. and canary. subdomains (test branches).
 */
const PATTERN =
  /\bhttps:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d{17,20}\/[A-Za-z0-9_-]{60,90}\b/g;

export const discordWebhookDetector: Detector = {
  id: 'secret.discord-webhook',
  category: 'secret',
  type: 'Discord Webhook URL',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.discord-webhook',
        category: 'secret',
        type: 'Discord Webhook URL',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:DISCORD_WEBHOOK]',
      });
    }
    return findings;
  },
};
