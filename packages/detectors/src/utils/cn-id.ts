/**
 * Mainland-China second-generation resident ID — 18 chars.
 * First 17 are digits; the 18th is a check char (digit or 'X').
 *
 *   weights = [7,9,10,5,8,4,2,1,6,3,7,9,10,5,8,4,2]
 *   check char = "10X98765432"[ Σ(d[i]*w[i]) mod 11 ]
 */
const WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const CHECK = '10X98765432';

export function cnIdValid(raw: string): boolean {
  const s = raw.replace(/\s+/g, '').toUpperCase();
  if (!/^\d{17}[\dX]$/.test(s)) return false;
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += (s.charCodeAt(i) - 48) * WEIGHTS[i]!;
  }
  return CHECK[sum % 11] === s[17];
}
