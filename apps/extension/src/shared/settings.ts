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
 * Country-coded national-ID detector ids. The first segment after `pii.`
 * is the family; the suffix is the ISO-3166-1 alpha-2 country code.
 */
export const NATIONAL_ID_DETECTORS: Record<string, { id: string; label: string }> = {
  TR: { id: 'pii.tc-kimlik', label: 'TC Kimlik No' },
  US: { id: 'pii.ssn', label: 'US SSN' },
  BR: { id: 'pii.cpf-br', label: 'Brazilian CPF' },
  FR: { id: 'pii.nir-fr', label: 'French NIR' },
  GB: { id: 'pii.nino-uk', label: 'UK NINO' },
  ES: { id: 'pii.dni-es', label: 'Spanish DNI/NIE' },
  IT: { id: 'pii.codice-fiscale-it', label: 'Italian Codice Fiscale' },
  DE: { id: 'pii.steuer-id-de', label: 'German Steuer-ID' },
  IN: { id: 'pii.aadhaar-in', label: 'Indian Aadhaar' },
  CA: { id: 'pii.sin-ca', label: 'Canadian SIN' },
  AU: { id: 'pii.tfn-au', label: 'Australian TFN' },
  CN: { id: 'pii.cn-id', label: 'Chinese Resident ID' },
  JP: { id: 'pii.jp-mynumber', label: 'Japanese My Number' },
  KR: { id: 'pii.kr-rrn', label: 'Korean RRN' },
  MX: { id: 'pii.mx-curp', label: 'Mexican CURP' },
  NL: { id: 'pii.nl-bsn', label: 'Dutch BSN' },
  PL: { id: 'pii.pl-pesel', label: 'Polish PESEL' },
  SE: { id: 'pii.se-personnummer', label: 'Swedish Personnummer' },
  ZA: { id: 'pii.za-id', label: 'South African ID' },
  SG: { id: 'pii.sg-nric', label: 'Singapore NRIC/FIN' },
  HK: { id: 'pii.hk-hkid', label: 'Hong Kong HKID' },
};

const ALL_NATIONAL_ID_IDS = Object.values(NATIONAL_ID_DETECTORS).map((d) => d.id);

/**
 * Universal (country-agnostic) detector ids that every preset includes.
 */
const UNIVERSAL_SECRETS = [
  // AI providers
  'secret.openai-api-key',
  'secret.anthropic-api-key',
  'secret.google-api-key',
  'secret.replicate-token',
  // Source-control / dev platforms
  'secret.github-token',
  'secret.gitlab-token',
  'secret.atlassian-token',
  'secret.linear-key',
  'secret.notion-token',
  'secret.sourcegraph-token',
  'secret.postman-key',
  // Cloud infra / DevOps
  'secret.aws-access-key',
  'secret.digitalocean',
  'secret.vault-token',
  'secret.datadog',
  'secret.sentry-dsn',
  'secret.npm-token',
  'secret.pypi-token',
  // Comms / commerce
  'secret.slack-token',
  'secret.telegram-bot',
  'secret.discord-webhook',
  'secret.sendgrid',
  'secret.mailgun-key',
  'secret.mailchimp-key',
  'secret.twilio',
  'secret.stripe-key',
  'secret.shopify-token',
  'secret.square-token',
];
const UNIVERSAL_CRYPTO = [
  'crypto.private-key',
  'crypto.ssh-private-key',
  'crypto.ethereum-private-key',
];
const UNIVERSAL_PII = ['pii.email', 'pii.credit-card', 'pii.iban'];

/**
 * Sensitivity presets — pick the right tradeoff between noise and coverage.
 * National IDs are NOT included; they're added in via the locale supplement
 * so a German user doesn't see TC Kimlik findings and vice-versa.
 *
 *  - low:    only the most catastrophic leaks (live secrets, private keys)
 *  - medium: low + universal PII + JWT
 *  - high:   everything except phone (still added if user is high)
 */
export const SENSITIVITY_PRESETS: Record<Sensitivity, ReadonlySet<string>> = {
  low: new Set<string>([...UNIVERSAL_SECRETS, ...UNIVERSAL_CRYPTO]),
  medium: new Set<string>([
    ...UNIVERSAL_SECRETS,
    'secret.jwt',
    ...UNIVERSAL_CRYPTO,
    ...UNIVERSAL_PII,
  ]),
  high: new Set<string>([
    ...UNIVERSAL_SECRETS,
    'secret.jwt',
    ...UNIVERSAL_CRYPTO,
    ...UNIVERSAL_PII,
    'pii.phone',
  ]),
};

