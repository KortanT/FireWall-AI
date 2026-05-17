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

export function isSendButtonEvent(
  target: EventTarget | null,
  adapter: SiteAdapter,
): boolean {
  if (!(target instanceof Element)) return false;
  for (const sel of adapter.sendButtonSelectors) {
    if (target.closest(sel)) return true;
  }
  return false;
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
