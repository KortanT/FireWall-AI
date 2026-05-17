/**
 * Dutch BSN (Burgerservicenummer) — 8 or 9 digits.
 * Eleven-test: Σ d[i] * w[i] must be divisible by 11, where weights are
 * [9, 8, 7, 6, 5, 4, 3, 2, -1] (left-to-right for a 9-digit BSN).
 */
export function bsnValid(raw: string): boolean {
  const s = raw.replace(/\s+/g, '');
  if (!/^\d{8,9}$/.test(s)) return false;
  const padded = s.length === 8 ? `0${s}` : s;
  const weights = [9, 8, 7, 6, 5, 4, 3, 2, -1];
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += (padded.charCodeAt(i) - 48) * weights[i]!;
  }
  return sum !== 0 && sum % 11 === 0;
}
