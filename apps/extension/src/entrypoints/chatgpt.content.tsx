import { chatgptAdapter } from '../content/adapters/chatgpt';
import { makeContentMain } from '../content/bootstrap';

export default defineContentScript({
  matches: ['https://chatgpt.com/*', 'https://chat.openai.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main: makeContentMain(chatgptAdapter),
});
