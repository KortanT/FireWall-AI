/**
 * Mexican CURP — 18 chars: 4 letters + 6 digits (YYMMDD) + H/M + 5 letters
 * + 1 alphanumeric (homoclave) + 1 check digit.
 *
 * Check digit algorithm:
 *   Map each of the first 17 chars to a value via the table below.
 *   Σ (val[i] * (18 - i)) mod 10
 *   check = (10 - r) % 10
 */
const TABLE: Record<string, number> = (() => {
  const t: Record<string, number> = {};
  // 0-9
  for (let i = 0; i <= 9; i++) t[String(i)] = i;
  // A-Z = 10-35, but CURP uses 10..34 with skipped letters in spec.
  // The full mapping (per the official spec):
  const letters = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  for (let i = 0; i < letters.length; i++) {
    const ch = letters[i]!;
    t[ch] = 10 + i;
  }
  return t;
})();

const PATTERN = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z\d]\d$/;

export function curpValid(raw: string): boolean {
  const s = raw.toUpperCase();
  if (!PATTERN.test(s)) return false;

  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const v = TABLE[s[i]!];
    if (v === undefined) return false;
    sum += v * (18 - i);
  }
  const check = (10 - (sum % 10)) % 10;
  return check === s.charCodeAt(17) - 48;
}
