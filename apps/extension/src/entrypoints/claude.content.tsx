import { claudeAdapter } from '../content/adapters/claude';
import { makeContentMain } from '../content/bootstrap';

export default defineContentScript({
  matches: ['https://claude.ai/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main: makeContentMain(claudeAdapter),
});
