/**
 * IBAN mod-97 checksum (ISO 13616).
 * 1. Move first 4 chars to the end.
 * 2. Replace each letter with its position in the alphabet + 9 (A=10, B=11, …).
 * 3. The resulting big integer mod 97 must equal 1.
 */
export function ibanValid(raw: string): boolean {
  const s = raw.replace(/\s+/g, '').toUpperCase();
  if (s.length < 15 || s.length > 34) return false;
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s)) return false;

  const rearranged = s.slice(4) + s.slice(0, 4);
  // Convert letters → digits.
  let expanded = '';
  for (const ch of rearranged) {
    if (ch >= '0' && ch <= '9') {
      expanded += ch;
    } else {
      expanded += (ch.charCodeAt(0) - 55).toString(); // 'A' (65) -> 10
    }
  }
  // Compute mod 97 using piecewise reduction to avoid BigInt.
  let remainder = 0;
  for (const ch of expanded) {
    remainder = (remainder * 10 + (ch.charCodeAt(0) - 48)) % 97;
  }
  return remainder === 1;
}
