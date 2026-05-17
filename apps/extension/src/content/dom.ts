import type { SiteAdapter } from './adapters/types';

export interface PromptHost {
  input: HTMLElement;
  sendButton: HTMLButtonElement | null;
}

export function readText(input: HTMLElement, adapter: SiteAdapter): string {
  if (adapter.readText) return adapter.readText(input);
  if (input instanceof HTMLTextAreaElement) return input.value;
  return input.innerText ?? input.textContent ?? '';
}

export function findPromptHost(adapter: SiteAdapter): PromptHost | null {
  for (const sel of adapter.promptSelectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    let sendButton: HTMLButtonElement | null = null;
    for (const ss of adapter.sendButtonSelectors) {
      const btn = document.querySelector<HTMLButtonElement>(ss);
      if (btn && !btn.disabled) {
        sendButton = btn;
        break;
      }
    }
    return { input: el, sendButton };
  }
  return null;
}

/** Heuristic ancestor selectors that usually wrap a chat composer. */
const COMPOSER_CONTAINER_SELECTORS = [
  'form',
  'div[class*="composer" i]',
  'div[class*="chat-input" i]',
  'div[class*="ChatInput" i]',
  'div[class*="prompt" i]',
  'div[class*="input-container" i]',
] as const;

/**
 * Identify whether `target` is a send-button-like click.
 *
 * Returns the actual button element (so callers can replay against it) or
 * null when no send-like target is found.
 *
 * Detection layers, in order:
 *   1. Adapter-supplied selectors  (highest precision)
 *   2. Generic fallback            — any enabled <button> / [role="button"]
 *      inside the same form/composer container as the prompt input. This
 *      catches sites whose buttons don't match our static selectors.
 */
export function findSendButtonInEvent(
  target: EventTarget | null,
  adapter: SiteAdapter,
  host: PromptHost | null,
): HTMLElement | null {
  if (!(target instanceof Element)) return null;

  // Layer 1: explicit adapter selectors.
  for (const sel of adapter.sendButtonSelectors) {
    const hit = target.closest<HTMLElement>(sel);
    if (hit) return hit;
  }

  // Layer 2: form-scoped fallback.
  if (!host) return null;
  const button = target.closest<HTMLElement>('button, [role="button"]');
  if (!button) return null;
  if ((button as HTMLButtonElement).disabled) return null;
  if (button === host.input || host.input.contains(button)) return null;
  if (host.input.contains(target)) return null;

  for (const sel of COMPOSER_CONTAINER_SELECTORS) {
    const container = host.input.closest(sel);
    if (container && container.contains(button)) return button;
  }
  return null;
}

export function isSendButtonEvent(
  target: EventTarget | null,
  adapter: SiteAdapter,
  host: PromptHost | null = null,
): boolean {
  return findSendButtonInEvent(target, adapter, host) !== null;
}

/**
 * Replace the entire contents of the prompt input with `newText`, in a way
 * that React-/ProseMirror-/Quill-controlled inputs accept.
 */
export function replaceText(
  input: HTMLElement,
  newText: string,
  adapter: SiteAdapter,
): boolean {
  if (adapter.replaceText) return adapter.replaceText(input, newText);

  input.focus();

  if (input instanceof HTMLTextAreaElement) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      'value',
    )?.set;
    if (!setter) return false;
    setter.call(input, newText);
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    return true;
  }

  // Contenteditable path — select all then insert.
  const selection = window.getSelection();
  if (!selection) return false;
  const range = document.createRange();
  range.selectNodeContents(input);
  selection.removeAllRanges();
  selection.addRange(range);

  let ok = false;
  try {
    ok = document.execCommand('insertText', false, newText);
  } catch {
    ok = false;
  }

  if (!ok) {
    input.textContent = newText;
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, inputType: 'insertText' }),
    );
  }
  return true;
}

/**
 * Watch the document for the adapter's prompt input element. The composer
 * may be re-rendered on navigation, so we re-attach when the element changes.
 */
export function observePromptHost(
  adapter: SiteAdapter,
  onChange: (host: PromptHost | null) => void,
): () => void {
  let current: HTMLElement | null = null;
  const tick = () => {
    const host = findPromptHost(adapter);
    if (host?.input !== current) {
      current = host?.input ?? null;
      onChange(host);
    }
  };
  tick();
  const observer = new MutationObserver(() => tick());
  observer.observe(document.body, { childList: true, subtree: true });
  return () => observer.disconnect();
}
