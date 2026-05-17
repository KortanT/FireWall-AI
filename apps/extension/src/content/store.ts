import type { Finding } from '@promptshield/detectors';

export type ShieldStatus = 'idle' | 'scanning' | 'clean' | 'findings' | 'blocked';

export interface ShieldState {
  status: ShieldStatus;
  findings: Finding[];
  /** When non-null, the send-warning modal is open. */
  pendingFindings: Finding[] | null;
  /** Bytes of the last scanned prompt. */
  inputLength: number;
  /** Was the widget panel manually collapsed by the user? */
  collapsed: boolean;
}

type Listener = (state: ShieldState) => void;

let state: ShieldState = {
  status: 'idle',
  findings: [],
  pendingFindings: null,
  inputLength: 0,
  collapsed: false,
};

const listeners = new Set<Listener>();

let modalResolver: ((confirmed: boolean) => void) | null = null;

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

export function requestSendConfirmation(findings: Finding[]): Promise<boolean> {
  return new Promise((resolve) => {
    modalResolver = resolve;
    setState({ pendingFindings: findings });
  });
}

export function resolveSendConfirmation(confirmed: boolean): void {
  const resolver = modalResolver;
  modalResolver = null;
  setState({ pendingFindings: null });
  resolver?.(confirmed);
}
