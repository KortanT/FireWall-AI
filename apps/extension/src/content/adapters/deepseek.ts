import type { SiteAdapter } from './types';

/**
 * DeepSeek uses a simple <textarea> with id="chat-input" in current builds.
 */
export const deepseekAdapter: SiteAdapter = {
  name: 'deepseek',
  promptSelectors: [
    'textarea#chat-input',
    'textarea[placeholder*="Send" i]',
    'textarea[placeholder*="message" i]',
    'textarea[placeholder*="DeepSeek" i]',
    'div[contenteditable="true"]',
    'textarea',
  ],
  sendButtonSelectors: [
    'button[aria-label*="Send" i]',
    'div[role="button"][aria-label*="Send" i]',
    'form button[type="submit"]',
    'button[type="submit"]',
  ],
};
