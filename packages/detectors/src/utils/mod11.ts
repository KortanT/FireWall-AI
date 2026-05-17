/**
 * Weighted-sum mod 11 validator — the family of national-ID and
 * tax-number checksums where each digit is multiplied by a weight,
 * summed, and the result is required to be 0 mod 11.
 *
 * @param digits  digit-only string of the same length as `weights`
 * @param weights weight applied to each digit (left-to-right)
 */
export function weightedMod11Valid(digits: string, weights: readonly number[]): boolean {
  if (!/^\d+$/.test(digits)) return false;
  if (digits.length !== weights.length) return false;
  let sum = 0;
  for (let i = 0; i < weights.length; i++) {
    sum += (digits.charCodeAt(i) - 48) * weights[i]!;
  }
  return sum % 11 === 0;
}
