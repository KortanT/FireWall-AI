import type { SiteAdapter } from './types';

/**
 * Perplexity uses a plain <textarea> for the main composer in most flows,
 * with a contenteditable variant in some experimental modes.
 */
export const perplexityAdapter: SiteAdapter = {
  name: 'perplexity',
  promptSelectors: [
    'textarea[placeholder*="Ask" i]',
    'textarea[placeholder*="anything" i]',
    'textarea[autofocus]',
    'div[contenteditable="true"][aria-label*="Ask" i]',
    'div[contenteditable="true"]',
    'textarea',
  ],
  sendButtonSelectors: [
    'button[aria-label*="Submit" i]',
    'button[aria-label*="Send" i]',
    'button[type="submit"]',
    'form button[type="button"]:not([disabled])',
  ],
};
