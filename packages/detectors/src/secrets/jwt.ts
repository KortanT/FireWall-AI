import type { Detector, Finding } from '../types';

// JWT: header.payload.signature, each base64url-encoded. We require the header
// to start with "eyJ" (the base64url prefix of `{"`), which keeps false
// positives away from random dotted base64-ish strings.
const PATTERN = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\b/g;

function b64urlDecode(segment: string): string | null {
  try {
    const pad = segment.length % 4 === 0 ? '' : '='.repeat(4 - (segment.length % 4));
    const b64 = segment.replace(/-/g, '+').replace(/_/g, '/') + pad;
    // atob is available in both browser and modern Node.
    return atob(b64);
  } catch {
    return null;
  }
}

function looksLikeJwtHeader(header: string): boolean {
  const decoded = b64urlDecode(header);
  if (!decoded) return false;
  try {
    const parsed = JSON.parse(decoded) as Record<string, unknown>;
    return typeof parsed.alg === 'string' || typeof parsed.typ === 'string';
  } catch {
    return false;
  }
}

export const jwtDetector: Detector = {
  id: 'secret.jwt',
  category: 'secret',
  type: 'JWT',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(PATTERN)) {
      const match = m[0];
      const [header] = match.split('.');
      if (!header || !looksLikeJwtHeader(header)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'secret.jwt',
        category: 'secret',
        type: 'JWT',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:JWT]',
      });
    }
    return findings;
  },
};
