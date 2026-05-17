import { copilotAdapter } from '../content/adapters/copilot';
import { makeContentMain } from '../content/bootstrap';

export default defineContentScript({
  matches: ['https://copilot.microsoft.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main: makeContentMain(copilotAdapter),
});
