import { geminiAdapter } from '../content/adapters/gemini';
import { makeContentMain } from '../content/bootstrap';

export default defineContentScript({
  matches: ['https://gemini.google.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main: makeContentMain(geminiAdapter),
});
