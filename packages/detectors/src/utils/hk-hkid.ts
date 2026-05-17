/**
 * Hong Kong HKID — 1 or 2 letters + 6 digits + (digit-or-'A') check char.
 *
 * Algorithm:
 *   Letters mapped as A=10, B=11, ..., Z=35. Single-letter HKIDs are
 *   left-padded with 36 (representing the missing letter).
 *   weights = [9, 8, 7, 6, 5, 4, 3, 2] for the 8-char "data" prefix
 *   check value: digit (0-9) or 'A' (10)
 *   (Σ data*w + check) mod 11 must equal 0
 */
export function hkidValid(raw: string): boolean {
  const s = raw.toUpperCase().replace(/[\s()]/g, '');
  if (!/^[A-Z]{1,2}\d{6}[\dA]$/.test(s)) return false;

  const padded = s.length === 8 ? ` ${s}` : s; // 9 chars total
  const data = padded.slice(0, 8);
  const checkChar = padded[8]!;

  const valOf = (c: string): number => {
    if (c === ' ') return 36;
    if (c >= 'A' && c <= 'Z') return c.charCodeAt(0) - 65 + 10;
    return c.charCodeAt(0) - 48;
  };

  const weights = [9, 8, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 8; i++) sum += valOf(data[i]!) * weights[i]!;
  const checkVal = checkChar === 'A' ? 10 : checkChar.charCodeAt(0) - 48;
  return (sum + checkVal) % 11 === 0;
}
