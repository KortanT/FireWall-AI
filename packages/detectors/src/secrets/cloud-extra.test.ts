import { describe, expect, it } from 'vitest';
import { atlassianTokenDetector } from './atlassian';
import { gitlabTokenDetector } from './gitlab';
import { linearKeyDetector } from './linear';
import { mailchimpKeyDetector } from './mailchimp';
import { mailgunKeyDetector } from './mailgun';
import { notionTokenDetector } from './notion';
import { postmanKeyDetector } from './postman';
import { replicateTokenDetector } from './replicate';
import { sentryDsnDetector } from './sentry-dsn';
import { shopifyTokenDetector } from './shopify';
import { sourcegraphTokenDetector } from './sourcegraph';
import { squareTokenDetector } from './square';
import { telegramBotDetector } from './telegram';
import { vaultTokenDetector } from './vault';

describe('gitlabTokenDetector', () => {
  it('detects a glpat-', () => {
    expect(gitlabTokenDetector.scan(`token=glpat-${'A'.repeat(20)}`)).toHaveLength(1);
  });
  it('rejects too short', () => {
    expect(gitlabTokenDetector.scan('glpat-short')).toHaveLength(0);
  });
});

describe('atlassianTokenDetector', () => {
  it('detects an ATATT3 token', () => {
    const t = `ATATT3${'A'.repeat(190)}`;
    expect(atlassianTokenDetector.scan(t)).toHaveLength(1);
  });
  it('rejects too short', () => {
    expect(atlassianTokenDetector.scan('ATATT3short')).toHaveLength(0);
  });
});

describe('linearKeyDetector', () => {
  it('detects a lin_api_ key', () => {
    expect(linearKeyDetector.scan(`lin_api_${'A'.repeat(40)}`)).toHaveLength(1);
  });
  it('rejects prose mentioning lin_api_', () => {
    expect(linearKeyDetector.scan('see lin_api_ docs')).toHaveLength(0);
  });
});

describe('notionTokenDetector', () => {
  it('detects a secret_ token', () => {
    expect(notionTokenDetector.scan(`secret_${'A'.repeat(43)}`)).toHaveLength(1);
  });
  it('detects a ntn_ token', () => {
    expect(notionTokenDetector.scan(`ntn_${'A'.repeat(45)}`)).toHaveLength(1);
  });
});

describe('shopifyTokenDetector', () => {
  it('detects each Shopify prefix', () => {
    const HEX = 'abcdef0123456789abcdef0123456789';
    expect(shopifyTokenDetector.scan(`shpat_${HEX}`)[0]!.type).toContain('Admin');
    expect(shopifyTokenDetector.scan(`shppa_${HEX}`)[0]!.type).toContain('Private');
    expect(shopifyTokenDetector.scan(`shpca_${HEX}`)[0]!.type).toContain('Custom');
    expect(shopifyTokenDetector.scan(`shpss_${HEX}`)[0]!.type).toContain('Shared');
  });
});

describe('squareTokenDetector', () => {
  it('detects an sq0atp- access token', () => {
    expect(squareTokenDetector.scan(`sq0atp-${'A'.repeat(22)}`)).toHaveLength(1);
  });
  it('detects an sq0csp- client secret', () => {
    expect(squareTokenDetector.scan(`sq0csp-${'B'.repeat(43)}`)).toHaveLength(1);
  });
});

describe('telegramBotDetector', () => {
  it('detects a bot token', () => {
    expect(telegramBotDetector.scan(`123456789:${'A'.repeat(35)}`)).toHaveLength(1);
  });
  it('rejects short ids', () => {
    expect(telegramBotDetector.scan(`12:${'A'.repeat(35)}`)).toHaveLength(0);
  });
});

describe('mailgunKeyDetector', () => {
  it('detects a key- hex', () => {
    expect(mailgunKeyDetector.scan(`MG=key-${'a'.repeat(32)}`)).toHaveLength(1);
  });
});

describe('mailchimpKeyDetector', () => {
  it('detects a 32-hex-us1 key', () => {
    expect(
      mailchimpKeyDetector.scan(`${'a'.repeat(32)}-us12`),
    ).toHaveLength(1);
  });
});

describe('sentryDsnDetector', () => {
  it('detects a Sentry DSN', () => {
    const dsn = `https://${'a'.repeat(32)}@o123.ingest.sentry.io/4567`;
    expect(sentryDsnDetector.scan(dsn)).toHaveLength(1);
  });
  it('detects a regional Sentry DSN', () => {
    const dsn = `https://${'b'.repeat(32)}@o123.ingest.us.sentry.io/4567`;
    expect(sentryDsnDetector.scan(dsn)).toHaveLength(1);
  });
});

describe('postmanKeyDetector', () => {
  it('detects a PMAK key', () => {
    const k = `PMAK-${'a'.repeat(24)}-${'B'.repeat(34)}`;
    expect(postmanKeyDetector.scan(k)).toHaveLength(1);
  });
});

describe('vaultTokenDetector', () => {
  it('detects an hvs. token', () => {
    expect(vaultTokenDetector.scan(`hvs.${'A'.repeat(95)}`)).toHaveLength(1);
  });
  it('detects an hvb. token', () => {
    expect(vaultTokenDetector.scan(`hvb.${'B'.repeat(100)}`)).toHaveLength(1);
  });
});

describe('sourcegraphTokenDetector', () => {
  it('detects an sgp_ token', () => {
    expect(sourcegraphTokenDetector.scan(`sgp_${'a'.repeat(40)}`)).toHaveLength(1);
  });
});

describe('replicateTokenDetector', () => {
  it('detects an r8_ token with mixed chars', () => {
    expect(replicateTokenDetector.scan(`r8_${'Ab1'.repeat(13)}A`)).toHaveLength(1);
  });
  it('rejects all-lowercase r8_ blob', () => {
    expect(replicateTokenDetector.scan(`r8_${'a'.repeat(40)}`)).toHaveLength(0);
  });
});
