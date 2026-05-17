import { useSyncExternalStore } from 'react';
import {
  getState,
  resolveSendConfirmation,
  setState,
  subscribe,
  type ShieldState,
} from './store';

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
      <path
        d="M12 3l10 17H2L12 3z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 10v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function maskPreview(text: string): string {
  if (text.length <= 8) return '•'.repeat(text.length);
  return `${text.slice(0, 3)}${'•'.repeat(Math.min(8, text.length - 6))}${text.slice(-3)}`;
}

function statusLabel(state: ShieldState): string {
  switch (state.status) {
    case 'idle':
      return 'PromptShield · Ready';
    case 'scanning':
      return 'Scanning…';
    case 'clean':
      return 'PromptShield · Clean';
    case 'findings':
      return `${state.findings.length} issue${state.findings.length === 1 ? '' : 's'} found`;
    case 'blocked':
      return 'Send blocked';
  }
}

function FindingRow({ finding }: { finding: ShieldState['findings'][number] }) {
  return (
    <div className="ps-finding" data-severity={finding.severity}>
      <div className="ps-finding-body">
        <div className="ps-finding-type">{finding.type}</div>
        <span className="ps-finding-preview" title="Preview (masked)">
          {maskPreview(finding.match)}
        </span>
      </div>
    </div>
  );
}

function Panel({ state, onClose }: { state: ShieldState; onClose: () => void }) {
  return (
    <div className="ps-panel" role="dialog" aria-label="PromptShield findings">
      <div className="ps-panel-header">
        <div className="ps-panel-title">
          <ShieldIcon />
          <span>PromptShield</span>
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
            <div className="ps-empty-title">Looks clean</div>
            <div className="ps-empty-sub">No secrets or PII detected in your prompt.</div>
          </div>
        ) : (
          state.findings.map((f) => (
            <FindingRow key={`${f.detectorId}-${f.start}`} finding={f} />
          ))
        )}
      </div>
      <div className="ps-panel-footer">
        <span>100% local · no data leaves your browser</span>
      </div>
    </div>
  );
}

function SendWarningModal({ findings }: { findings: ShieldState['findings'] }) {
  return (
    <div
      className="ps-modal-backdrop"
      role="presentation"
      onClick={() => resolveSendConfirmation(false)}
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
            <p className="ps-modal-sub">
              PromptShield found {findings.length} item{findings.length === 1 ? '' : 's'} in your
              prompt that the AI provider will see if you continue.
            </p>
          </div>
        </div>
        <div className="ps-modal-body">
          {findings.map((f) => (
            <FindingRow key={`${f.detectorId}-${f.start}`} finding={f} />
          ))}
        </div>
        <div className="ps-modal-actions">
          <button
            type="button"
            className="ps-btn"
            onClick={() => resolveSendConfirmation(false)}
          >
            Cancel · go back
          </button>
          <button
            type="button"
            className="ps-btn ps-btn-danger"
            onClick={() => resolveSendConfirmation(true)}
          >
            Send anyway
          </button>
        </div>
      </div>
    </div>
  );
}

export function Widget() {
  const state = useSyncExternalStore(subscribe, getState, getState);
  const expanded = !state.collapsed && (state.status === 'findings' || state.status === 'clean');

  return (
    <div className="ps-root" data-promptshield-root>
      {state.pendingFindings !== null && <SendWarningModal findings={state.pendingFindings} />}

      {expanded && <Panel state={state} onClose={() => setState({ collapsed: true })} />}

      <button
        type="button"
        className="ps-badge"
        data-status={state.status}
        onClick={() => setState({ collapsed: !state.collapsed })}
        title="Click to toggle PromptShield panel"
      >
        <span className="ps-dot" />
        <ShieldIcon />
        <span className="ps-badge-label">{statusLabel(state)}</span>
        {state.findings.length > 0 && (
          <span className="ps-badge-count">{state.findings.length}</span>
        )}
      </button>
    </div>
  );
}
