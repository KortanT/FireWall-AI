import type { SiteAdapter } from './types';

/**
 * Claude.ai uses a ProseMirror-backed contenteditable inside a <fieldset>.
 * The send button has an aria-label of "Send Message" / "Send message" in
 * various locales; we fall back to broad attribute matchers.
 */
export const claudeAdapter: SiteAdapter = {
  name: 'claude',
  promptSelectors: [
    'div[contenteditable="true"][aria-label*="Reply" i]',
    'fieldset div[contenteditable="true"].ProseMirror',
    'fieldset div[contenteditable="true"]',
    'div.ProseMirror[contenteditable="true"]',
    'div[contenteditable="true"]',
  ],
  sendButtonSelectors: [
    'button[aria-label="Send Message"]',
    'button[aria-label="Send message"]',
    'button[aria-label*="Send" i]',
    'fieldset button[type="button"]:not([disabled])',
    'form button[type="submit"]',
  ],
};
