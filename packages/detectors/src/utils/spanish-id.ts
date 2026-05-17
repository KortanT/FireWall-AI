/**
 * Spanish DNI / NIE letter validation.
 *
 * DNI: 8 digits + 1 letter (e.g. 12345678Z)
 * NIE: X|Y|Z + 7 digits + 1 letter (X=0, Y=1, Z=2 for the calc)
 *
 * The letter is computed by `LETTERS[number mod 23]`.
 */
const LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
const PREFIX: Record<string, string> = { X: '0', Y: '1', Z: '2' };

export function spanishIdValid(raw: string): boolean {
  const s = raw.toUpperCase().replace(/[\s-]/g, '');
  if (s.length !== 9) return false;

  let body: string;
  let letter: string;

  if (/^[XYZ]\d{7}[A-Z]$/.test(s)) {
    body = PREFIX[s[0]!]! + s.slice(1, 8);
    letter = s[8]!;
  } else if (/^\d{8}[A-Z]$/.test(s)) {
    body = s.slice(0, 8);
    letter = s[8]!;
  } else {
    return false;
  }

  const n = Number.parseInt(body, 10);
  if (Number.isNaN(n)) return false;
  return LETTERS[n % 23] === letter;
}
