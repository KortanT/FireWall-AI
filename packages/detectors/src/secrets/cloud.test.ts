import { describe, expect, it } from 'vitest';
import { datadogDetector } from './datadog';
import { digitalOceanDetector } from './digitalocean';
import { npmTokenDetector } from './npm';
import { pypiTokenDetector } from './pypi';
import { sendgridDetector } from './sendgrid';
import { twilioDetector } from './twilio';

describe('twilioDetector', () => {
  // Exactly 32 hex chars after the prefix.
  const HEX32 = 'abcdef0123456789abcdef0123456789';
  it('detects an AC account SID', () => {
    expect(twilioDetector.scan(`SID: AC${HEX32}`)).toHaveLength(1);
  });
  it('detects an SK API key', () => {
    const [f] = twilioDetector.scan(`SK${HEX32}`);
    expect(f).toBeDefined();
    expect(f!.type).toContain('API Key');
  });
  it('ignores prose with AC and digits', () => {
    expect(twilioDetector.scan('AC voltage is 120V')).toHaveLength(0);
  });
});

describe('sendgridDetector', () => {
  // SG. + exactly 22 + . + exactly 43.
  const t = `SG.${'A'.repeat(22)}.${'B'.repeat(43)}`;
  it('detects a SendGrid API key', () => {
    expect(sendgridDetector.scan(t)).toHaveLength(1);
  });
  it('ignores prose with SG.', () => {
    expect(sendgridDetector.scan('See SG. release notes')).toHaveLength(0);
  });
});

describe('datadogDetector', () => {
  it('detects an inline DATADOG_API_KEY assignment', () => {
    expect(
      datadogDetector.scan('DATADOG_API_KEY=0123456789abcdef0123456789abcdef'),
    ).toHaveLength(1);
  });
  it('detects a DD_APP_KEY with quotes', () => {
    expect(
      datadogDetector.scan("DD_APP_KEY: 'abcdef0123456789abcdef0123456789abcdef01'"),
    ).toHaveLength(1);
  });
  it('ignores raw 32-char hex without identifier', () => {
    expect(datadogDetector.scan('0123456789abcdef0123456789abcdef')).toHaveLength(0);
  });
});

describe('digitalOceanDetector', () => {
  it('detects a dop_v1_ personal access token', () => {
    const t = `dop_v1_${'a'.repeat(64)}`;
    expect(digitalOceanDetector.scan(t)).toHaveLength(1);
  });
  it('detects a doo_v1_ refresh token', () => {
    const t = `doo_v1_${'b'.repeat(64)}`;
    expect(digitalOceanDetector.scan(t)).toHaveLength(1);
  });
  it('ignores wrong length', () => {
    expect(digitalOceanDetector.scan('dop_v1_short')).toHaveLength(0);
  });
});

describe('npmTokenDetector', () => {
  it('detects an npm_ token', () => {
    const t = `npm_${'A'.repeat(36)}`;
    expect(npmTokenDetector.scan(t)).toHaveLength(1);
  });
  it('ignores wrong length', () => {
    expect(npmTokenDetector.scan('npm_short')).toHaveLength(0);
  });
});

describe('pypiTokenDetector', () => {
  it('detects a pypi-AgEI token', () => {
    const t = `pypi-AgEI${'A'.repeat(60)}`;
    expect(pypiTokenDetector.scan(t)).toHaveLength(1);
  });
  it('ignores wrong prefix', () => {
    expect(pypiTokenDetector.scan('pypi-XYZ12345')).toHaveLength(0);
  });
});