/**
 * Detect the user's country from browser locale and timezone.
 * Returns an ISO-3166-1 alpha-2 country code, or null when no signal is
 * confident enough.
 */
export function detectUserCountry(): string | null {
  // 1. navigator.language returns "en-US", "tr-TR", etc.
  if (typeof navigator !== 'undefined') {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const lang of langs) {
      const match = /-([A-Z]{2})\b/i.exec(lang);
      if (match) return match[1]!.toUpperCase();
    }
  }
  // 2. Timezone heuristic: Europe/Istanbul → TR, America/New_York → US, etc.
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const country = TIMEZONE_TO_COUNTRY[tz];
    if (country) return country;
  } catch {
    // Intl not available
  }
  return null;
}

/**
 * Minimal timezone → country map covering the locales for which we have
 * national-ID detectors. Used when navigator.language is generic ("en"
 * without a region tag) or unavailable.
 */
const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  // TR
  'Europe/Istanbul': 'TR',
  // US
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  // BR
  'America/Sao_Paulo': 'BR',
  'America/Recife': 'BR',
  'America/Fortaleza': 'BR',
  'America/Manaus': 'BR',
  // FR
  'Europe/Paris': 'FR',
  // GB
  'Europe/London': 'GB',
  // ES
  'Europe/Madrid': 'ES',
  // IT
  'Europe/Rome': 'IT',
  // DE
  'Europe/Berlin': 'DE',
  // IN
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  // CA
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Montreal': 'CA',
  'America/Edmonton': 'CA',
  'America/Halifax': 'CA',
  // AU
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  // CN
  'Asia/Shanghai': 'CN',
  'Asia/Chongqing': 'CN',
  'Asia/Urumqi': 'CN',
  // JP
  'Asia/Tokyo': 'JP',
  // KR
  'Asia/Seoul': 'KR',
  // MX
  'America/Mexico_City': 'MX',
  'America/Tijuana': 'MX',
  'America/Cancun': 'MX',
  // NL
  'Europe/Amsterdam': 'NL',
  // PL
  'Europe/Warsaw': 'PL',
  // SE
  'Europe/Stockholm': 'SE',
  // ZA
  'Africa/Johannesburg': 'ZA',
  // SG
  'Asia/Singapore': 'SG',
  // HK
  'Asia/Hong_Kong': 'HK',
};

/**
 * Look up the detector id for the user's country, if any.
 * Returns null when we don't have a detector for that country.
 */
export function nationalIdDetectorForCountry(country: string | null): string | null {
  if (!country) return null;
  return NATIONAL_ID_DETECTORS[country]?.id ?? null;
}

const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as Array<keyof Settings>;

export async function loadSettings(): Promise<Settings> {
  const stored = await browser.storage.local.get(SETTING_KEYS);
  return { ...DEFAULT_SETTINGS, ...(stored as Partial<Settings>) };
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  await browser.storage.local.set(patch);
}

/**
 * Resolve the effective set of enabled detector IDs by combining:
 *   1. The active sensitivity preset (universal detectors).
 *   2. The user's locale's national-ID detector (auto-detected).
 *   3. Per-detector overrides from settings (explicit wins over preset).
 */
export function resolveEnabledIds(
  settings: Settings,
  allKnownIds: readonly string[],
): ReadonlySet<string> {
  const preset = SENSITIVITY_PRESETS[settings.sensitivity];
  const localeId = nationalIdDetectorForCountry(detectUserCountry());

  const enabled = new Set<string>();
  for (const id of allKnownIds) {
    const explicit = settings.detectorIds[id];
    if (typeof explicit === 'boolean') {
      if (explicit) enabled.add(id);
      continue;
    }
    if (preset.has(id)) {
      enabled.add(id);
      continue;
    }
    // National IDs are off by default, except the one for the user's locale.
    if (id === localeId) enabled.add(id);
  }
  return enabled;
}

/** List of all known national-ID detector ids — used by the options page. */
export function listNationalIdDetectorIds(): string[] {
  return [...ALL_NATIONAL_ID_IDS];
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
