/**
 * ChatGPT-specific DOM bindings.
 *
 * ChatGPT (as of 2026) uses a ProseMirror-backed contenteditable `<div>`
 * with id="prompt-textarea" for the composer. The send button is reachable
 * via `[data-testid="send-button"]` or any button with type=submit inside
 * the composer form.
 */

export interface PromptHost {
  /** The element the user types into. May be a textarea or a contenteditable div. */
  input: HTMLElement;
  /** Optional submit button — used to intercept clicks. */
  sendButton: HTMLButtonElement | null;
}

const PROMPT_SELECTORS = [
  '#prompt-textarea',
  'div[contenteditable="true"][data-virtualkeyboard]',
  'div[contenteditable="true"].ProseMirror',
  'textarea[data-id]',
  'textarea[placeholder]',
];

export const SEND_BUTTON_SELECTORS = [
  '[data-testid="send-button"]',
  'button[data-testid="fruitjuice-send-button"]',
  'button[aria-label*="Send" i]',
  'form button[type="submit"]',
];

export function readText(input: HTMLElement): string {
  if (input instanceof HTMLTextAreaElement) return input.value;
  // ProseMirror puts each line in <p>. textContent loses newlines; innerText preserves them.
  return input.innerText ?? input.textContent ?? '';
}

export function findPromptHost(root: ParentNode = document): PromptHost | null {
  for (const sel of PROMPT_SELECTORS) {
    const el = root.querySelector<HTMLElement>(sel);
    if (el) {
      let sendButton: HTMLButtonElement | null = null;
      for (const ss of SEND_BUTTON_SELECTORS) {
        const btn = document.querySelector<HTMLButtonElement>(ss);
        if (btn && !btn.disabled) {
          sendButton = btn;
          break;
        }
      }
      return { input: el, sendButton };
    }
  }
  return null;
}

/** True iff the click target is (or is inside) a known send button. */
export function isSendButtonEvent(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  for (const sel of SEND_BUTTON_SELECTORS) {
    if (target.closest(sel)) return true;
  }
  return false;
}

/**
 * Replace the entire contents of the prompt input with `newText`, in a way that
 * React-/ProseMirror-controlled inputs accept. We rely on `execCommand` because
 * it routes the change through the editor's own input pipeline, keeping its
 * internal state consistent.
 */
export function replaceText(input: HTMLElement, newText: string): boolean {
  input.focus();

  if (input instanceof HTMLTextAreaElement) {
    // React intercepts the `value` setter, so we have to use the native one
    // to update the underlying DOM, then dispatch a synthetic input event.
    const setter = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      'value',
    )?.set;
    if (!setter) return false;
    setter.call(input, newText);
    input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    return true;
  }

  // Contenteditable / ProseMirror path.
  const selection = window.getSelection();
  if (!selection) return false;
  const range = document.createRange();
  range.selectNodeContents(input);
  selection.removeAllRanges();
  selection.addRange(range);

  // execCommand is deprecated but is still the most reliable way to push text
  // through ProseMirror's input handler. Fallback: dispatch beforeinput then
  // mutate textContent directly.
  let ok = false;
  try {
    ok = document.execCommand('insertText', false, newText);
  } catch {
    ok = false;
  }

  if (!ok) {
    input.textContent = newText;
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
  }
  return true;
}

/**
 * Watch the document for the prompt input element. ChatGPT re-renders the
 * composer on navigation between conversations, so we must re-attach when
 * the element is replaced.
 */
export function observePromptHost(
  onChange: (host: PromptHost | null) => void,
): () => void {
  let current: HTMLElement | null = null;

  const tick = () => {
    const host = findPromptHost();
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
