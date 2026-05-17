/**
 * Japan My Number (個人番号) — 12 digits.
 *
 *   q[1..11] = [6,5,4,3,2,7,6,5,4,3,2]   (right-to-left positions)
 *   Σ d[i] * q[i] mod 11
 *   if r ≤ 1 → check is 0; else check = 11 - r
 */
const Q = [6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

export function myNumberValid(raw: string): boolean {
  const s = raw.replace(/\s+/g, '');
  if (!/^\d{12}$/.test(s)) return false;
  // Iterate the first 11 digits left-to-right and apply weights in reverse
  // so the rightmost digit of the first 11 gets weight Q[0]=6.
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    sum += (s.charCodeAt(i) - 48) * Q[10 - i]!;
  }
  const r = sum % 11;
  const check = r <= 1 ? 0 : 11 - r;
  return check === s.charCodeAt(11) - 48;
}
