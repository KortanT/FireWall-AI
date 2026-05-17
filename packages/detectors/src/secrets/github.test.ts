import { describe, expect, it } from 'vitest';
import { githubTokenDetector } from './github';

// All classic GitHub tokens are exactly prefix(4) + 36 alphanumeric chars.
const SUFFIX_36 = 'aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789';
const GHP = `ghp_${SUFFIX_36}`;
const GHO = `gho_${SUFFIX_36}`;
const GHS = `ghs_${SUFFIX_36}`;
const GHR = `ghr_${SUFFIX_36}`;
const GHU = `ghu_${SUFFIX_36}`;
// Fine-grained: github_pat_ + 22 + _ + 59
const FINE = `github_pat_${'A'.repeat(22)}_${'B'.repeat(59)}`;

describe('githubTokenDetector', () => {
  it('detects a ghp_ personal access token', () => {
    const findings = githubTokenDetector.scan(`token: ${GHP}`);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.type).toContain('Personal Access');
  });

  it('detects a gho_ OAuth token', () => {
    expect(githubTokenDetector.scan(GHO)).toHaveLength(1);
  });

  it('detects ghs_, ghr_, ghu_ variants', () => {
    for (const t of [GHS, GHR, GHU]) {
      expect(githubTokenDetector.scan(t)).toHaveLength(1);
    }
  });

  it('detects a fine-grained PAT', () => {
    const findings = githubTokenDetector.scan(FINE);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.type).toContain('Fine-Grained');
  });

  it('ignores prose mentioning ghp_', () => {
    expect(githubTokenDetector.scan('the ghp_ prefix marks personal tokens')).toHaveLength(0);
  });

  it('ignores tokens with wrong length', () => {
    expect(githubTokenDetector.scan('ghp_short')).toHaveLength(0);
    expect(githubTokenDetector.scan(`${GHP}EXTRA`)).toHaveLength(0);
  });
});
