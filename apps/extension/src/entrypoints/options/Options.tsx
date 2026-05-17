import { allDetectors } from '@promptshield/detectors';
import { useEffect, useId, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  detectUserCountry,
  listNationalIdDetectorIds,
  loadSettings,
  NATIONAL_ID_DETECTORS,
  nationalIdDetectorForCountry,
  resolveEnabledIds,
  saveSettings,
  SENSITIVITY_PRESETS,
  type CustomPattern,
  type InterventionMode,
  type Sensitivity,
  type Settings,
} from '../../shared/settings';

const SUPPORTED_SITES = [
  { id: 'chatgpt', label: 'ChatGPT' },
  { id: 'claude', label: 'Claude' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'perplexity', label: 'Perplexity' },
  { id: 'copilot', label: 'Copilot' },
  { id: 'deepseek', label: 'DeepSeek' },
];

function genId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function Options() {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    loadSettings().then(setSettings);
    const onChanged = (_changes: unknown, area: string) => {
      if (area === 'local') loadSettings().then(setSettings);
    };
    browser.storage.onChanged.addListener(onChanged);
    return () => browser.storage.onChanged.removeListener(onChanged);
  }, []);

  if (!settings) {
    return (
      <main className="opt-shell">
        <div className="opt-loading">Loading settings…</div>
      </main>
    );
  }

  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    void saveSettings(patch);
  };

  return (
    <main className="opt-shell">
      <header className="opt-header">
        <h1>PromptShield · Settings</h1>
        <p>
          Everything here is stored locally in <code>chrome.storage.local</code>. PromptShield
          never sends your settings anywhere.
        </p>
      </header>

      <GeneralSection settings={settings} update={update} />
      <DetectorsSection settings={settings} update={update} />
      <NationalIdsSection settings={settings} update={update} />
      <AllowlistSection settings={settings} update={update} />
      <CustomPatternsSection settings={settings} update={update} />
      <SitesSection />
      <AboutSection />
    </main>
  );
}

interface SectionProps {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

function GeneralSection({ settings, update }: SectionProps) {
  return (
    <section className="opt-section">
      <h2>General</h2>

      <div className="opt-row">
        <div className="opt-row-label">
          <strong>PromptShield is</strong>
          <span className="opt-help">Master toggle. Disabling hides the widget on all sites.</span>
        </div>
        <Switch
          checked={settings.enabled}
          onChange={(v) => update({ enabled: v })}
          label={settings.enabled ? 'On' : 'Off'}
        />
      </div>

      <div className="opt-row">
        <div className="opt-row-label">
          <strong>Intervention mode</strong>
          <span className="opt-help">What happens when sensitive data is detected before send.</span>
        </div>
        <SegmentedControl<InterventionMode>
          value={settings.mode}
          options={[
            { value: 'warn', label: 'Warn' },
            { value: 'redact', label: 'Auto-redact' },
            { value: 'block', label: 'Block' },
          ]}
          onChange={(v) => update({ mode: v })}
        />
      </div>

      <div className="opt-row">
        <div className="opt-row-label">
          <strong>Sensitivity preset</strong>
          <span className="opt-help">
            Quick way to flip groups of detectors. You can fine-tune individual detectors below.
          </span>
        </div>
        <SegmentedControl<Sensitivity>
          value={settings.sensitivity}
          options={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
          ]}
          onChange={(v) => update({ sensitivity: v, detectorIds: {} })}
        />
      </div>
    </section>
  );
}

