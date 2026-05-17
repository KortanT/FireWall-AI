import { describe, expect, it } from 'vitest';
import { cnIdDetector } from './cn-id';
import { hkidDetector } from './hk-hkid';
import { myNumberDetector } from './jp-mynumber';
import { rrnDetector } from './kr-rrn';
import { curpDetector } from './mx-curp';
import { bsnDetector } from './nl-bsn';
import { peselDetector } from './pl-pesel';
import { personnummerDetector } from './se-personnummer';
import { sgNricDetector } from './sg-nric';
import { zaIdDetector } from './za-id';

// ---- Helpers to compute synthetic algorithm-valid fixtures. ----

function computeCnId(first17: string): string {
  const w = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += (first17.charCodeAt(i) - 48) * w[i]!;
  return first17 + '10X98765432'[sum % 11];
}

function computeMyNumber(first11: string): string {
  const q = [6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 11; i++) sum += (first11.charCodeAt(i) - 48) * q[10 - i]!;
  const r = sum % 11;
  return first11 + String(r <= 1 ? 0 : 11 - r);
}

function computeRrn(first12: string): string {
  const w = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5];
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += (first12.charCodeAt(i) - 48) * w[i]!;
  return first12 + String((11 - (sum % 11)) % 10);
}

function computePesel(first10: string): string {
  const w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  let sum = 0;
  for (let i = 0; i < 10; i++) sum += (first10.charCodeAt(i) - 48) * w[i]!;
  return first10 + String((10 - (sum % 10)) % 10);
}

function computeBsn(first8: string): string {
  // 9-digit BSN: weights [9,8,7,6,5,4,3,2,-1] applied to all 9 digits.
  // We pick the 9th so total ≡ 0 (mod 11) and total !== 0.
  const w = [9, 8, 7, 6, 5, 4, 3, 2];
  let head = 0;
  for (let i = 0; i < 8; i++) head += (first8.charCodeAt(i) - 48) * w[i]!;
  for (let c = 0; c < 10; c++) {
    if ((head - c) !== 0 && (head - c) % 11 === 0) return `${first8}${c}`;
  }
  return `${first8}0`;
}

function computeCurp(first17: string): string {
  // CURP table: 0-9 → 0-9; letters A=10, B=11, ... using 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.
  const letters = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  const val = (c: string): number => {
    if (c >= '0' && c <= '9') return c.charCodeAt(0) - 48;
    return 10 + letters.indexOf(c);
  };
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += val(first17[i]!) * (18 - i);
  return first17 + String((10 - (sum % 10)) % 10);
}

function computeHkid(prefix: string, sixDigits: string): string {
  // Pad to 9 chars when single-letter prefix.
  const padded = prefix.length === 1 ? ` ${prefix}${sixDigits}` : `${prefix}${sixDigits}`;
  const valOf = (c: string): number => {
    if (c === ' ') return 36;
    if (c >= 'A' && c <= 'Z') return c.charCodeAt(0) - 65 + 10;
    return c.charCodeAt(0) - 48;
  };
  const w = [9, 8, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 8; i++) sum += valOf(padded[i]!) * w[i]!;
  const r = sum % 11;
  const checkVal = (11 - r) % 11;
  const check = checkVal === 10 ? 'A' : String(checkVal);
  return `${prefix}${sixDigits}${check}`;
}

// ---- Tests ----

describe('cnIdDetector', () => {
  it('detects a valid Chinese ID', () => {
    const id = computeCnId('11010519491231002');
    expect(cnIdDetector.scan(`ID: ${id}`)).toHaveLength(1);
  });
  it('rejects a wrong-checksum ID', () => {
    // Force an invalid check by appending a digit known not to be the
    // correct one (we compute the valid one and use the next).
    const valid = computeCnId('11010519491231002');
    const wrongCheck = valid.endsWith('9') ? `${valid.slice(0, 17)}0` : `${valid.slice(0, 17)}9`;
    expect(cnIdDetector.scan(wrongCheck)).toHaveLength(0);
  });
});

describe('myNumberDetector', () => {
  it('detects a valid My Number', () => {
    const n = computeMyNumber('12345678901');
    expect(myNumberDetector.scan(`MyNumber: ${n}`)).toHaveLength(1);
  });
  it('rejects a wrong-checksum 12-digit', () => {
    expect(myNumberDetector.scan('123456789012')).toHaveLength(0);
  });
});

describe('rrnDetector', () => {
  it('detects a valid Korean RRN', () => {
    const id = computeRrn('900101123456');
    expect(rrnDetector.scan(`주민번호: ${id}`)).toHaveLength(1);
  });
  it('detects a hyphenated RRN', () => {
    const id = computeRrn('900101123456');
    expect(rrnDetector.scan(`${id.slice(0, 6)}-${id.slice(6)}`)).toHaveLength(1);
  });
});

describe('curpDetector', () => {
  it('detects an algorithm-valid synthetic CURP', () => {
    const id = computeCurp('BADD110313HCMLNS0');
    expect(curpDetector.scan(`CURP: ${id}`)).toHaveLength(1);
  });
  it('rejects shape-broken text', () => {
    expect(curpDetector.scan('BADD110313ZCMLNS09')).toHaveLength(0);
  });
});

describe('bsnDetector', () => {
  it('detects a valid 9-digit BSN', () => {
    const id = computeBsn('11122233');
    expect(bsnDetector.scan(`BSN: ${id}`)).toHaveLength(1);
  });
  it('rejects a non-eleven-test 9-digit', () => {
    expect(bsnDetector.scan('123456788')).toHaveLength(0);
  });
});

describe('peselDetector', () => {
  it('detects a valid PESEL', () => {
    const id = computePesel('0207080362');
    expect(peselDetector.scan(`PESEL: ${id}`)).toHaveLength(1);
  });
  it('rejects a wrong-checksum 11-digit', () => {
    expect(peselDetector.scan('02070803629')).toHaveLength(0);
  });
});

describe('personnummerDetector', () => {
  // 1212121212 is the Skatteverket-published Luhn-valid test value.
  it('detects a 10-digit personnummer', () => {
    expect(personnummerDetector.scan('Personnummer: 1212121212')).toHaveLength(1);
  });
  it('detects a hyphenated personnummer', () => {
    expect(personnummerDetector.scan('121212-1212')).toHaveLength(1);
  });
});

describe('zaIdDetector', () => {
  // 8001015009087 is a documented Luhn-valid SA ID fixture.
  it('detects a valid South African ID', () => {
    expect(zaIdDetector.scan('SA ID: 8001015009087')).toHaveLength(1);
  });
  it('rejects an ID with impossible date', () => {
    expect(zaIdDetector.scan('8013015009087')).toHaveLength(0);
  });
});

describe('sgNricDetector', () => {
  // S1234567D is the canonical NRIC algorithm test fixture.
  it('detects a valid Singapore NRIC', () => {
    expect(sgNricDetector.scan('NRIC: S1234567D')).toHaveLength(1);
  });
  it('rejects a wrong-check NRIC', () => {
    expect(sgNricDetector.scan('S1234567A')).toHaveLength(0);
  });
});

describe('hkidDetector', () => {
  it('detects a synthetic algorithm-valid HKID', () => {
    const id = computeHkid('Y', '123456');
    expect(hkidDetector.scan(`HKID: ${id}`)).toHaveLength(1);
  });
  it('detects a parenthesised HKID', () => {
    const id = computeHkid('Y', '123456');
    const paren = `${id.slice(0, 7)}(${id[7]})`;
    expect(hkidDetector.scan(paren)).toHaveLength(1);
  });
});
