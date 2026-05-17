/**
 * Each supported AI site contributes a `SiteAdapter` describing its DOM.
 * All of the logic for scanning, intercepting sends, and redacting lives
 * in `bootstrap.tsx` — adapters are pure data + tiny optional hooks.
 */
export interface SiteAdapter {
  /** Human-readable name (used in logs only). */
  readonly name: string;
  /** Selectors for the prompt input element, tried in order. */
  readonly promptSelectors: readonly string[];
  /** Selectors for the send / submit button, tried in order. */
  readonly sendButtonSelectors: readonly string[];
  /**
   * Optional text-read override. Defaults:
   *   - HTMLTextAreaElement → `value`
   *   - other elements      → `innerText ?? textContent`
   */
  readonly readText?: (input: HTMLElement) => string;
  /**
   * Optional text-replace override. Defaults to execCommand('insertText')
   * for contenteditable and React-friendly value setter for textarea.
   */
  readonly replaceText?: (input: HTMLElement, newText: string) => boolean;
}
