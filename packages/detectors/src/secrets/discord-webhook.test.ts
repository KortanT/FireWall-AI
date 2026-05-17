import { describe, expect, it } from 'vitest';
import { discordWebhookDetector } from './discord-webhook';

describe('discordWebhookDetector', () => {
  const TOKEN = 'a'.repeat(68);
  const URL = `https://discord.com/api/webhooks/123456789012345678/${TOKEN}`;

  it('detects a standard webhook URL', () => {
    expect(discordWebhookDetector.scan(`hook: ${URL}`)).toHaveLength(1);
  });

  it('detects discordapp.com legacy host', () => {
    const u = URL.replace('discord.com', 'discordapp.com');
    expect(discordWebhookDetector.scan(u)).toHaveLength(1);
  });

  it('detects ptb / canary subdomains', () => {
    expect(discordWebhookDetector.scan(URL.replace('discord.com', 'ptb.discord.com'))).toHaveLength(1);
    expect(
      discordWebhookDetector.scan(URL.replace('discord.com', 'canary.discord.com')),
    ).toHaveLength(1);
  });

  it('rejects prose mentioning discord', () => {
    expect(discordWebhookDetector.scan('check the discord channel')).toHaveLength(0);
  });

  it('rejects URLs missing the token', () => {
    expect(
      discordWebhookDetector.scan('https://discord.com/api/webhooks/123456789012345678/short'),
    ).toHaveLength(0);
  });
});
