import { useEffect, useState } from 'react';
import {
  loadSettings,
  saveSettings,
  SENSITIVITY_PRESETS,
  type InterventionMode,
  type Sensitivity,
} from '../../shared/settings';

// ---------- Icons ----------

function ShieldIcon({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2.5l8 3v6.2c0 4.6-3.2 8.7-8 9.8-4.8-1.1-8-5.2-8-9.8V5.5l8-3z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9 12l2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 11V7a4 4 0 1 1 8 0v4" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function EyeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function MicroscopeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 22h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M9 18a7 7 0 0 0 11-5.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="9" y="3" width="5" height="9" rx="1" stroke="currentColor" strokeWidth="1.6" />
      <path d="M11 12v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 18h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function WarnIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 3l10 17H2L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 10v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="18" r="0.9" fill="currentColor" />
    </svg>
  );
}

function RedactIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="6" height="3" rx="1" fill="currentColor" />
      <rect x="11" y="6" width="10" height="3" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="3" y="13" width="14" height="3" rx="1" fill="currentColor" />
      <rect x="19" y="13" width="2" height="3" rx="1" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function StopIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6 6l12 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12l5 5L20 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12h14M13 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ---------- Mini previews ----------

function BadgePreview({ status }: { status: 'clean' | 'findings' }) {
  return (
    <div className={`onb-badge-preview ${status}`}>
      <span className="onb-badge-dot" />
      <ShieldIcon size={12} />
      <span>{status === 'clean' ? 'Clean' : '1 issue found'}</span>
      {status === 'findings' && <span className="onb-badge-count">1</span>}
    </div>
  );
}

function ModalPreview({ mode }: { mode: InterventionMode }) {
  if (mode === 'warn') {
    return (
      <div className="onb-mini-modal">
        <div className="onb-mini-modal-title">Sensitive data detected</div>
        <div className="onb-mini-modal-finding">
          <span className="onb-mini-tag">OpenAI Key</span>
          <code>sk-•••••••pP6</code>
        </div>
        <div className="onb-mini-modal-actions">
          <span className="onb-mini-btn">Go back</span>
          <span className="onb-mini-btn primary">Redact &amp; send</span>
        </div>
      </div>
    );
  }
  if (mode === 'redact') {
    return (
      <div className="onb-mini-modal">
        <div className="onb-mini-redact">
          <code className="onb-mini-strike">sk-Aa1Bb2Cc3...</code>
          <span className="onb-mini-arrow">→</span>
          <code className="onb-mini-redacted">[REDACTED:OPENAI_API_KEY]</code>
        </div>
        <div className="onb-mini-toast">
          <ShieldIcon size={10} />
          Redacted 1 item before sending
        </div>
      </div>
    );
  }
  return (
    <div className="onb-mini-modal">
      <div className="onb-mini-modal-title">Send blocked</div>
      <div className="onb-mini-modal-sub">Remove the listed items to continue.</div>
      <div className="onb-mini-modal-actions">
        <span className="onb-mini-btn">Go back</span>
      </div>
    </div>
  );
}

// ---------- Step indicator ----------

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="onb-steps" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`onb-step-dot${i === current ? ' on' : ''}${i < current ? ' done' : ''}`}
        />
      ))}
    </div>
  );
}

// ---------- Main wizard ----------

const TOTAL_STEPS = 4;
const SUPPORTED_SITES: { id: string; label: string; url: string }[] = [
  { id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com' },
  { id: 'claude', label: 'Claude', url: 'https://claude.ai' },
  { id: 'gemini', label: 'Gemini', url: 'https://gemini.google.com' },
  { id: 'perplexity', label: 'Perplexity', url: 'https://www.perplexity.ai' },
  { id: 'copilot', label: 'Copilot', url: 'https://copilot.microsoft.com' },
  { id: 'deepseek', label: 'DeepSeek', url: 'https://chat.deepseek.com' },
];

type Direction = 'forward' | 'back';

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<Direction>('forward');
  const [sensitivity, setSensitivity] = useState<Sensitivity>('medium');
  const [mode, setMode] = useState<InterventionMode>('warn');
  const [busy, setBusy] = useState(false);

  // If user already completed onboarding once, jump them straight to the
  // final "you're all set" step.
  useEffect(() => {
    loadSettings().then((s) => {
      if (s.onboarded) {
        setSensitivity(s.sensitivity);
        setMode(s.mode);
      }
    });
  }, []);

  const go = (next: number) => {
    setDirection(next > step ? 'forward' : 'back');
    setStep(next);
  };

  const finish = async () => {
    setBusy(true);
    const current = await loadSettings();
    await saveSettings({
      ...current,
      enabled: true,
      onboarded: true,
      sensitivity,
      mode,
    });
    setBusy(false);
    go(3);
  };

  return (
    <div className="onb-shell">
      <div className="onb-card">
        <header className="onb-header">
          <div className="onb-brand">
            <div className="onb-logo">
              <ShieldIcon />
            </div>
            <div className="onb-brand-text">
              <div className="onb-brand-name">PromptShield</div>
              <div className="onb-brand-sub">Privacy firewall for AI chat</div>
            </div>
          </div>
          <StepIndicator current={step} total={TOTAL_STEPS} />
        </header>

        <div className={`onb-stage onb-stage-${direction}`} key={step}>
          {step === 0 && <Welcome onNext={() => go(1)} />}
          {step === 1 && (
            <SensitivityStep
              value={sensitivity}
              onChange={setSensitivity}
              onBack={() => go(0)}
              onNext={() => go(2)}
            />
          )}
          {step === 2 && (
            <ModeStep
              value={mode}
              onChange={setMode}
              onBack={() => go(1)}
              onFinish={finish}
              busy={busy}
            />
          )}
          {step === 3 && <Done />}
        </div>

        <footer className="onb-footer">
          <span>100% local · no telemetry · AGPL-3.0</span>
        </footer>
      </div>
    </div>
  );
}

