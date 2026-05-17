/**
 * Validate a Turkish national ID number (TC Kimlik No).
 *
 * Rules:
 *  - Exactly 11 digits.
 *  - First digit is not 0.
 *  - (d1+d3+d5+d7+d9) * 7 − (d2+d4+d6+d8) ≡ d10  (mod 10)
 *  - (d1+d2+…+d10) ≡ d11  (mod 10)
 */
export function tcKimlikValid(input: string): boolean {
  if (!/^\d{11}$/.test(input)) return false;
  if (input.charCodeAt(0) === 48) return false; // starts with 0

  const d = new Array<number>(11);
  for (let i = 0; i < 11; i++) d[i] = input.charCodeAt(i) - 48;

  const odd = d[0]! + d[2]! + d[4]! + d[6]! + d[8]!;
  const even = d[1]! + d[3]! + d[5]! + d[7]!;
  if ((odd * 7 - even) % 10 !== d[9]) return false;

  let sum = 0;
  for (let i = 0; i < 10; i++) sum += d[i]!;
  if (sum % 10 !== d[10]) return false;

  return true;
}
