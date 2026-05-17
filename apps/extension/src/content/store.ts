import type { Finding } from '@promptshield/detectors';

export type ShieldStatus = 'idle' | 'scanning' | 'clean' | 'findings' | 'blocked';
export type InterventionMode = 'warn' | 'redact' | 'block';

export const DEFAULT_MODE: InterventionMode = 'warn';

export interface ShieldState {
  status: ShieldStatus;
  mode: InterventionMode;
  enabled: boolean;
  findings: Finding[];
  /** When non-null, the send-warning modal is open. */
  pendingFindings: Finding[] | null;
  /** Prompt text captured at modal-open time (for diff preview). */
  pendingPromptText: string;
  /** Bytes of the last scanned prompt. */
  inputLength: number;
  /** Was the widget panel manually collapsed by the user? */
  collapsed: boolean;
  /** Transient toast shown after a silent redact. */
  toast: { kind: 'redact'; count: number; timestamp: number } | null;
  /** Exact match values the user marked as false positives in this session. */
  allowlist: ReadonlySet<string>;
}

export type SendDecision = 'cancel' | 'redact' | 'send-as-is';

type Listener = (state: ShieldState) => void;

let state: ShieldState = {
  status: 'idle',
  mode: DEFAULT_MODE,
  enabled: true,
  findings: [],
  pendingFindings: null,
  pendingPromptText: '',
  inputLength: 0,
  collapsed: false,
  toast: null,
  allowlist: new Set(),
};

const listeners = new Set<Listener>();

let modalResolver: ((decision: SendDecision) => void) | null = null;

export function getState(): ShieldState {
  return state;
}

export function setState(partial: Partial<ShieldState>): void {
  state = { ...state, ...partial };
  for (const listener of listeners) listener(state);
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function requestSendDecision(
  findings: Finding[],
  promptText: string,
): Promise<SendDecision> {
  return new Promise((resolve) => {
    modalResolver = resolve;
    setState({ pendingFindings: findings, pendingPromptText: promptText });
  });
}

export function resolveSendDecision(decision: SendDecision): void {
  const resolver = modalResolver;
  modalResolver = null;
  setState({ pendingFindings: null, pendingPromptText: '' });
  resolver?.(decision);
}

/** Listeners can subscribe to allowlist changes to trigger a re-scan. */
const allowlistListeners = new Set<() => void>();

export function onAllowlistChange(cb: () => void): () => void {
  allowlistListeners.add(cb);
  return () => {
    allowlistListeners.delete(cb);
  };
}

export function allowlistAdd(value: string): void {
  const next = new Set(state.allowlist);
  next.add(value);
  setState({ allowlist: next });
  for (const cb of allowlistListeners) cb();
}

export function isAllowlisted(value: string): boolean {
  return state.allowlist.has(value);
}

export function flashRedactToast(count: number): void {
  setState({ toast: { kind: 'redact', count, timestamp: Date.now() } });
  // Auto-clear after 4 seconds.
  setTimeout(() => {
    const current = getState().toast;
    if (current && Date.now() - current.timestamp >= 3900) {
      setState({ toast: null });
    }
  }, 4000);
}
