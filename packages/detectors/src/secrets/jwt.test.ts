import { describe, expect, it } from 'vitest';
import { jwtDetector } from './jwt';

// Two real-looking JWTs (header/payload only, signature is fake).
const HS256_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
const RS256_JWT =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjoiYWRtaW4iLCJleHAiOjk5OTk5OTk5OTl9.AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';

describe('jwtDetector', () => {
  it('detects an HS256 JWT', () => {
    expect(jwtDetector.scan(`token: ${HS256_JWT}`)).toHaveLength(1);
  });

  it('detects an RS256 JWT', () => {
    expect(jwtDetector.scan(RS256_JWT)).toHaveLength(1);
  });

  it('finds the JWT embedded in a longer prompt', () => {
    const text = `please debug this auth: Authorization: Bearer ${HS256_JWT} thanks`;
    const findings = jwtDetector.scan(text);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.match).toBe(HS256_JWT);
  });

  it('does not flag random eyJ-prefixed garbage that fails header decode', () => {
    // Starts with eyJ but the header is not valid JSON.
    const fake = 'eyJzzzzzzzzz.aaaa.bbbb';
    expect(jwtDetector.scan(fake)).toHaveLength(0);
  });

  it('does not flag plain prose', () => {
    expect(jwtDetector.scan('jwt stands for json web token')).toHaveLength(0);
  });

  it('does not flag a single base64 string without dots', () => {
    expect(jwtDetector.scan('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9')).toHaveLength(0);
  });
});
