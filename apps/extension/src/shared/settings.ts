import type { Detector, Finding, FindingCategory, Severity } from '@promptshield/detectors';

export type InterventionMode = 'warn' | 'redact' | 'block';
export type Sensitivity = 'low' | 'medium' | 'high';

export interface CustomPattern {
  /** Stable id, used to build the detector id (`custom.<id>`). */
  id: string;
  label: string;
  regex: string;
  flags: string;
  severity: Severity;
  category: FindingCategory;
}

export interface Settings {
  enabled: boolean;
  mode: InterventionMode;
  sensitivity: Sensitivity;
  /** Per-detector overrides. If absent, the sensitivity preset decides. */
  detectorIds: Record<string, boolean>;
  /** Persistent allowlist values. Merged with the session allowlist at scan time. */
  allowlist: string[];
  customPatterns: CustomPattern[];
  /** True once the user has completed onboarding. */
  onboarded: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  mode: 'warn',
  sensitivity: 'medium',
  detectorIds: {},
  allowlist: [],
  customPatterns: [],
  onboarded: false,
};

/**
 * Sensitivity presets — pick the right tradeoff between noise and coverage.
 *  - low:    only the most catastrophic leaks (live secrets, private keys)
 *  - medium: low + common PII with checksum validation
 *  - high:   everything, including looser heuristic detectors
 */
export const SENSITIVITY_PRESETS: Record<Sensitivity, ReadonlySet<string>> = {
  low: new Set<string>([
    'secret.openai-api-key',
    'secret.anthropic-api-key',
    'secret.github-token',
    'secret.aws-access-key',
    'secret.stripe-key',
    'secret.google-api-key',
    'secret.slack-token',
    'crypto.private-key',
  ]),
  medium: new Set<string>([
    'secret.openai-api-key',
    'secret.anthropic-api-key',
    'secret.github-token',
    'secret.aws-access-key',
    'secret.stripe-key',
    'secret.google-api-key',
    'secret.slack-token',
    'secret.jwt',
    'crypto.private-key',
    'pii.email',
    'pii.credit-card',
    'pii.iban',
    'pii.ssn',
    'pii.tc-kimlik',
  ]),
  high: new Set<string>([
    'secret.openai-api-key',
    'secret.anthropic-api-key',
    'secret.github-token',
    'secret.aws-access-key',
    'secret.stripe-key',
    'secret.google-api-key',
    'secret.slack-token',
    'secret.jwt',
    'crypto.private-key',
    'pii.email',
    'pii.phone',
    'pii.credit-card',
    'pii.iban',
    'pii.ssn',
    'pii.tc-kimlik',
  ]),
};

const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as Array<keyof Settings>;

export async function loadSettings(): Promise<Settings> {
  const stored = await browser.storage.local.get(SETTING_KEYS);
  return { ...DEFAULT_SETTINGS, ...(stored as Partial<Settings>) };
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  await browser.storage.local.set(patch);
}

/**
 * Resolve the effective set of enabled detector IDs by combining the
 * sensitivity preset with per-detector overrides.
 */
export function resolveEnabledIds(
  settings: Settings,
  allKnownIds: readonly string[],
): ReadonlySet<string> {
  const preset = SENSITIVITY_PRESETS[settings.sensitivity];
  const enabled = new Set<string>();
  for (const id of allKnownIds) {
    const explicit = settings.detectorIds[id];
    if (typeof explicit === 'boolean') {
      if (explicit) enabled.add(id);
    } else if (preset.has(id)) {
      enabled.add(id);
    }
  }
  return enabled;
}

/**
 * Compile a user-supplied custom pattern into a real Detector.
 *
 * Regex validation: invalid patterns throw and we return null so the rest
 * of the pipeline keeps working.
 */
export function compileCustomPattern(p: CustomPattern): Detector | null {
  let re: RegExp;
  try {
    const flags = p.flags.includes('g') ? p.flags : `${p.flags}g`;
    re = new RegExp(p.regex, flags);
  } catch {
    return null;
  }
  const id = `custom.${p.id}`;
  const redaction = `[REDACTED:${p.label.toUpperCase().replace(/\s+/g, '_').slice(0, 32)}]`;
  return {
    id,
    category: p.category,
    type: p.label,
    severity: p.severity,
    scan(text: string): Finding[] {
      const findings: Finding[] = [];
      for (const m of text.matchAll(re)) {
        const match = m[0];
        if (!match) continue;
        const start = m.index ?? 0;
        findings.push({
          detectorId: id,
          category: p.category,
          type: p.label,
          severity: p.severity,
          match,
          start,
          end: start + match.length,
          confidence: 0.85,
          redaction,
        });
      }
      return findings;
    },
  };
}
