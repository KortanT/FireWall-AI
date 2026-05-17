/**
 * Swedish personnummer — 10 or 12 digits (YYMMDD-XXXX or YYYYMMDD-XXXX).
 * Final digit is a Luhn check on the last 10 digits (without century).
 */
import { luhnValid } from './luhn';

export function personnummerValid(raw: string): boolean {
  const s = raw.replace(/[\s+-]/g, '');
  if (!/^(\d{10}|\d{12})$/.test(s)) return false;
  const last10 = s.length === 12 ? s.slice(2) : s;
  return luhnValid(last10);
}
