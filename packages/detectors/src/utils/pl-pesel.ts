/**
 * Polish PESEL — 11 digits with weighted mod-10 checksum.
 *   weights = [1,3,7,9,1,3,7,9,1,3]
 *   sum mod 10; check = (10 - sum%10) % 10
 */
const WEIGHTS = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];

export function peselValid(raw: string): boolean {
  const s = raw.replace(/\s+/g, '');
  if (!/^\d{11}$/.test(s)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += (s.charCodeAt(i) - 48) * WEIGHTS[i]!;
  }
  const check = (10 - (sum % 10)) % 10;
  return check === s.charCodeAt(10) - 48;
}
