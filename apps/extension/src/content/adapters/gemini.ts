import type { SiteAdapter } from './types';

/**
 * Gemini (Google) uses a custom <rich-textarea> Angular component that wraps
 * a Quill editor (`.ql-editor` contenteditable). Selectors here match both
 * the wrapper and the inner editor.
 */
export const geminiAdapter: SiteAdapter = {
  name: 'gemini',
  promptSelectors: [
    '.ql-editor[contenteditable="true"]',
    'rich-textarea div[contenteditable="true"]',
    'div[contenteditable="true"][role="textbox"]',
    'div[contenteditable="true"]',
  ],
  sendButtonSelectors: [
    'button.send-button',
    'button[aria-label*="Send message" i]',
    'button[aria-label*="Submit" i]',
    'button[aria-label*="Send" i]',
  ],
};