// ---------- Step components ----------

function Welcome({ onNext }: { onNext: () => void }) {
  return (
    <section className="onb-section">
      <div className="onb-hero">
        <div className="onb-hero-logo">
          <ShieldIcon size={56} />
        </div>
        <h1>Stop secrets from leaking to AI</h1>
        <p className="onb-lede">
          PromptShield reads your prompts before you hit send and warns you about API keys,
          credentials, and personal data. Everything happens locally — nothing ever leaves your
          browser.
        </p>
      </div>

      <div className="onb-feature-grid">
        <FeatureCard
          icon={<LockIcon size={20} />}
          title="100% local"
          body="No analytics, no accounts, no network calls from this extension."
        />
        <FeatureCard
          icon={<EyeIcon size={20} />}
          title="15 detectors"
          body="API keys, JWTs, credit cards, IBAN, emails, TC Kimlik No, and more."
        />
        <FeatureCard
          icon={<MicroscopeIcon size={20} />}
          title="6 AI sites"
          body="ChatGPT · Claude · Gemini · Perplexity · Copilot · DeepSeek."
        />
      </div>

      <div className="onb-preview-row">
        <div className="onb-preview-label">What you'll see</div>
        <div className="onb-preview-stack">
          <BadgePreview status="clean" />
          <BadgePreview status="findings" />
        </div>
      </div>

      <div className="onb-actions">
        <button type="button" className="onb-btn onb-btn-primary" onClick={onNext}>
          Get started <ArrowRight />
        </button>
        <span className="onb-hint">~30 seconds</span>
      </div>
    </section>
  );
}

function FeatureCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="onb-feature">
      <div className="onb-feature-icon">{icon}</div>
      <div className="onb-feature-title">{title}</div>
      <div className="onb-feature-body">{body}</div>
    </div>
  );
}

interface SensitivityStepProps {
  value: Sensitivity;
  onChange: (v: Sensitivity) => void;
  onBack: () => void;
  onNext: () => void;
}

function SensitivityStep({ value, onChange, onBack, onNext }: SensitivityStepProps) {
  const sample: Record<Sensitivity, string[]> = {
    low: ['OpenAI Key', 'AWS Key', 'Private Key'],
    medium: ['OpenAI Key', 'Credit Card', 'IBAN', 'Email'],
    high: ['OpenAI Key', 'Credit Card', 'Email', 'Phone'],
  };
  const count: Record<Sensitivity, number> = {
    low: SENSITIVITY_PRESETS.low.size,
    medium: SENSITIVITY_PRESETS.medium.size,
    high: SENSITIVITY_PRESETS.high.size,
  };

  return (
    <section className="onb-section">
      <div className="onb-step-head">
        <h2>How aggressive should we be?</h2>
        <p>You can fine-tune individual detectors later in Settings.</p>
      </div>

      <div className="onb-options">
        <OptionCard
          icon={<LockIcon />}
          name="low"
          active={value === 'low'}
          onSelect={() => onChange('low')}
          title="Low"
          subtitle={`${count.low} detectors · catastrophic leaks only`}
          body="Live API keys, AWS access keys, private keys. Almost zero false positives."
          chips={sample.low}
          tone="cool"
        />
        <OptionCard
          icon={<EyeIcon />}
          name="medium"
          active={value === 'medium'}
          onSelect={() => onChange('medium')}
          title="Medium"
          subtitle={`${count.medium} detectors · recommended`}
          body="Secrets plus checksum-validated PII like cards and IBANs. Best balance."
          chips={sample.medium}
          tone="brand"
          recommended
        />
        <OptionCard
          icon={<MicroscopeIcon />}
          name="high"
          active={value === 'high'}
          onSelect={() => onChange('high')}
          title="High"
          subtitle={`${count.high} detectors · maximum coverage`}
          body="Everything — including looser heuristic detectors like phone numbers."
          chips={sample.high}
          tone="warm"
        />
      </div>

      <div className="onb-actions">
        <button type="button" className="onb-btn" onClick={onBack}>
          Back
        </button>
        <button type="button" className="onb-btn onb-btn-primary" onClick={onNext}>
          Next <ArrowRight />
        </button>
      </div>
    </section>
  );
}

