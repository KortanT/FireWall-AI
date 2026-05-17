import { redactText, type Finding } from '@promptshield/detectors';
import { useSyncExternalStore } from 'react';
import {
  allowlistAdd,
  getState,
  resolveSendDecision,
  setState,
  subscribe,
  type InterventionMode,
  type ShieldState,
} from './store';

// ---------- Icons ----------

function ShieldIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2.5l8 3v6.2c0 4.6-3.2 8.7-8 9.8-4.8-1.1-8-5.2-8-9.8V5.5l8-3z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9 12l2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WarnIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M12 3l10 17H2L12 3z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 10v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}

function CloseIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LockIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="11" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 11V7a4 4 0 1 1 8 0v4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

// ---------- Helpers ----------

function maskPreview(text: string): string {
  if (text.length <= 8) return '•'.repeat(text.length);
  return `${text.slice(0, 3)}${'•'.repeat(Math.min(8, text.length - 6))}${text.slice(-3)}`;
}

function statusLabel(state: ShieldState): string {
  switch (state.status) {
    case 'idle':
      return 'Ready';
    case 'scanning':
      return 'Scanning…';
    case 'clean':
      return 'Clean';
    case 'findings':
      return `${state.findings.length} issue${state.findings.length === 1 ? '' : 's'}`;
    case 'blocked':
      return 'Blocked';
  }
}

// ---------- Subcomponents ----------

function FindingRow({
  finding,
  showIgnore = true,
}: {
  finding: Finding;
  showIgnore?: boolean;
}) {
  return (
    <div className="ps-finding" data-severity={finding.severity}>
      <div className="ps-finding-body">
        <div className="ps-finding-type">{finding.type}</div>
        <span className="ps-finding-preview" title="Preview (masked)">
          {maskPreview(finding.match)}
        </span>
      </div>
      <span className={`ps-sev-pill ps-sev-${finding.severity}`}>{finding.severity}</span>
      {showIgnore && (
        <button
          type="button"
          className="ps-finding-ignore"
          onClick={(e) => {
            e.stopPropagation();
            allowlistAdd(finding.match);
          }}
          title="Mark as false positive for this session"
          aria-label="Ignore this finding"
        >
          <CloseIcon size={12} />
        </button>
      )}
    </div>
  );
}

function Panel({ state, onClose }: { state: ShieldState; onClose: () => void }) {
  const grouped = state.findings.reduce<Record<string, Finding[]>>((acc, f) => {
    (acc[f.category] ??= []).push(f);
    return acc;
  }, {});

  return (
    <div className="ps-panel" role="dialog" aria-label="PromptShield findings">
      <div className="ps-panel-header">
        <div className="ps-brand">
          <div className="ps-brand-logo">
            <ShieldIcon size={18} />
          </div>
          <div className="ps-brand-text">
            <div className="ps-brand-name">PromptShield</div>
            <div className="ps-brand-sub">Privacy firewall · {state.mode}</div>
          </div>
        </div>
        <button
          type="button"
          className="ps-panel-close"
          onClick={onClose}
          aria-label="Close panel"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="ps-panel-body">
        {state.findings.length === 0 ? (
          <div className="ps-empty">
            <div className="ps-empty-icon">
              <ShieldIcon size={26} />
            </div>
            <div className="ps-empty-title">Looks clean</div>
            <div className="ps-empty-sub">
              No secrets or PII detected. Keep typing — we're watching.
            </div>
          </div>
        ) : (
          Object.entries(grouped).map(([category, items]) => (
            <div key={category} className="ps-category">
              <div className="ps-category-label">
                <span>{category}</span>
                <span className="ps-category-count">{items.length}</span>
              </div>
              {items.map((f) => (
                <FindingRow key={`${f.detectorId}-${f.start}-${f.match}`} finding={f} />
              ))}
            </div>
          ))
        )}
      </div>

      <div className="ps-panel-footer">
        <LockIcon size={11} />
        <span>100% local · no data leaves your browser</span>
      </div>
    </div>
  );
}

