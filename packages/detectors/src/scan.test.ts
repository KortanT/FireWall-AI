import { describe, expect, it } from 'vitest';
import { redactText, scanText } from './scan';

describe('scanText', () => {
  it('returns no findings for empty input', () => {
    expect(scanText('')).toEqual([]);
  });

  it('returns no findings for benign text', () => {
    expect(scanText('Hello, how do I bake a cake?')).toEqual([]);
  });

  it('finds an OpenAI key in mixed prose', () => {
    const text = 'Use sk-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1234 for now.';
    const findings = scanText(text);
    expect(findings).toHaveLength(1);
    expect(findings[0]!.category).toBe('secret');
  });

  it('respects enabledIds filter', () => {
    const text = 'Use sk-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1234 for now.';
    const findings = scanText(text, { enabledIds: new Set(['secret.does-not-exist']) });
    expect(findings).toEqual([]);
  });
});

describe('redactText', () => {
  it('returns input unchanged when there are no findings', () => {
    expect(redactText('hello', [])).toBe('hello');
  });

  it('replaces a single finding with its redaction', () => {
    const text = 'key=sk-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1234 end';
    const findings = scanText(text);
    expect(redactText(text, findings)).toBe('key=[REDACTED:OPENAI_API_KEY] end');
  });

  it('replaces multiple findings without offset drift', () => {
    const text =
      'a sk-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA1234 b sk-BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB5678 c';
    const findings = scanText(text);
    expect(findings).toHaveLength(2);
    const out = redactText(text, findings);
    expect(out).toBe('a [REDACTED:OPENAI_API_KEY] b [REDACTED:OPENAI_API_KEY] c');
  });
});