interface ModeStepProps {
  value: InterventionMode;
  onChange: (v: InterventionMode) => void;
  onBack: () => void;
  onFinish: () => void;
  busy: boolean;
}

function ModeStep({ value, onChange, onBack, onFinish, busy }: ModeStepProps) {
  return (
    <section className="onb-section">
      <div className="onb-step-head">
        <h2>What should happen when we find something?</h2>
        <p>This is your default. Change it anytime from the popup.</p>
      </div>

      <div className="onb-options">
        <OptionCard
          icon={<WarnIcon />}
          name="warn"
          active={value === 'warn'}
          onSelect={() => onChange('warn')}
          title="Warn"
          subtitle="Recommended"
          body="Show a dialog with three choices: cancel, redact, or send as-is."
          preview={<ModalPreview mode="warn" />}
          tone="brand"
          recommended
        />
        <OptionCard
          icon={<RedactIcon />}
          name="redact"
          active={value === 'redact'}
          onSelect={() => onChange('redact')}
          title="Auto-redact"
          subtitle="Zero friction"
          body="Silently replace sensitive items with placeholders before sending."
          preview={<ModalPreview mode="redact" />}
          tone="cool"
        />
        <OptionCard
          icon={<StopIcon />}
          name="block"
          active={value === 'block'}
          onSelect={() => onChange('block')}
          title="Block"
          subtitle="No bypass"
          body="Refuse the send until you remove the offending values yourself."
          preview={<ModalPreview mode="block" />}
          tone="warm"
        />
      </div>

      <div className="onb-actions">
        <button type="button" className="onb-btn" onClick={onBack}>
          Back
        </button>
        <button
          type="button"
          className="onb-btn onb-btn-primary"
          onClick={onFinish}
          disabled={busy}
        >
          {busy ? 'Saving…' : 'Save & continue'} <ArrowRight />
        </button>
      </div>
    </section>
  );
}

function Done() {
  const testValue = 'sk-Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk1Ll2Mm3Nn4Oo5Pp6';
  const [copied, setCopied] = useState(false);

  const copyTest = async () => {
    try {
      await navigator.clipboard.writeText(testValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // No-op if clipboard is blocked
    }
  };

  return (
    <section className="onb-section">
      <div className="onb-done-hero">
        <div className="onb-done-check">
          <CheckIcon size={36} />
        </div>
        <h1>You're all set</h1>
        <p className="onb-lede">
          PromptShield is now watching the 6 AI sites below. Try it: paste a fake key in any
          prompt and watch the badge turn red.
        </p>
      </div>

      <div className="onb-test-box">
        <div className="onb-test-label">Test value · safe, not a real key</div>
        <div className="onb-test-row">
          <code>{testValue}</code>
          <button type="button" className="onb-btn" onClick={copyTest}>
            {copied ? 'Copied ✓' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="onb-sites">
        {SUPPORTED_SITES.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="onb-site"
          >
            <span className="onb-site-dot" />
            <span className="onb-site-label">{s.label}</span>
            <ArrowRight />
          </a>
        ))}
      </div>

      <div className="onb-actions">
        <button
          type="button"
          className="onb-btn"
          onClick={() => {
            void browser.tabs.update({ url: browser.runtime.getURL('/options.html') });
          }}
        >
          Open settings
        </button>
        <button
          type="button"
          className="onb-btn onb-btn-primary"
          onClick={() => window.close()}
        >
          Close this tab
        </button>
      </div>
    </section>
  );
}

// ---------- Option card primitive ----------

interface OptionCardProps {
  icon: React.ReactNode;
  name: string;
  active: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
  body: string;
  chips?: string[];
  preview?: React.ReactNode;
  tone: 'cool' | 'brand' | 'warm';
  recommended?: boolean;
}

function OptionCard({
  icon,
  name,
  active,
  onSelect,
  title,
  subtitle,
  body,
  chips,
  preview,
  tone,
  recommended,
}: OptionCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      className={`onb-option onb-option-${tone}${active ? ' active' : ''}`}
      data-name={name}
      onClick={onSelect}
    >
      <div className="onb-option-head">
        <div className="onb-option-icon">{icon}</div>
        <div className="onb-option-meta">
          <div className="onb-option-title">
            {title}
            {recommended && <span className="onb-recommended">Recommended</span>}
          </div>
          <div className="onb-option-sub">{subtitle}</div>
        </div>
        <div className="onb-option-check">
          <span />
        </div>
      </div>
      <div className="onb-option-body">{body}</div>
      {chips && (
        <div className="onb-option-chips">
          {chips.map((c) => (
            <span key={c} className="onb-chip">
              {c}
            </span>
          ))}
        </div>
      )}
      {preview && <div className="onb-option-preview">{preview}</div>}
    </button>
  );
}
