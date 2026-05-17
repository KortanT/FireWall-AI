import { deepseekAdapter } from '../content/adapters/deepseek';
import { makeContentMain } from '../content/bootstrap';

export default defineContentScript({
  matches: ['https://chat.deepseek.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main: makeContentMain(deepseekAdapter),
});