function DiffPreview({ before, after }: { before: string; after: string }) {
  return (
    <div className="ps-diff" aria-label="Redaction preview">
      <div className="ps-diff-row">
        <span className="ps-diff-tag ps-diff-tag-before">Before</span>
        <pre className="ps-diff-text ps-diff-text-before">{truncate(before, 360)}</pre>
      </div>
      <div className="ps-diff-row">
        <span className="ps-diff-tag ps-diff-tag-after">After</span>
        <pre className="ps-diff-text ps-diff-text-after">{truncate(after, 360)}</pre>
      </div>
    </div>
  );
}

function truncate(s: string, max: number): string {
  if (s.length <= max) return s;
  return `${s.slice(0, max)}… (+${s.length - max} chars)`;
}

interface ModalProps {
  findings: Finding[];
  mode: InterventionMode;
  promptText: string;
}

function SendWarningModal({ findings, mode, promptText }: ModalProps) {
  const allowBypass = mode !== 'block';
  const subline =
    mode === 'block'
      ? 'Block mode is on. Remove or ignore the listed items to send.'
      : `PromptShield found ${findings.length} item${findings.length === 1 ? '' : 's'} the AI provider will see if you continue.`;

  const redacted = redactText(promptText, findings);

  return (
    <div
      className="ps-modal-backdrop"
      role="presentation"
      onClick={() => resolveSendDecision('cancel')}
    >
      <div
        className="ps-modal"
        role="alertdialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ps-modal-header">
          <div className="ps-modal-icon">
            <WarnIcon />
          </div>
          <div>
            <h2>Sensitive data detected</h2>
            <p className="ps-modal-sub">{subline}</p>
          </div>
        </div>

        <div className="ps-modal-body">
          <div className="ps-modal-section-label">Detected · {findings.length}</div>
          {findings.map((f) => (
            <FindingRow key={`${f.detectorId}-${f.start}-${f.match}`} finding={f} />
          ))}

          {allowBypass && promptText.length > 0 && (
            <>
              <div className="ps-modal-section-label">If you redact, this is what the AI sees</div>
              <DiffPreview before={promptText} after={redacted} />
            </>
          )}
        </div>

        <div className="ps-modal-actions">
          <button type="button" className="ps-btn" onClick={() => resolveSendDecision('cancel')}>
            Go back
          </button>
          {allowBypass && (
            <button
              type="button"
              className="ps-btn ps-btn-primary"
              onClick={() => resolveSendDecision('redact')}
              title="Replace sensitive items with [REDACTED:…] placeholders, then send."
            >
              Redact &amp; send
            </button>
          )}
          {allowBypass && (
            <button
              type="button"
              className="ps-btn ps-btn-danger"
              onClick={() => resolveSendDecision('send-as-is')}
            >
              Send as-is
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Toast({ count }: { count: number }) {
  return (
    <div className="ps-toast" role="status" aria-live="polite">
      <ShieldIcon size={14} />
      <span>
        Redacted {count} item{count === 1 ? '' : 's'} before sending
      </span>
    </div>
  );
}

export function Widget() {
  const state = useSyncExternalStore(subscribe, getState, getState);
  if (!state.enabled) return null;

  const expanded = !state.collapsed && (state.status === 'findings' || state.status === 'clean');

  return (
    <div className="ps-root" data-promptshield-root>
      {state.pendingFindings !== null && (
        <SendWarningModal
          findings={state.pendingFindings}
          mode={state.mode}
          promptText={state.pendingPromptText}
        />
      )}

      {state.toast?.kind === 'redact' && <Toast count={state.toast.count} />}

      {expanded && <Panel state={state} onClose={() => setState({ collapsed: true })} />}

      <button
        type="button"
        className="ps-badge"
        data-status={state.status}
        data-mode={state.mode}
        onClick={() => setState({ collapsed: !state.collapsed })}
        title={`PromptShield · mode: ${state.mode}`}
      >
        <span className="ps-dot" />
        <div className="ps-badge-icon">
          <ShieldIcon size={13} />
        </div>
        <span className="ps-badge-label">{statusLabel(state)}</span>
        <span className="ps-mode-pill">{state.mode}</span>
        {state.findings.length > 0 && (
          <span className="ps-badge-count">{state.findings.length}</span>
        )}
      </button>
    </div>
  );
}
