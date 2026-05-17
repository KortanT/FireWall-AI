import { describe, expect, it } from 'vitest';
import { slackTokenDetector } from './slack';

describe('slackTokenDetector', () => {
  it('detects a bot token', () => {
    const t = 'xoxb-1234567890-0987654321-aBcDeFgHiJkLmNoPqRsTuVwX';
    expect(slackTokenDetector.scan(t)).toHaveLength(1);
  });

  it('detects an app token with three numeric segments', () => {
    const t = 'xoxa-1234567890-0987654321-1122334455-aBcDeFgHiJkLmNoPqRsTuVwX';
    expect(slackTokenDetector.scan(t)).toHaveLength(1);
  });

  it('ignores prose mentioning xoxb', () => {
    expect(slackTokenDetector.scan('the xoxb prefix marks Slack bot tokens')).toHaveLength(0);
  });

  it('ignores incomplete tokens', () => {
    expect(slackTokenDetector.scan('xoxb-123-456-secret')).toHaveLength(0);
  });
});
