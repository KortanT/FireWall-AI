import type { Detector, Finding } from '../types';

// Telegram bot token: <bot_id>:<35-char-base64url>
const PATTERN = /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/g;

export const telegramBotDetector: Detector = {
  id: 'secret.telegram-bot',
  category: 'secret',
  type: 'Telegram Bot Token',
  severity: 'critical',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.telegram-bot',
        category: 'secret',
        type: 'Telegram Bot Token',
        severity: 'critical',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:TELEGRAM_BOT_TOKEN]',
      });
    }
    return findings;
  },
};
