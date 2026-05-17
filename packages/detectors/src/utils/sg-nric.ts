/**
 * Singapore NRIC / FIN — 1 letter + 7 digits + 1 letter.
 *   Prefix: S/T (NRIC) or F/G/M (FIN)
 *   weights = [2,7,6,5,4,3,2]
 *   sum + offset (T/G/M shift) mod 11 → checksum letter from lookup
 */
const NRIC_LETTERS = 'JZIHGFEDCBA'; // for S/T prefix
const FIN_LETTERS = 'XWUTRQPNMLK'; // for F/G
const M_LETTERS = 'KLJNPQRTUWX'; // for M prefix (newer FIN)
const WEIGHTS = [2, 7, 6, 5, 4, 3, 2];

export function sgNricValid(raw: string): boolean {
  const s = raw.toUpperCase().replace(/\s+/g, '');
  if (!/^[STFGM]\d{7}[A-Z]$/.test(s)) return false;

  const prefix = s[0]!;
  const digits = s.slice(1, 8);
  const check = s[8]!;

  let sum = 0;
  for (let i = 0; i < 7; i++) {
    sum += (digits.charCodeAt(i) - 48) * WEIGHTS[i]!;
  }
  if (prefix === 'T' || prefix === 'G') sum += 4;
  else if (prefix === 'M') sum += 3;

  let table: string;
  if (prefix === 'S' || prefix === 'T') table = NRIC_LETTERS;
  else if (prefix === 'F' || prefix === 'G') table = FIN_LETTERS;
  else table = M_LETTERS;

  const expected =
    prefix === 'M' ? table[10 - (sum % 11)]! : table[sum % 11]!;
  return expected === check;
}
