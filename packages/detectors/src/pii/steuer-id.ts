import type { Detector, Finding } from '../types';

/**
 * German Steuer-ID — 11 digits.
 *
 * Validation rules (lighter than the full ISO 7064 to keep false positives low):
 *   - First digit must not be 0.
 *   - In the first 10 digits, exactly one digit appears more than once
 *     (either 2 or 3 times). All other digits appear at most once.
 *   - The 11th digit is the ISO 7064 mod-11,10 check digit.
 */
const CANDIDATE = /\b\d{2}[\s.]?\d{3}[\s.]?\d{3}[\s.]?\d{3}\b/g;

function steuerIdValid(raw: string): boolean {
  const s = raw.replace(/[\s.]/g, '');
  if (!/^[1-9]\d{10}$/.test(s)) return false;

  // Repetition rule on first 10 digits.
  const first10 = s.slice(0, 10);
  const counts: Record<string, number> = {};
  for (const c of first10) counts[c] = (counts[c] ?? 0) + 1;
  const repeats = Object.values(counts).filter((n) => n > 1);
  if (repeats.length !== 1) return false;
  if (repeats[0]! < 2 || repeats[0]! > 3) return false;
  // No other digit may appear more than once.
  if (Object.values(counts).filter((n) => n === 1).length + 1 !== Object.keys(counts).length) {
    return false;
  }

  // ISO 7064 mod-11,10 check digit.
  let product = 10;
  for (let i = 0; i < 10; i++) {
    let sum = ((s.charCodeAt(i) - 48) + product) % 10;
    if (sum === 0) sum = 10;
    product = (sum * 2) % 11;
  }
  const expected = (11 - product) % 10;
  return expected === s.charCodeAt(10) - 48;
}

export const steuerIdDetector: Detector = {
  id: 'pii.steuer-id-de',
  category: 'pii',
  type: 'Steuer-ID (Germany)',
  severity: 'high',
  scan(text: string): Finding[] {
    const findings: Finding[] = [];
    for (const m of text.matchAll(CANDIDATE)) {
      const match = m[0];
      if (!steuerIdValid(match)) continue;
      const start = m.index ?? 0;
      findings.push({
        detectorId: 'pii.steuer-id-de',
        category: 'pii',
        type: 'Steuer-ID (Germany)',
        severity: 'high',
        match,
        start,
        end: start + match.length,
        confidence: 1,
        redaction: '[REDACTED:STEUER_ID]',
      });
    }
    return findings;
  },
};
