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

/** True for both `disabled` and `aria-disabled="true"`. */
function isDisabledLike(el: Element): boolean {
  if ((el as HTMLButtonElement).disabled) return true;
  if (el.getAttribute('aria-disabled') === 'true') return true;
  return false;
}

/**
 * Walk up from `from` looking for an ancestor that also contains `to`.
 * Returns true if such an ancestor exists within `maxDepth` levels and
 * before we hit body / documentElement. This bounds the search so we don't
 * treat every button on the page as related to the prompt input.
 */
function sharesAncestorWithin(
  from: Element,
  to: Element,
  maxDepth: number,
): boolean {
  let ancestor: Element | null = from.parentElement;
  for (let i = 0; i < maxDepth && ancestor; i++) {
    if (ancestor === document.body || ancestor === document.documentElement) {
      return false;
    }
    if (ancestor.contains(to)) return true;
    ancestor = ancestor.parentElement;
  }
  return false;
}

/**
 * Identify whether `target` is a send-button-like click.
 *
 * Returns the actual button element (so callers can replay against it) or
 * null when no send-like target is found.
 *
 * Detection layers, in order:
 *   1. Adapter-supplied selectors  (highest precision)
 *   2. Common-ancestor fallback    — any enabled <button> / [role="button"]
 *      sharing an ancestor within 8 levels of the prompt input. This catches
 *      sites whose buttons don't match our static selectors (DeepSeek uses
 *      compiled hash class names + <div role="button"> with aria-disabled).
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
    if (hit && !isDisabledLike(hit)) return hit;
  }

  // Layer 2: common-ancestor fallback.
  if (!host) return null;
  const button = target.closest<HTMLElement>('button, [role="button"]');
  if (!button) return null;
  if (isDisabledLike(button)) return null;
  if (button === host.input || host.input.contains(button)) return null;
  if (host.input.contains(target)) return null;
  if (!sharesAncestorWithin(button, host.input, 8)) return null;
  return button;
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
