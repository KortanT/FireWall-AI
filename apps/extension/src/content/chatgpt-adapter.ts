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

const SEND_SELECTORS = [
  '[data-testid="send-button"]',
  'button[data-testid="fruitjuice-send-button"]',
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
      for (const ss of SEND_SELECTORS) {
        const btn = document.querySelector<HTMLButtonElement>(ss);
        if (btn) {
          sendButton = btn;
          break;
        }
      }
      return { input: el, sendButton };
    }
  }
  return null;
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
