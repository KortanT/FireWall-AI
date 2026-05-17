import type { SiteAdapter } from './types';

export const chatgptAdapter: SiteAdapter = {
  name: 'chatgpt',
  promptSelectors: [
    '#prompt-textarea',
    'div[contenteditable="true"][data-virtualkeyboard]',
    'div[contenteditable="true"].ProseMirror',
    'textarea[data-id]',
    'textarea[placeholder]',
  ],
  sendButtonSelectors: [
    '[data-testid="send-button"]',
    'button[data-testid="fruitjuice-send-button"]',
    'button[aria-label*="Send" i]',
    'form button[type="submit"]',
  ],
};
