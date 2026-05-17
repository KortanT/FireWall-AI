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
    // DeepSeek's actual send button is a div[role="button"] with this class.
    // Compiled hash classes (e.g. `_52c986b`) change between builds; the
    // semantic `ds-icon-button` class has been stable.
    'div[role="button"].ds-icon-button',
    'button[aria-label*="Send" i]',
    'div[role="button"][aria-label*="Send" i]',
    'form button[type="submit"]',
    'button[type="submit"]',
  ],
};
