/**
 * Brazilian CPF validation. 11 digits. The last two are check digits.
 *
 *   d10 = (Σ d[i] * (10-i) for i=0..8) * 10 mod 11; if 10 → 0
 *   d11 = (Σ d[i] * (11-i) for i=0..9) * 10 mod 11; if 10 → 0
 *
 * Rejects all-same-digit IDs (000.000.000-00 etc.) which pass the math
 * but are reserved/invalid.
 */
export function cpfValid(raw: string): boolean {
  const s = raw.replace(/[.\s-]/g, '');
  if (!/^\d{11}$/.test(s)) return false;
  if (/^(\d)\1{10}$/.test(s)) return false;

  const d = s.split('').map((c) => c.charCodeAt(0) - 48);

  const compute = (slice: number[], startWeight: number): number => {
    let sum = 0;
    for (let i = 0; i < slice.length; i++) {
      sum += slice[i]! * (startWeight - i);
    }
    const rem = (sum * 10) % 11;
    return rem === 10 ? 0 : rem;
  };

  if (compute(d.slice(0, 9), 10) !== d[9]) return false;
  if (compute(d.slice(0, 10), 11) !== d[10]) return false;
  return true;
}
