import type { SiteAdapter } from './types';

/**
 * Microsoft Copilot (consumer) exposes a regular DOM <textarea> with id
 * `userInput` in current builds. Earlier Bing-derived variants used shadow
 * DOM (cib-serp / cib-text-input) — those aren't reachable via plain
 * querySelector. If we ever need to support them we can add an
 * adapter.readText override that pierces the shadow root.
 */
export const copilotAdapter: SiteAdapter = {
  name: 'copilot',
  promptSelectors: [
    'textarea#userInput',
    'textarea[data-testid="composer-input"]',
    'textarea[placeholder*="Message" i]',
    'textarea[aria-label*="message" i]',
    'div[contenteditable="true"][aria-label*="message" i]',
    'div[contenteditable="true"]',
  ],
  sendButtonSelectors: [
    'button[data-testid="submit-button"]',
    'button#submit-button',
    'button[aria-label*="Submit" i]',
    'button[aria-label*="Send" i]',
    'form button[type="submit"]',
  ],
};
