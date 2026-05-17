import { useState } from 'react';
import {
  loadSettings,
  saveSettings,
  type InterventionMode,
  type Sensitivity,
} from '../../shared/settings';

interface StepProps {
  current: number;
  total: number;
}

function StepIndicator({ current, total }: StepProps) {
  return (
    <div className="onb-steps" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`onb-step-dot${i <= current ? ' on' : ''}`} />
      ))}
    </div>
  );
}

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

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [sensitivity, setSensitivity] = useState<Sensitivity>('medium');
  const [mode, setMode] = useState<InterventionMode>('warn');
  const [busy, setBusy] = useState(false);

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
    window.close();
  };

  return (
    <div className="onb-shell">
      <div className="onb-card">
        <header className="onb-header">
          <div className="onb-logo">
            <ShieldIcon />
          </div>
          <StepIndicator current={step} total={3} />
        </header>

        {step === 0 && (
          <section className="onb-section">
            <h1>Welcome to PromptShield</h1>
            <p className="onb-lede">
              We watch your prompts to AI tools and warn you before secrets, credentials, or
              personal data slip out — entirely on your machine.
            </p>
            <ul className="onb-features">
              <li>
                <strong>100% local.</strong> No analytics, no accounts, no network calls.
              </li>
              <li>
                <strong>15 built-in detectors</strong> for API keys, JWTs, credit cards, IBANs,
                emails, and more.
              </li>
              <li>
                <strong>Works on</strong> ChatGPT · Claude · Gemini · Perplexity · Copilot ·
                DeepSeek.
              </li>
            </ul>
            <div className="onb-actions">
              <button type="button" className="onb-btn onb-btn-primary" onClick={() => setStep(1)}>
                Get started
              </button>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="onb-section">
            <h1>Pick a sensitivity level</h1>
            <p className="onb-lede">You can fine-tune this later in settings.</p>
            <div className="onb-options">
              <label className={`onb-option${sensitivity === 'low' ? ' active' : ''}`}>
                <input
                  type="radio"
                  name="sensitivity"
                  value="low"
                  checked={sensitivity === 'low'}
                  onChange={() => setSensitivity('low')}
                />
                <div>
                  <div className="onb-option-title">Low</div>
                  <div className="onb-option-sub">
                    Only the most catastrophic leaks: live API keys, AWS access keys, private
                    keys.
                  </div>
                </div>
              </label>
              <label className={`onb-option${sensitivity === 'medium' ? ' active' : ''}`}>
                <input
                  type="radio"
                  name="sensitivity"
                  value="medium"
                  checked={sensitivity === 'medium'}
                  onChange={() => setSensitivity('medium')}
                />
                <div>
                  <div className="onb-option-title">Medium · recommended</div>
                  <div className="onb-option-sub">
                    Secrets plus checksum-validated PII: credit cards, IBAN, SSN, TC Kimlik,
                    emails.
                  </div>
                </div>
              </label>
              <label className={`onb-option${sensitivity === 'high' ? ' active' : ''}`}>
                <input
                  type="radio"
                  name="sensitivity"
                  value="high"
                  checked={sensitivity === 'high'}
                  onChange={() => setSensitivity('high')}
                />
                <div>
                  <div className="onb-option-title">High</div>
                  <div className="onb-option-sub">
                    Everything — including looser detectors like phone numbers. More noise, more
                    coverage.
                  </div>
                </div>
              </label>
            </div>
            <div className="onb-actions">
              <button type="button" className="onb-btn" onClick={() => setStep(0)}>
                Back
              </button>
              <button type="button" className="onb-btn onb-btn-primary" onClick={() => setStep(2)}>
                Next
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="onb-section">
            <h1>How should we respond when something is found?</h1>
            <p className="onb-lede">You can change this anytime from the popup or settings.</p>
            <div className="onb-options">
              <label className={`onb-option${mode === 'warn' ? ' active' : ''}`}>
                <input
                  type="radio"
                  name="mode"
                  value="warn"
                  checked={mode === 'warn'}
                  onChange={() => setMode('warn')}
                />
                <div>
                  <div className="onb-option-title">Warn · recommended</div>
                  <div className="onb-option-sub">
                    Show a confirmation with three choices: cancel, redact, or send as-is.
                  </div>
                </div>
              </label>
              <label className={`onb-option${mode === 'redact' ? ' active' : ''}`}>
                <input
                  type="radio"
                  name="mode"
                  value="redact"
                  checked={mode === 'redact'}
                  onChange={() => setMode('redact')}
                />
                <div>
                  <div className="onb-option-title">Auto-redact</div>
                  <div className="onb-option-sub">
                    Silently replace sensitive items with placeholders before sending. A toast
                    confirms what changed.
                  </div>
                </div>
              </label>
              <label className={`onb-option${mode === 'block' ? ' active' : ''}`}>
                <input
                  type="radio"
                  name="mode"
                  value="block"
                  checked={mode === 'block'}
                  onChange={() => setMode('block')}
                />
                <div>
                  <div className="onb-option-title">Block</div>
                  <div className="onb-option-sub">
                    Refuse to send until you remove the offending values yourself. No bypass.
                  </div>
                </div>
              </label>
            </div>
            <div className="onb-actions">
              <button type="button" className="onb-btn" onClick={() => setStep(1)}>
                Back
              </button>
              <button
                type="button"
                className="onb-btn onb-btn-primary"
                onClick={finish}
                disabled={busy}
              >
                {busy ? 'Saving…' : 'Finish setup'}
              </button>
            </div>
          </section>
        )}

        <footer className="onb-footer">
          <span>PromptShield runs locally · AGPL-3.0</span>
        </footer>
      </div>
    </div>
  );
}