function DetectorsSection({ settings, update }: SectionProps) {
  const nationalIds = useMemo(() => new Set(listNationalIdDetectorIds()), []);

  const universalDetectors = useMemo(
    () => allDetectors.filter((d) => !nationalIds.has(d.id)),
    [nationalIds],
  );

  const enabledIds = useMemo(
    () => resolveEnabledIds(settings, universalDetectors.map((d) => d.id)),
    [settings, universalDetectors],
  );

  const grouped = useMemo(() => {
    const groups: Record<string, typeof allDetectors[number][]> = {};
    for (const d of universalDetectors) {
      (groups[d.category] ??= []).push(d);
    }
    return groups;
  }, [universalDetectors]);

  return (
    <section className="opt-section">
      <h2>Detectors</h2>
      <p className="opt-section-help">
        Universal detectors that run regardless of locale. Toggles override the preset for
        individual detectors. National IDs are managed in the next section.
      </p>

      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="opt-detector-group">
          <h3>{category}</h3>
          {items.map((d) => {
            const isOn = enabledIds.has(d.id);
            return (
              <div key={d.id} className="opt-detector-row">
                <div className="opt-detector-meta">
                  <div className="opt-detector-name">{d.type}</div>
                  <div className="opt-detector-id">{d.id}</div>
                </div>
                <span className={`opt-pill opt-pill-${d.severity}`}>{d.severity}</span>
                <Switch
                  checked={isOn}
                  onChange={(v) => toggleDetectorOverride(settings, d.id, v, update)}
                />
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}

function toggleDetectorOverride(
  settings: Settings,
  id: string,
  on: boolean,
  update: (patch: Partial<Settings>) => void,
) {
  const presetHas = SENSITIVITY_PRESETS[settings.sensitivity].has(id);
  const next = { ...settings.detectorIds };
  if (on === presetHas) delete next[id];
  else next[id] = on;
  update({ detectorIds: next });
}

function NationalIdsSection({ settings, update }: SectionProps) {
  const detectedCountry = useMemo(() => detectUserCountry(), []);
  const autoEnabledId = useMemo(
    () => nationalIdDetectorForCountry(detectedCountry),
    [detectedCountry],
  );

  const rows = useMemo(() => {
    const entries = Object.entries(NATIONAL_ID_DETECTORS).map(([country, info]) => {
      const detector = allDetectors.find((d) => d.id === info.id);
      return { country, label: info.label, id: info.id, detector };
    });
    // Auto-enabled first.
    entries.sort((a, b) => {
      if (a.id === autoEnabledId) return -1;
      if (b.id === autoEnabledId) return 1;
      return a.label.localeCompare(b.label);
    });
    return entries;
  }, [autoEnabledId]);

  const isOn = (id: string): boolean => {
    const explicit = settings.detectorIds[id];
    if (typeof explicit === 'boolean') return explicit;
    return id === autoEnabledId;
  };

  return (
    <section className="opt-section">
      <h2>National IDs</h2>
      <p className="opt-section-help">
        Per-country national identifiers. By default we only enable the one for your detected
        locale ({detectedCountry ?? 'not detected'}) so a German user doesn't get hit with TC
        Kimlik findings (and vice versa). Toggle on any others you want PromptShield to watch
        for.
      </p>

      {rows.map(({ country, label, id, detector }) => {
        const on = isOn(id);
        const auto = id === autoEnabledId;
        return (
          <div key={id} className="opt-detector-row">
            <div className="opt-detector-meta">
              <div className="opt-detector-name">
                {label}{' '}
                <span className="opt-country">{country}</span>
                {auto && <span className="opt-pill opt-pill-auto">Auto · your locale</span>}
              </div>
              <div className="opt-detector-id">{id}</div>
            </div>
            {detector && (
              <span className={`opt-pill opt-pill-${detector.severity}`}>{detector.severity}</span>
            )}
            <Switch
              checked={on}
              onChange={(v) => {
                const next = { ...settings.detectorIds };
                // Explicit override; we never "auto-resolve" to true again
                // if the user explicitly turns it off.
                if (v === (id === autoEnabledId)) delete next[id];
                else next[id] = v;
                update({ detectorIds: next });
              }}
            />
          </div>
        );
      })}
    </section>
  );
}

function AllowlistSection({ settings, update }: SectionProps) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (settings.allowlist.includes(value)) return;
    update({ allowlist: [...settings.allowlist, value] });
    setDraft('');
  };

  const remove = (v: string) => {
    update({ allowlist: settings.allowlist.filter((x) => x !== v) });
  };

  return (
    <section className="opt-section">
      <h2>Allowlist</h2>
      <p className="opt-section-help">
        Exact values listed here are skipped during scans — useful for your own email, your
        company name, etc. Case-sensitive.
      </p>

      <div className="opt-allowlist-form">
        <input
          type="text"
          className="opt-input"
          placeholder="e.g. your-email@company.com"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') add();
          }}
        />
        <button type="button" className="opt-btn opt-btn-primary" onClick={add}>
          Add
        </button>
      </div>

      {settings.allowlist.length === 0 ? (
        <div className="opt-empty">No allowlisted values yet.</div>
      ) : (
        <ul className="opt-chips">
          {settings.allowlist.map((v) => (
            <li key={v} className="opt-chip">
              <code>{v}</code>
              <button
                type="button"
                className="opt-chip-remove"
                onClick={() => remove(v)}
                aria-label={`Remove ${v}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CustomPatternsSection({ settings, update }: SectionProps) {
  const [draft, setDraft] = useState<Omit<CustomPattern, 'id'>>({
    label: '',
    regex: '',
    flags: 'gi',
    severity: 'high',
    category: 'custom',
  });
  const [regexError, setRegexError] = useState<string | null>(null);

  const validate = (regex: string, flags: string): string | null => {
    if (!regex) return 'Regex is required';
    try {
      // eslint-disable-next-line no-new
      new RegExp(regex, flags);
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : 'Invalid regex';
    }
  };

  const add = () => {
    const err = validate(draft.regex, draft.flags);
    if (err) {
      setRegexError(err);
      return;
    }
    if (!draft.label.trim()) {
      setRegexError('Label is required');
      return;
    }
    const pattern: CustomPattern = { id: genId(), ...draft, label: draft.label.trim() };
    update({ customPatterns: [...settings.customPatterns, pattern] });
    setDraft({ label: '', regex: '', flags: 'gi', severity: 'high', category: 'custom' });
    setRegexError(null);
  };

  const remove = (id: string) => {
    update({ customPatterns: settings.customPatterns.filter((p) => p.id !== id) });
  };

  return (
    <section className="opt-section">
      <h2>Custom patterns</h2>
      <p className="opt-section-help">
        Add your own regex detectors — for internal employee IDs, ticket numbers, anything
        proprietary. Patterns run in your browser only.
      </p>

      <div className="opt-pattern-form">
        <input
          type="text"
          className="opt-input"
          placeholder="Label (e.g. Internal ticket ID)"
          value={draft.label}
          onChange={(e) => setDraft({ ...draft, label: e.target.value })}
        />
        <input
          type="text"
          className="opt-input opt-input-mono"
          placeholder="Regex (e.g. INT-\d{6})"
          value={draft.regex}
          onChange={(e) => setDraft({ ...draft, regex: e.target.value })}
        />
        <div className="opt-pattern-row">
          <input
            type="text"
            className="opt-input opt-input-mono opt-input-small"
            placeholder="flags"
            value={draft.flags}
            onChange={(e) => setDraft({ ...draft, flags: e.target.value })}
          />
          <select
            className="opt-input opt-input-small"
            value={draft.severity}
            onChange={(e) =>
              setDraft({ ...draft, severity: e.target.value as CustomPattern['severity'] })
            }
          >
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
            <option value="critical">critical</option>
          </select>
          <button type="button" className="opt-btn opt-btn-primary" onClick={add}>
            Add pattern
          </button>
        </div>
        {regexError && <div className="opt-error">{regexError}</div>}
      </div>

      {settings.customPatterns.length === 0 ? (
        <div className="opt-empty">No custom patterns yet.</div>
      ) : (
        <ul className="opt-pattern-list">
          {settings.customPatterns.map((p) => (
            <li key={p.id} className="opt-pattern">
              <div>
                <div className="opt-pattern-label">{p.label}</div>
                <code className="opt-pattern-regex">
                  /{p.regex}/{p.flags}
                </code>
              </div>
              <span className={`opt-pill opt-pill-${p.severity}`}>{p.severity}</span>
              <button
                type="button"
                className="opt-btn"
                onClick={() => remove(p.id)}
                aria-label="Remove pattern"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SitesSection() {
  return (
    <section className="opt-section">
      <h2>Supported sites</h2>
      <p className="opt-section-help">
        PromptShield runs on these AI chat sites. Per-site disable is coming in a future release —
        for now use the global toggle if you need to pause everywhere.
      </p>
      <ul className="opt-sites">
        {SUPPORTED_SITES.map((s) => (
          <li key={s.id} className="opt-site">
            <span className="opt-dot opt-dot-ok" />
            {s.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

function AboutSection() {
  return (
    <section className="opt-section">
      <h2>About</h2>
      <p className="opt-section-help">
        PromptShield {`v${browser.runtime.getManifest().version}`} · open source under
        AGPL-3.0-or-later · no telemetry, no accounts, no network calls from this extension.
      </p>
      <div className="opt-actions">
        <button
          type="button"
          className="opt-btn opt-btn-primary"
          onClick={() => {
            void browser.tabs.create({ url: browser.runtime.getURL('/onboarding.html') });
          }}
        >
          Re-run onboarding
        </button>
        <button
          type="button"
          className="opt-btn"
          onClick={() => {
            if (
              confirm(
                'Reset all settings to defaults? Allowlist and custom patterns will be cleared.',
              )
            ) {
              void saveSettings(DEFAULT_SETTINGS);
            }
          }}
        >
          Reset to defaults
        </button>
      </div>
    </section>
  );
}

// ---------- Reusable controls ----------

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="opt-switch">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="opt-switch-track">
        <span className="opt-switch-thumb" />
      </span>
      {label && <span className="opt-switch-label">{label}</span>}
    </label>
  );
}

function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="opt-segmented" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`opt-segment${value === o.value ? ' active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
