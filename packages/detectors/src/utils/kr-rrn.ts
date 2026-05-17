/**
 * South Korean Resident Registration Number — 13 digits, optionally split
 * with a hyphen at position 6 (YYMMDD-SXXXXXX).
 *
 * Algorithm:
 *   weights = [2,3,4,5,6,7,8,9,2,3,4,5]
 *   check = (11 - (Σ d[i]*w[i] mod 11)) mod 10
 */
const WEIGHTS = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5];

export function rrnValid(raw: string): boolean {
  const s = raw.replace(/[\s-]/g, '');
  if (!/^\d{13}$/.test(s)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += (s.charCodeAt(i) - 48) * WEIGHTS[i]!;
  }
  const check = (11 - (sum % 11)) % 10;
  return check === s.charCodeAt(12) - 48;
}
